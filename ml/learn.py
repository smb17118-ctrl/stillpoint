"""Small causal ReLU networks. CPU reference; leaves final filter selection to TypeScript."""
from pathlib import Path
import json
import sys
import time
import numpy as np
import torch
from torch import nn

torch.set_num_threads(3)
torch.set_num_interop_threads(1)
torch.use_deterministic_algorithms(True)
out = Path("work/training")
seed = 691934
meta = json.loads((out / "train.json").read_text())
start = time.monotonic()
# width in time, hidden units, training steps, learning rate, smooth L1 transition
stabilizers = [(24, 40, 20, 1900, .004, .2),
               (38, 64, 32, 3000, .003, .14),
               (54, 80, 40, 3400, .003, .12),
               (52, 96, 48, 5200, .0025, .1),
               (56, 112, 40, 6000, .0025, .14),
               (58, 96, 48, 6900, .002, .08),
               (58, 104, 48, 9400, .002, .10),
               (58, 112, 44, 9800, .002, .08),
               (58, 104, 48, 8800, .0025, .09),
               (58, 108, 46, 9800, .0025, .08)]
intents = [(16, 8, 1050), (32, 16, 1500), (48, 20, 1800)]


def check_budget():
    if time.monotonic() - start > 6 * 3600:
        raise TimeoutError("Training budget exhausted")


def model(d, a, b, bias):
    return nn.Sequential(nn.Linear(d, a, bias=bias), nn.ReLU(),
                         nn.Linear(a, b, bias=bias), nn.ReLU(),
                         nn.Linear(b, 1, bias=bias))


def save(path, data):
    (out / path).write_text(json.dumps(data, separators=(",", ":"), allow_nan=False) + "\n", newline="\n")


@torch.no_grad()
def export(name, net, args, loss, delay=0):
    layers = []
    for block in net:
        if isinstance(block, nn.Linear):
            layers.append(dict(rows=block.out_features, cols=block.in_features,
                               weight=block.weight.flatten().tolist(),
                               bias=block.bias.tolist() if block.bias is not None else []))
    vectors = torch.randn((24, layers[0]["cols"])) * .62
    predicted = net(vectors).flatten()
    if delay:
        predicted += vectors[:, -delay:].sum(dim=1)
    reference = predicted.tolist()
    save(name + ".json", dict(layers=layers, delay=delay) if delay else dict(layers=layers))
    save(name + "-parity.json", dict(input=vectors.tolist(), output=reference))
    n = sum(p.numel() for p in net.parameters())
    print(name, args, f"parameters={n} loss={loss:.6f}", flush=True)
    return dict(name=name, parameters=n, config=args, loss=loss, **({'delay': delay} if delay else {}))


def diverse_paths(x, n, j):
    """Occasional smooth curves, constant-velocity ramps, abrupt starts and stops.
    This modifies voluntary velocity only. The tremor supervision remains recorded motion.
    """
    t = torch.arange(n, dtype=torch.float32)[None, :]
    u = torch.rand(len(x), 10)
    phase = 6.2831853 * (u[:, 0:1] + t * (.26 + 1.5 * u[:, 1:2]) / 60)
    radius = 5 + 78 * u[:, 2:3]
    wave = radius * torch.cos(phase)
    ramp = torch.clamp(t - u[:, 3:4]*90, min=0).minimum(5 + 25*u[:, 4:5])
    ramp = ramp * (u[:, 5:6]-.5) * 31
    jump = (t > (u[:, 6:7]*120)).float() * (u[:, 7:8]-.5)*125
    # Test limited clean-curve augmentation after the heavier mixture.
    p, q, r = (.18, .28, .32) if j < 6 else ((.03, .04, .045) if j == 6 else (.08, .081, .082))
    if j >= 8:
        p, q, r = .09, .12, .125
    added = torch.where(u[:, 8:9] < p, wave,
                        torch.where(u[:, 8:9] < q, ramp, torch.where(u[:, 8:9] < r, jump, 0.)))
    extra = torch.diff(added, dim=1, prepend=added[:, :1]) / 16
    z = x.clone()
    z[:, -n:] += extra
    return z


def stabilize(skip=0):
    xy = torch.from_numpy(np.fromfile(out / "motion.bin", dtype="<f4")).view(meta["count"], meta["length"], 4)
    dx = torch.diff(xy[:, :, :2], dim=1, prepend=xy[:, 0:1, :2]).transpose(1, 2)
    # Flatten the two spatial axes into separate examples. A single set of weights serves both.
    x = nn.functional.pad(dx.contiguous().view(-1, meta["length"]), (57, 0)) / 16
    y = xy[:, :, 2:].transpose(1, 2).contiguous().view(-1) / 16
    candidates = []
    for j, args in enumerate(stabilizers):
        if j < skip:
            candidates.append(json.loads((out / "candidates.json").read_text())["stabilizers"][j])
            continue
        check_budget()
        torch.manual_seed(seed + j)
        d, a, b, steps, lr, beta = args
        net = model(d, a, b, False)
        optimizer = torch.optim.AdamW(net.parameters(), lr=lr, weight_decay=1e-4)
        schedule = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, steps, eta_min=lr*.04)
        series = diverse_paths(x, meta["length"], j) if j >= 3 else x
        X = series[:, 58-d:].unfold(1, d, 1).reshape(-1, d)
        # The last two causal candidates estimate a slightly earlier residual.
        # Add the observed short displacement as a fixed skip in the current correction.
        delay = max(0, j-7)
        target = y
        if delay:
            signal = y.view(-1, meta["length"])
            target = torch.cat((signal[:, :1].repeat(1, delay), signal[:, :-delay]), 1).flatten()
        assert len(X) == len(y)
        for step in range(steps):
            if step % 300 == 0:
                check_budget()
            batch = torch.randint(len(y), (1536,))
            pred = net(X[batch]).squeeze(1)
            loss = nn.functional.smooth_l1_loss(pred, target[batch], beta=beta)
            optimizer.zero_grad(set_to_none=True)
            loss.backward()
            optimizer.step()
            schedule.step()
        candidates.append(export("motion" + str(j), net, args, float(loss.detach()), delay))
        del X, net
    return candidates


def intent():
    width, cap = meta["featureCount"], meta["capacity"]
    def read(part):
        z = torch.from_numpy(np.fromfile(out / (part + ".bin"), dtype="<f4")).view(-1, meta["row"])
        return (z[:, :-2].reshape(-1, cap, width).contiguous(),
                torch.arange(cap)[None, :] >= z[:, -2, None], z[:, -1].long())
    x, mask, label = read("train")
    vx, vm, val = read("validation")
    def logits(feat, pad):
        s = net(feat).squeeze(-1).masked_fill(pad, -1.e6)
        return nn.functional.pad(s, (0, 1), value=0.)
    runs = []
    for j, args in enumerate(intents):
        check_budget()
        torch.manual_seed(seed + 20 + j)
        a, b, steps = args
        net = model(width, a, b, True)
        optimizer = torch.optim.AdamW(net.parameters(), lr=.006, weight_decay=.0003)
        sched = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, steps, eta_min=.0003)
        for step in range(steps):
            batch = torch.randint(len(label), (384,))
            loss = nn.functional.cross_entropy(logits(x[batch], mask[batch]), label[batch])
            optimizer.zero_grad(set_to_none=True)
            loss.backward()
            optimizer.step()
            sched.step()
        with torch.no_grad():
            scores = logits(vx, vm)
            ce = nn.functional.cross_entropy(scores, val).item()
            runs.append(export("intent" + str(j), net, args, ce))
    return runs


if __name__ == "__main__":
    assert len(stabilizers) <= 10 and len(intents) <= 6
    # A continuation uses exactly the same seeds. Clean reproductions run all candidates.
    resume = "--continue-grid" in sys.argv
    prior = json.loads((out / "candidates.json").read_text()) if resume else {}
    save("candidates.json", dict(seed=seed, stabilizers=stabilize(len(prior["stabilizers"]) if resume else 0),
                                  intents=prior["intents"] if resume else intent(),
                                  python=sys.version.split()[0], torch=torch.__version__, threads=torch.get_num_threads()))
