/**
 * Extracts the prototype's LAND dataset into public/data/land.bin.
 *
 * The approved design draws the world plate from a filled-landmass
 * raster, not a coastline outline: that is what gives the hero its
 * lattice of points over North America and Europe. The data lives as a
 * base64 constant inside reference/prototype/index.html, so this pulls
 * it out byte for byte rather than regenerating anything.
 *
 * Format: Int16LE pairs, lon x 10 then lat x 10.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";

const html = await readFile("reference/prototype/index.html", "utf8");
const m = html.match(/const LAND\s*=\s*"([A-Za-z0-9+/=]+)"/);
if (!m) throw new Error("LAND constant not found in the prototype");

const buf = Buffer.from(m[1], "base64");
await mkdir("public/data", { recursive: true });
await writeFile("public/data/land.bin", buf);

const ll = new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2);
let lo0 = Infinity, lo1 = -Infinity, la0 = Infinity, la1 = -Infinity;
for (let i = 0; i < ll.length; i += 2) {
  const lon = ll[i] / 10, lat = ll[i + 1] / 10;
  if (lon < lo0) lo0 = lon;
  if (lon > lo1) lo1 = lon;
  if (lat < la0) la0 = lat;
  if (lat > la1) la1 = lat;
}
console.log(`${buf.length} bytes, ${ll.length / 2} points`);
console.log(`lon ${lo0}..${lo1}  lat ${la0}..${la1}`);
