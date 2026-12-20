import { safe } from "./filters.ts";
import { type FilterFactory, type Point, pt } from "./math.ts";
export type Network = {
  delay?: number;
  layers: { rows: number; cols: number; weight: number[]; bias: number[] }[];
};
export type Vector = (x: ArrayLike<number>) => number;
export function compile(net: Network): Vector {
  const layers = net.layers.map((l) => ({
    rows: l.rows,
    cols: l.cols,
    w: new Float32Array(l.weight),
    bias: new Float32Array(l.bias),
    out: new Float32Array(l.rows),
  }));
  return (input) => {
    let x: ArrayLike<number> = input;
    for (let n = 0; n < layers.length; n++) {
      const { rows, cols, w, bias, out } = layers[n];
      for (let i = 0; i < rows; i++) {
        let s = bias.length ? bias[i] : 0;
        const offset = i * cols;
        for (let j = 0; j < cols; j++) s += x[j] * w[offset + j];
        out[i] = n === layers.length - 1 ? s : Math.max(0, s);
      }
      x = out;
    }
    let skip = 0;
    for (let i = 1; i <= (net.delay ?? 0); i++) skip += input[input.length - i];
    return x[0] + skip;
  };
}
export function learned(net: Network, strength = 1): FilterFactory {
  const predict = compile(net),
    d = net.layers[0].cols;
  return () => {
    const x = new Float32Array(d),
      y = new Float32Array(d);
    let last: Point | undefined;
    return safe((p) => {
      if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 84) {
        x.fill(0);
        y.fill(0);
        last = p;
        return p;
      }
      x.copyWithin(0, 1);
      y.copyWithin(0, 1);
      x[d - 1] = (p.x - last.x) / 16;
      y[d - 1] = (p.y - last.y) / 16;
      last = p;
      return pt(p.x - 16 * predict(x), p.y - 16 * predict(y));
    }, strength);
  };
}
export type Parity = { input: number[][]; output: number[] };
export function parity(net: Network, example: Parity) {
  const f = compile(net);
  return Math.max(...example.input.map((x, i) => Math.abs(f(x) - example.output[i])));
}
