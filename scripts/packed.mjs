import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
// Lossless relative to the Float32Array conversion performed by compile().
// Each layer is encoded as little-endian IEEE 754 with no runtime model download.
export const networkPlugin = (intentOnly = false) => ({
  name: "embedded-float32",
  setup(build) {
    build.onLoad({ filter: /[\\/]ml[\\/]weights\.json$/ }, (args) => {
      const original = JSON.parse(readFileSync(args.path, "utf8"));
      if (intentOnly) delete original.motion;
      const pack = (arr) => {
        const buf = Buffer.alloc(arr.length * 4);
        arr.forEach((x, i) => {buf.writeFloatLE(x, i * 4);});
        const str = buf.toString("base64");
        const back = Buffer.from(str, "base64");
        arr.forEach((x, i) => {assert.equal(back.readFloatLE(i * 4), Math.fround(x));});
        return str;
      };
      const data = Object.fromEntries(
        Object.entries(original).map(([k, net]) => [
          k,
          { ...net, layers: net.layers.map((l) => ({ ...l, weight: pack(l.weight), bias: pack(l.bias) })) },
        ]),
      );
      const contents = `
    const packed=${JSON.stringify(data)};
    function values(s){
      const a=atob(s), raw=new DataView(new ArrayBuffer(a.length));
      for(let i=0;i<a.length;i++)raw.setUint8(i,a.charCodeAt(i));
      return Float32Array.from({length:a.length/4},(_,i)=>raw.getFloat32(i*4,true));
    }
    for(const net of Object.values(packed)) for(const layer of net.layers){
      layer.weight=values(layer.weight);
      layer.bias=values(layer.bias);
    }
    export default packed;
   `;
      return { loader: "js", contents };
    });
  },
});
export const packed = networkPlugin();
