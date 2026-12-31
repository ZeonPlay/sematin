// Block custom: bentuk, gambar tiap sisi, dan permutasinya menurut state.
import { molang } from "./molang.js?v=4852b49a";

const SISI = ["north", "east", "south", "west", "up", "down"], ANGKUT = /^minecraft:(geometry\.full_block|unit_cube)$/;
const muka = (sisi) => Object.fromEntries(sisi.map((s) => [s, { uv: [0, 0], uv_size: [16, 16], material_instance: s }])), rangka = (id, cubes) => ({ id, tw: 16, th: 16, utuh: true, bones: [{ name: "block", pivot: [0, 0, 0], rotation: [0, 0, 0], cubes }] });
/** Bentuk bawaan block: kubus penuh, atau silang seperti bunga. */
export const geoBlok = (id) => /cross$/.test(id) ? rangka(id, [45, -45].map((y) => ({ origin: [-8, 0, 0], size: [16, 16, 0], pivot: [0, 8, 0], rotation: [0, y, 0], uv: muka(["north", "south"]) }))) : rangka(id, [{ origin: [-8, 0, -8], size: [16, 16, 16], uv: muka(SISI) }]);

const teksGeo = (x) => typeof x === "string" ? x : x?.identifier;
/** Semua geometry yang mungkin dipakai block ini, huruf kecil. */
export const geoDariBlok = (b) => [...new Set([b.komponen, ...b.permutasi.map((p) => p.components ?? {})].flatMap((c) => [teksGeo(c["minecraft:geometry"]), teksGeo(c["minecraft:item_visual"]?.geometry), teksGeo(c["minecraft:item_visual"]?.["minecraft:geometry"])]).filter(Boolean).map((x) => x.toLowerCase()))];

/** @param {any} j isi file block, bagian minecraft:block */
export function bacaBlok(j) {
    const d = j.description ?? {}, state = {}, t = d.traits ?? {};
    for (const [n, v] of Object.entries(d.states ?? d.properties ?? {})) { const x = Array.isArray(v) ? v : v?.values?.min !== undefined ? Array.from({ length: Math.min(16, v.values.max - v.values.min + 1) }, (_, i) => v.values.min + i) : []; if (x.length) state[n] = x; }
    for (const s of t["minecraft:placement_direction"]?.enabled_states ?? []) state[s] = /facing/.test(s) ? ["south", "north", "east", "west", "up", "down"] : ["south", "north", "east", "west"];
    for (const s of t["minecraft:placement_position"]?.enabled_states ?? []) state[s] = /vertical/.test(s) ? ["bottom", "top"] : ["up", "down", "north", "south", "east", "west"];
    const m = t["minecraft:multi_block"], susun = m && { jumlah: Math.min(4, Number(m.parts) || 1), arah: m.direction === "down" ? -1 : 1 };
    return { id: String(d.identifier ?? "").toLowerCase(), state, susun: susun?.jumlah > 1 ? susun : null, komponen: j.components ?? {}, permutasi: Array.isArray(j.permutations) ? j.permutations : [] };
}
/** Tampilan block untuk nilai state tertentu. @param {any} b hasil bacaBlok() @param {Record<string,any>} nilai @param {any} [rp] isi blocks.json untuk block ini */
export function rupaBlok(b, nilai = {}, rp = null) {
    const st = (n) => { const x = nilai[n] ?? b.state[n]?.[0] ?? (n === "minecraft:multi_block_part" ? 0 : 0); return typeof x === "boolean" ? +x : typeof x === "string" ? x.toLowerCase() : x; }, k = { q: { block_state: st, block_property: st, has_block_state: (n) => +(n in b.state) }, v: {} };
    const c = { ...b.komponen }; for (const p of b.permutasi) if (molang(String(p.condition ?? "0"))(k)) Object.assign(c, p.components);
    const g = c["minecraft:geometry"], geo = (teksGeo(g) ?? "minecraft:geometry.full_block").toLowerCase(), t = c["minecraft:transformation"] ?? {}, asal = c["minecraft:material_instances"];
    const isi = {}; for (const [n, x] of Object.entries(asal ?? {})) { let y = x; for (let i = 0; typeof y === "string" && i < 5; i++) y = asal[y]; if (y?.texture) isi[n] = { tekstur: y.texture, cara: y.render_method ?? "opaque", warna: y.tint_method }; }
    const lama = rp?.textures; if (!asal && lama) { const s = typeof lama === "string" ? { "*": lama } : lama; for (const [n, x] of Object.entries(s)) if (n === "side") for (const y of SISI.slice(0, 4)) isi[y] ??= { tekstur: x, cara: "opaque" }; else isi[n] = { tekstur: x, cara: "opaque" }; }
    const tampak = Object.entries(g?.bone_visibility ?? {}).map(([n, x]) => [n.toLowerCase(), Boolean(typeof x === "string" ? molang(x)(k) : x)]);
    return { geo, bawaan: ANGKUT.test(geo) || /^minecraft:geometry\.cross$/.test(geo), isi, tampak: new Map(tampak), geser: t.translation ?? [0, 0, 0], putar: t.rotation ?? [0, 0, 0], skala: t.scale ?? [1, 1, 1] };
}
/** Jalur gambar dari nama di terrain_texture.json. */
export function jalurBlok(nama, daftar) { let x = daftar[nama]?.textures ?? daftar[nama]; if (Array.isArray(x)) x = x[0]; if (x && typeof x === "object") x = x.path ?? x.variations?.[0]?.path; return typeof x === "string" ? x : nama; }
