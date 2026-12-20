"""Recover time series from UCI 395 without using any model or assisted outcome."""
from collections import Counter, defaultdict
from pathlib import Path
from zipfile import ZipFile
from urllib.request import urlopen
from hashlib import sha256
from io import BytesIO
import json
import random

import numpy as np
from scipy import signal

ARCHIVE = "https://archive.ics.uci.edu/static/public/395/parkinson+disease+spiral+drawings+using+digitized+graphics+tablet.zip"
DIGEST = "4181243d64c29382a0035a9bca3ebcf446079b65c70a0b343fe7975372dc92e6"
RATE = 60
PITCH = 0.204
EDGE = 24
SEED = 194027
work = Path("work/library")
work.mkdir(parents=True, exist_ok=True)
Path("results").mkdir(exist_ok=True)
band = signal.butter(4, [3, 12], fs=RATE, output="sos", btype="bandpass")


def put(file, obj, compact=False):
    Path(file).write_text(json.dumps(obj, allow_nan=False, indent=None if compact else 2,
                                     separators=(",", ":") if compact else None) + "\n",
                          newline="\n", encoding="utf-8")


def acquire():
    local = Path("work/uci.zip")
    if not local.exists():
        with urlopen(ARCHIVE, timeout=90) as source:
            body = source.read()
        if sha256(body).hexdigest() != DIGEST:
            raise ValueError("The archive has changed. Inspect before using.")
        local.write_bytes(body)
    if sha256(local.read_bytes()).hexdigest() != DIGEST:
        raise ValueError("Unexpected UCI archive digest")
    return ZipFile(local)


def read_records():
    groups = defaultdict(list)
    records = {}
    files = {}
    row_overlaps = Counter()
    visited = {}
    with acquire() as archive:
        for file in sorted(archive.namelist()):
            if not file.endswith(".txt") or "readme" in file:
                continue
            key = Path(file).stem
            files[key] = file
            raw = archive.read(file)
            for line in raw.splitlines():
                if line in visited and visited[line] != key:
                    row_overlaps[visited[line], key] += 1
                visited[line] = key
            table = np.loadtxt(BytesIO(raw), delimiter=";", dtype=np.int64)
            assert table.shape[1] == 7
            tasks = {}
            for k in np.unique(table[:, -1]):
                segment = table[table[:, -1] == k]
                digest = sha256(segment.astype("<i8").tobytes()).hexdigest()
                groups[digest].append((key, int(k)))
                tasks[int(k)] = segment
            records[key] = tasks
    shared = [g for g in groups.values() if len(g) > 1]
    repeated = {tuple(item) for g in shared for item in g}
    # Recheck that dropping whole repeated tasks removes even partial row overlap.
    have = set()
    for key, tasks in records.items():
        for k, segment in tasks.items():
            if (key, k) in repeated:
                continue
            distinct = {r.tobytes() for r in segment}
            if have & distinct:
                raise ValueError("Residual overlap detected")
            have.update(distinct)
    return records, files, shared, repeated, sum(row_overlaps.values())


def pieces(task, rows):
    """Break pen lifts, irregular time steps and coordinate jumps before filtering."""
    jumps = np.linalg.norm(np.diff(rows[:, :2], axis=0), axis=1)
    dt = np.diff(rows[:, 5])
    cuts = np.flatnonzero((dt > 50) | (dt <= 0) | (jumps > 40)) + 1
    chunks = []
    for part in np.split(rows, cuts):
        if len(part) < 2:
            continue
        t = (part[:, 5] - part[0, 5]) / 1000
        ticks = np.arange(0, t[-1], 1/RATE)
        if len(ticks) < 2 * EDGE + 3 * RATE:
            continue
        # Anti-alias on the dense uniform grid before decimating to the model clock.
        dense = np.arange(0, t[-1], 1/(RATE*3))
        coordinates = np.column_stack([np.interp(dense, t, part[:, j]) for j in (0, 1)])
        xy = signal.resample_poly(coordinates, 1, 3, axis=0, padtype="line")
        residual = signal.sosfiltfilt(band, xy, axis=0)[EDGE:-EDGE] * PITCH
        xy = xy[EDGE:-EDGE]
        rms = np.sqrt(np.mean(np.sum(residual**2, axis=1)))
        if rms < .0001:
            continue
        chunks.append(dict(task=task, n=len(xy), rms=round(float(rms), 7),
                           mm=np.round(residual.ravel(), 6).tolist(),
                           original=np.round(xy.ravel(), 5).tolist()))
    return chunks, len(cuts)


def summarize(chunks):
    seconds = sum(c["n"] for c in chunks) / RATE
    if not seconds:
        return None
    spec = np.zeros(121)
    total = 0.0
    for c in chunks:
        x = np.array(c["mm"]).reshape(-1, 2)
        total += float(np.sum(x**2))
        freq, p = signal.welch(x, fs=RATE, nperseg=min(len(x), 180), nfft=240, axis=0)
        spec += p.sum(axis=1) * c["n"] / (seconds*RATE)
    return dict(seconds=round(seconds, 3), rmsMm=round((total/(seconds*RATE))**.5, 6),
                peakHz=float(freq[12+np.argmax(spec[12:49])]),
                psdMm2PerHz=[float(f"{s:.5g}") for s in spec[:61]])


records, files, shared, repeated, cross = read_records()
details, rejected = {}, {}
stats = Counter()
deltas, spans = [], []
for key, tasks in records.items():
    chunks = []
    for task, rows in tasks.items():
        stats[f"task{task}Files"] += 1
        stats["rows"] += len(rows)
        if (key, task) in repeated:
            stats["excludedSharedTasks"] += 1
            continue
        if task == 2 and np.any(rows[:, 3] != 0):
            stats["excludedAmbiguousTask2"] += 1
            continue
        dt = np.diff(rows[:, 5])
        deltas.extend(dt.tolist())
        spans.append(rows[:, :2])
        stats["gapsOver50ms"] += int((dt > 50).sum())
        stats["nonPositiveIntervals"] += int((dt <= 0).sum())
        clean, n_cuts = pieces(task, rows)
        stats["breaks"] += n_cuts
        chunks.extend(clean)
    spirals = [c for c in chunks if c["task"] != 2]
    if not spirals:
        rejected[key] = "No eligible continuous spiral after exclusions"
        continue
    details[key] = dict(group="control" if key.startswith("C_") else "PD",
                        source=files[key], spiral=summarize(spirals),
                        hoverCandidate=summarize([c for c in chunks if c["task"] == 2]),
                        segments=len(chunks), tasks=sorted(set(c["task"] for c in chunks)))
    put(work / (key + ".json"), dict(id=key, chunks=chunks), True)


# Keep even the potentially related PD files with shared tasks out of both holdouts.
ambiguous = sorted({k for g in shared for k, _ in g if k in details and details[k]["group"] == "PD"})
rng = random.Random(SEED)
splits = dict(train=list(ambiguous), validation=[], test=[])
for group in ["PD", "control"]:
    keys = sorted((k for k in details if details[k]["group"] == group and k not in ambiguous),
                  key=lambda k: (details[k]["spiral"]["rmsMm"], k))
    n = len(keys) + (len(ambiguous) if group == "PD" else 0)
    # Randomized local rank strata at each end and in the middle of the distribution.
    for name, amount in [("test", round(.25*n)), ("validation", round(.15*n))]:
        picked = [rng.choice(g.tolist()) for g in np.array_split(keys, amount)]
        keys = [k for k in keys if k not in picked]
        splits[name].extend(picked)
    splits["train"].extend(keys)

split = dict(seed=SEED, archiveSha256=DIGEST, trainOnlySharedPD=ambiguous,
             **{s: sorted(v) for s, v in splits.items()})
assert len(set(sum(splits.values(), []))) == len(details) == sum(map(len, splits.values()))
fixed = Path("ml/split.json")
if fixed.exists() and json.loads(fixed.read_text()) != split:
    raise ValueError("Do not overwrite the committed participant split")
put(fixed, split)
coords = np.vstack(spans)
counts = {s: dict(Counter(details[k]["group"] for k in v)) for s, v in splits.items()}
summary = dict(archive=ARCHIVE, sha256=DIGEST, files=len(records), **stats, acrossFileRepeatRows=cross,
               sharedTasks=shared, excludedFiles=rejected, retained=len(details), split=counts,
               intervalMsQuantiles=dict(zip(["min", "q05", "median", "q95", "max"],
                                             np.percentile(deltas, [0, 5, 50, 95, 100]).tolist())),
               intervalModes=Counter(deltas).most_common(6),
               xyMin=coords.min(axis=0).tolist(), xyMax=coords.max(axis=0).tolist(),
               rateHz=RATE, bandHz=[3, 12], trimSamples=EDGE, assumedMmPerUnit=PITCH,
               spectrumSpacingHz=.25, hoverFiles=sum(bool(d["hoverCandidate"]) for d in details.values()),
               seconds=round(sum(d["spiral"]["seconds"] for d in details.values()), 2))
put("results/data.json", summary)
put("results/library.json", details, True)
print(json.dumps(summary, indent=2))
