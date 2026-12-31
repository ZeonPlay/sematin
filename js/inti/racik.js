// Menulis attachable, animation controller, dan addon lengkap dari file yang terpisah-pisah.
// Yang tampil di manekin dan yang diunduh berasal dari hasil yang sama, jadi tidak ada beda di antara keduanya.
import { bulat, jadiId } from "./json.js?v=5c53c8ec";
import { batas, buangAcuan, jangkarDari, letakOtomatis, susun } from "./model.js?v=5c53c8ec";
import { BADAN, BAWAAN, KAPAN, TEMPAT } from "./tetapan.js?v=5c53c8ec";

export const RUANG = "sematin";
/** Tempat pakai: tangan, ditambah semua tempat di badan. slot: slot armor yang dipakai item-nya di game. */
export const TEMPAT_RACIK = [{ id: "tangan", nama: "Tangan", ket: "Pedang, tongkat, perisai", tulang: "", slot: "" }, ...TEMPAT.map((t) => ({ ...t, slot: t.tulang === "head" ? "slot.armor.head" : t.id === "kaki" ? "slot.armor.feet" : t.id === "pinggang" || t.id === "ekor" ? "slot.armor.legs" : "slot.armor.chest" }))];
export const KAPAN_RACIK = KAPAN.filter((k) => k.id !== "tidak");
const REAKSI = new Set(["pukul", "kena"]), GERAK = KAPAN.filter((k) => k.lapis === "gerak");
export const reaksi = (k) => REAKSI.has(k);

/** Partikel siap pakai. Gambarnya dilukis di sini, 8×8, putih supaya bisa diwarnai. */
const LUKISAN = {
    kilau: ["...#....", "...#....", "..###...", "#######.", "..###...", "...#....", "...#....", "........"],
    bara: ["........", "..####..", ".######.", ".######.", ".######.", ".######.", "..####..", "........"],
    asap: ["..###...", ".#####..", "#######.", "########", "########", ".######.", "..####..", "........"],
    salju: ["...#....", ".#.#.#..", "..###...", "#######.", "..###...", ".#.#.#..", "...#....", "........"],
    hati: [".##.##..", "#######.", "#######.", "#######.", ".#####..", "..###...", "...#....", "........"],
    kotak: ["########", "########", "########", "########", "########", "########", "########", "########"],
};
export const SIAP = [
    { id: "kilau", nama: "Kilau", warna: "#ffe9a8", ukuran: 0.07, umur: 0.7, laju: 0.4, turun: 0, radius: 0.35 },
    { id: "bara", nama: "Api", warna: "#ff8a2a", ukuran: 0.09, umur: 0.6, laju: 0.3, turun: 2.2, radius: 0.12, terang: true },
    { id: "asap", nama: "Asap", warna: "#8d8a88", ukuran: 0.12, umur: 1.4, laju: 0.15, turun: 0.7, radius: 0.15, membesar: true },
    { id: "salju", nama: "Salju", warna: "#eef6ff", ukuran: 0.05, umur: 1.4, laju: 0.15, turun: -0.8, radius: 0.5 },
    { id: "hati", nama: "Hati", warna: "#ff5c7c", ukuran: 0.09, umur: 1.1, laju: 0.2, turun: 0.8, radius: 0.35 },
    { id: "kotak", nama: "Percikan", warna: "#ffd24a", ukuran: 0.04, umur: 0.5, laju: 2.4, turun: -6, radius: 0.05, terang: true },
];
export const lukis = (id) => { const px = new Uint8Array(256); LUKISAN[id].forEach((b, y) => [...b].forEach((c, x) => px.set(c === "#" ? [255, 255, 255, 255] : [255, 255, 255, 0], (y * 8 + x) * 4))); return px; };
export const gambarSiap = (id) => `textures/particle/${RUANG}_${id}`;

/** Suara bawaan game yang sering dipakai. */
export const SUARA_GAME = [["item.trident.throw", "Ayunan tajam"], ["item.trident.riptide_1", "Angin berputar"], ["mob.breeze.wind_burst", "Hembusan kuat"], ["random.anvil_land", "Besi jatuh"], ["block.bell.hit", "Lonceng"], ["block.amethyst_cluster.break", "Kristal"], ["random.levelup", "Naik level"], ["random.explode", "Ledakan"], ["mob.blaze.shoot", "Semburan api"], ["mob.endermen.portal", "Teleport"], ["random.bow", "Tarikan busur"], ["mob.enderdragon.growl", "Geraman"]];

export const efekBaru = (jenis, isi, k = {}) => jenis === "partikel"
    ? { jenis, isi, kapan: "selalu", tunda: 0, ulang: 0, tulang: "", geser: [0, 0, 0], warna: SIAP.find((x) => `siap:${x.id}` === isi)?.warna ?? "", jumlah: 100, ukuran: 100, ...k }
    : { jenis, isi, kapan: "pukul", tunda: 0, ulang: 0, pitch: 1, volume: 1, ...k };
const warna3 = (h) => [1, 3, 5].map((i) => bulat(parseInt(h.slice(i, i + 2), 16) / 255));
function partikelSiap(id, e) {
    const x = SIAP.find((y) => `siap:${y.id}` === e.isi), c = warna3(/^#[0-9a-f]{6}$/i.test(e.warna) ? e.warna : x.warna), n = Math.max(1, Math.round((reaksi(e.kapan) ? 16 : e.ulang ? 10 : 12) * e.jumlah / 100)), u = x.ukuran * e.ukuran / 100, pudar = "math.clamp((1.0 - variable.particle_age / variable.particle_lifetime) * 3.0, 0.0, 1.0)", besar = x.membesar ? `${bulat(u)} * (0.5 + variable.particle_age / variable.particle_lifetime)` : `${bulat(u)} * math.clamp((1.0 - variable.particle_age / variable.particle_lifetime) * 2.0, 0.0, 1.0)`, sekali = reaksi(e.kapan) || e.ulang > 0;
    return { format_version: "1.10.0", particle_effect: { description: { identifier: id, basic_render_parameters: { material: "particles_blend", texture: gambarSiap(x.id) } }, components: {
        ...(sekali ? { "minecraft:emitter_rate_instant": { num_particles: n }, "minecraft:emitter_lifetime_once": { active_time: 0.1 } } : { "minecraft:emitter_rate_steady": { spawn_rate: n, max_particles: Math.min(200, n * 3) }, "minecraft:emitter_lifetime_looping": { active_time: 1 } }),
        "minecraft:emitter_shape_sphere": { radius: x.radius, direction: "outwards" },
        "minecraft:particle_lifetime_expression": { max_lifetime: `math.random(${bulat(x.umur * 0.6)}, ${bulat(x.umur * 1.2)})` },
        "minecraft:particle_initial_speed": x.laju, "minecraft:particle_motion_dynamic": { linear_acceleration: [0, x.turun, 0], linear_drag_coefficient: 1 },
        "minecraft:particle_appearance_billboard": { size: [besar, besar], facing_camera_mode: "rotate_xyz", uv: { texture_width: 8, texture_height: 8, uv: [0, 0], uv_size: [8, 8] } },
        ...(x.terang ? {} : { "minecraft:particle_appearance_lighting": {} }),
        "minecraft:particle_appearance_tinting": { color: [...c, pudar] },
    } } };
}

// ---------- letak ----------
const rapiR = (b) => ({ ...b, rotation: b.rotation ?? [0, 0, 0], cubes: b.cubes ?? [] });
/** Titik genggam: bagian bawah model, karena gagang hampir selalu di sana. */
function gagang(bones) {
    const k = batas(bones); if (!k) return [0, 0, 0]; const t = k.max[1] - k.min[1], y = k.min[1] + Math.min(4, t * 0.2);
    const bawah = batas(bones.map((b) => ({ ...b, cubes: b.cubes.filter((c) => c.origin[1] < k.min[1] + Math.max(1, t * 0.25)) }))) ?? k;
    return [(bawah.min[0] + bawah.max[0]) / 2, y, (bawah.min[2] + bawah.max[2]) / 2].map(bulat);
}
function diTangan(geo, id) {
    const { bones } = buangAcuan(geo.bones), pakai = bones.filter((b) => !BADAN[b.name] || b.cubes.length || b.poly_mesh), g = gagang(pakai), pindah = (p) => p.map((x, i) => bulat(x - g[i] + (i === 1 ? 24 : 0))), nama = {}, sudah = new Set([id, "genggam"]);
    for (const b of pakai) { let n = `${id}_${jadiId(b.name) || "bagian"}`, i = 2; while (sudah.has(n)) n = `${id}_${jadiId(b.name) || "bagian"}_${i++}`; sudah.add(n); nama[b.name] = n; }
    const lokator = {};
    const isi = pakai.map((b) => {
        for (const [n, p] of Object.entries(b.lokator ?? {})) lokator[n.toLowerCase()] = { tulang: nama[b.name], titik: pindah(p), putar: b.lokatorPutar?.[n] };
        return { name: nama[b.name], parent: nama[b.parent] ?? id, pivot: pindah(b.pivot), ...(b.rotation.some(Boolean) ? { rotation: b.rotation.map(bulat) } : {}), ...(b.cubes.length ? { cubes: b.cubes.map((c) => ({ ...c, origin: pindah(c.origin), ...(c.rotation ? { pivot: pindah(c.pivot) } : {}) })) } : {}), ...(b.poly_mesh ? { poly_mesh: { ...b.poly_mesh, positions: b.poly_mesh.positions.map(pindah) } } : {}) };
    });
    return { bones: [{ name: "genggam", pivot: [0, 0, 0], binding: "q.item_slot_to_bone_name(c.item_slot)" }, { name: id, parent: "genggam", pivot: [0, 24, 0] }, ...isi], asal: Object.fromEntries(Object.entries(nama).map(([k, v]) => [k.toLowerCase(), [v]])), lokator, bungkus: [id], tw: geo.tw || 64, th: geo.th || 64, catatan: [] };
}
function diBadan(geo, id, tempat, kerangka) {
    const anak = TEMPAT.find((t) => t.id === tempat), sesuai = kerangka && geo.bones.some((b) => { const j = jangkarDari(b.name); return j && (j === anak.tulang || tempat === "kaki" && j.endsWith("Leg")); });
    const semua = Object.fromEntries(geo.bones.map((b) => [b.name, 1])), h = susun(geo, [], { id, tempat, mode: sesuai ? "sesuai" : "satu", geser: sesuai ? [0, 0, 0] : letakOtomatis(geo, tempat), skala: 1, putar: [0, 0, 0], gerakkan: Object.keys(semua).map((n) => n.toLowerCase()) }), g = h.geo["minecraft:geometry"][0];
    return { bones: g.bones, asal: h.asal, lokator: h.lokator, bungkus: g.bones.filter((b) => BADAN[b.parent] && !BADAN[b.name]).map((b) => b.name), tw: g.description.texture_width, th: g.description.texture_height, catatan: h.catatan };
}
/** Letak awal di tangan: gagang tergenggam, ujungnya menghadap ke depan. Angka orang pertama dari pandangan mata. */
export const LETAK_AWAL = { tangan: { luar: { p: [0, 0, 0], r: [80, 0, 0], s: 1 }, mata: { p: [1, -8, 0], r: [25, 20, 12], s: 0.8 } }, badan: { luar: { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, mata: { p: [0, 0, 0], r: [0, 0, 0], s: 1 } } };
export const letakAwal = (tempat) => structuredClone(LETAK_AWAL[tempat === "tangan" ? "tangan" : "badan"]);

export const aturBaru = (nama, tempat, kapan) => ({ nama, tempat, letak: letakAwal(tempat), anim: Object.fromEntries(Object.entries(kapan).map(([n, k]) => [n, { kapan: k, cepat: 100, kuat: 100, ulang: true }])), tambahan: "", efek: [], bahan: "", versi: 0, uuid: Array.from({ length: 5 }, () => crypto.randomUUID()) });
/** Saluran animasi untuk letak. Samping dan naik turun searah angka; maju mundur dibalik, karena depan player adalah z minus. */
export const saluranLetak = ({ p, r, s }) => ({ position: [p[0], p[1], -p[2]], rotation: [...r], scale: [s, s, s] });

// Di pandangan sendiri tangan player terputar oleh animasi bawaan game, jadi sumbu tangan tidak searah layar.
// Angka pemakai dihitung menurut layar (kanan, atas, menjauh), lalu dibalik ke sumbu tangan di sini.
const RAD = Math.PI / 180, kali3 = (a, b) => a.map((r) => [0, 1, 2].map((j) => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
function matriks([x, y, z]) {
    const [a, b, c] = [-x * RAD, -y * RAD, z * RAD], [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
    return kali3(kali3([[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]], [[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]]), [[1, 0, 0], [0, ca, -sa], [0, sa, ca]]);
}
const sudut = (m) => { const s = -m[2][0]; return Math.abs(s) > 0.99999 ? [-Math.atan2(-m[1][2], m[1][1]), -Math.sign(s) * Math.PI / 2, 0].map((x) => bulat(x / RAD)) : [-Math.atan2(m[2][1], m[2][2]), -Math.asin(s), Math.atan2(m[1][0], m[0][0])].map((x) => bulat(x / RAD)); };
// mata player memandang ke z plus, jadi kanan layar adalah x minus
const TANGAN = kali3([[-1, 0, 0], [0, 1, 0], [0, 0, -1]], matriks([95, -45, 115])), BALIK = [0, 1, 2].map((i) => TANGAN.map((r) => r[i]));
/** Saluran animasi untuk letak dari mata player, dengan angka menurut layar. */
export const saluranMata = ({ p, r, s }) => { const [x, y, z] = BALIK.map((b) => b[0] * p[0] + b[1] * p[1] - b[2] * p[2]); return { position: [-x, y, z].map(bulat), rotation: sudut(kali3(BALIK, matriks(r))), scale: [s, s, s] }; };
export const keLayar = (r) => sudut(kali3(TANGAN, matriks(r)));

// ---------- animasi ----------
const angka = (o) => Object.keys(o).filter((k) => k.trim() !== "" && Number.isFinite(Number(k)));
const detik = (t) => { const x = bulat(t); return Number.isInteger(x) ? `${x}.0` : String(x); };
function ubah(v, f, tempo, teks) {
    if (typeof v === "number") return f(v); if (typeof v === "string") return f(teks(v)); if (Array.isArray(v)) return v.slice(0, 3).map((x) => ubah(x, f, tempo, teks));
    if (!v || typeof v !== "object") return 0; if ("vector" in v) return ubah(v.vector, f, tempo, teks); const k = angka(v);
    if (k.length) return Object.fromEntries(k.sort((a, b) => a - b).map((t) => [detik(Number(t) / tempo), ubah(v[t], f, tempo, teks)]));
    const h = {}; for (const s of ["pre", "post"]) if (s in v) h[s] = ubah(v[s], f, tempo, teks); if (v.lerp_mode) h.lerp_mode = v.lerp_mode; return "pre" in h || "post" in h ? h : 0;
}
const ujung = (a) => Number(a.animation_length) || Math.max(0, ...Object.values(a.bones ?? {}).flatMap((b) => Object.values(b ?? {}).flatMap((c) => c && typeof c === "object" && !Array.isArray(c) ? angka(c).map(Number) : [])));

/** Partikel atau suara yang disebut animasi, dicari dengan nama lengkapnya atau ujungnya. */
const temukan = (n, daftar) => { const k = String(n).toLowerCase(), x = daftar.map((d) => [d, d.toLowerCase()]); return (x.find(([, d]) => d === k) ?? x.find(([, d]) => d.split(/[:.]/).pop() === k.split(/[:.]/).pop()))?.[0]; };

/**
 * @param {{geo:any, anim:{nama:string,isi:any}[], atur:any, kerangka:boolean, partikel:string[], suara:string[]}} o partikel, suara: nama yang tersedia dari file pemakai
 */
export function olah({ geo, anim, atur, kerangka = false, partikel = [], suara = [] }) {
    const id = jadiId(atur.nama) || "barang", tangan = atur.tempat === "tangan", dasar = tangan ? diTangan(geo, id) : diBadan(geo, id, atur.tempat, kerangka), catatan = dasar.catatan.map((c) => c.teks);
    const animasi = {}, pendek = {}, awal = `animation.${RUANG}.${id}.`, tambah = (n, isi) => { let s = n, i = 2; while (pendek[s]) s = `${n}_${i++}`; pendek[s] = awal + s; animasi[awal + s] = isi; return s; };
    const letak = (x, f) => ({ loop: true, bones: Object.fromEntries(dasar.bungkus.map((b) => [b, f(x)])) }), isiLuar = letak(atur.letak.luar, saluranLetak), isiMata = letak(atur.letak.mata, saluranMata);
    const main = tangan ? [{ [tambah("letak", isiLuar)]: "!c.is_first_person" }, { [tambah("letak_mata", isiMata)]: "c.is_first_person" }] : [tambah("letak", isiLuar)];
    const tetapEfek = [], keadaan = new Map(), efekKeadaan = new Map(), namaEfek = {}, buatan = {}, bunyi = [], dorong = (m, k, x) => m.set(k, [...(m.get(k) ?? []), x]);
    const bw = BAWAAN.find((x) => x.id && x.id === atur.tambahan);
    if (bw) main.push(tambah("tambahan", { loop: true, bones: Object.fromEntries(dasar.bungkus.map((b) => [b, { ...(bw.rotation ? { rotation: bw.rotation } : {}), ...(bw.position ? { position: bw.position } : {}) }])) }));

    const lokator = structuredClone(dasar.lokator);
    for (const { nama, isi } of anim) {
        const o = atur.anim[nama]; if (!o || o.kapan === "tidak") continue; const sebut = nama.replace(/^animation\./, "");
        const waktu = isi.anim_time_update === undefined, tempo = waktu ? Math.max(0.05, o.cepat / 100) : 1, kuat = o.kuat / 100, tulang = {}, hilang = [];
        const teks = (s) => tempo === 1 ? s : s.replace(/\b(q|query)\.(anim_time|life_time)\b/gi, (m) => `(${m} * ${bulat(tempo)})`), kali = (v) => typeof v === "number" ? bulat(v * kuat) : kuat === 1 ? v : `(${v}) * ${bulat(kuat)}`, besar = (v) => typeof v === "number" ? bulat(1 + (v - 1) * kuat) : kuat === 1 ? v : `1.0 + ((${v}) - 1.0) * ${bulat(kuat)}`;
        for (const [n, s] of Object.entries(isi.bones ?? {})) {
            const baru = dasar.asal[n.toLowerCase()] ?? Object.entries(dasar.asal).find(([k]) => k.toLowerCase() === n.toLowerCase())?.[1]; if (!baru) { hilang.push(n); continue; } const h = {};
            for (const c of ["rotation", "position", "scale"]) if (s?.[c] !== undefined) h[c] = ubah(s[c], c === "scale" ? besar : kali, tempo, teks); if (Object.keys(h).length) for (const b of baru) tulang[b] = h;
        }
        if (hilang.length) { const badan = hilang.filter((n) => jangkarDari(n) || BADAN[n]), lain = hilang.filter((n) => !badan.includes(n)); if (badan.length) catatan.push(`"${sebut}" menggerakkan badan player (${badan.slice(0, 3).join(", ")}). Item hanya bisa menggerakkan dirinya sendiri, jadi bagian itu dilewati.`); if (lain.length) catatan.push(`"${sebut}" menggerakkan tulang yang tidak ada di model: ${lain.slice(0, 3).join(", ")}${lain.length > 3 ? `, dan ${lain.length - 3} lagi` : ""}.`); }
        const lama = ujung(isi) / tempo, sekali = reaksi(o.kapan), h = { loop: sekali ? false : isi.loop === "hold_on_last_frame" || !o.ulang ? "hold_on_last_frame" : true, ...(sekali || lama ? { animation_length: bulat(lama || 0.5) } : {}), bones: tulang };
        for (const k of ["anim_time_update", "blend_weight"]) if (isi[k] !== undefined) h[k] = isi[k]; if (!sekali) for (const k of ["start_delay", "loop_delay"]) if (isi[k] !== undefined) h[k] = isi[k];
        const pe = {}; for (const [t, x] of Object.entries(isi.particle_effects ?? {})) for (const e of [x].flat()) { const p = temukan(e?.effect, partikel); if (!p) { catatan.push(`Partikel "${e?.effect}" di animasi "${sebut}" belum ada filenya.`); continue; } const s = jadiId(p); namaEfek[s] = p; (pe[detik(Number(t) / tempo)] ??= []).push({ ...e, effect: s }); }
        if (Object.keys(pe).length) h.particle_effects = pe;
        for (const [t, x] of Object.entries(isi.sound_effects ?? {})) for (const e of [x].flat()) { const b = temukan(e?.effect, suara) ?? (String(e?.effect ?? "").includes(".") ? e.effect : null); if (b) bunyi.push({ isi: b, kapan: o.kapan, tunda: bulat(Number(t) / tempo), ulang: h.loop === true && lama ? bulat(lama) : 0, pitch: 1, volume: 1 }); else catatan.push(`Suara "${e?.effect}" di animasi "${sebut}" belum ada filenya.`); }
        if (!Object.keys(tulang).length && !h.particle_effects) continue; const s = tambah(jadiId(nama.split(".").pop()) || "gerak", h); if (o.kapan === "selalu") main.push(s); else dorong(keadaan, o.kapan, s);
    }

    // efek tambahan: partikel menempel di sebuah tulang lewat locator-nya sendiri
    // bagian yang paling menonjol: di tangan yang terjauh dari gagang, di badan yang paling besar
    const tulangUjung = () => {
        const isi = dasar.bones.filter((b) => b.cubes?.length || b.poly_mesh).map((b) => { const k = batas([{ ...rapiR(b), parent: undefined, rotation: [0, 0, 0] }]), u = [0, 1, 2].map((i) => k.max[i] - k.min[i]); return { n: b.name, v: tangan ? Math.hypot(...[0, 1, 2].map((i) => (k.max[i] + k.min[i]) / 2 - (i === 1 ? 24 : 0))) : u[0] * u[1] * u[2] }; });
        return isi.sort((a, b) => b.v - a.v)[0]?.n ?? dasar.bungkus[0];
    };
    atur.efek.forEach((e, n) => {
        if (e.jenis === "suara") { if (e.isi) bunyi.push({ isi: e.isi, kapan: e.kapan, tunda: e.tunda, ulang: e.ulang, pitch: e.pitch, volume: e.volume }); return; }
        const siap = e.isi.startsWith("siap:"), pid = siap ? `${RUANG}:${id}_efek_${n + 1}` : e.isi, s = `efek_${n + 1}`; if (!siap && !partikel.includes(pid)) return; if (siap) buatan[pid] = partikelSiap(pid, e);
        const t = dasar.asal[e.tulang.toLowerCase()]?.[0] ?? tulangUjung(), b = dasar.bones.find((x) => x.name === t), k = batas([{ ...rapiR(b), parent: undefined, rotation: [0, 0, 0] }]), pusat = k ? [0, 1, 2].map((i) => (k.min[i] + k.max[i]) / 2) : b.pivot;
        lokator[s] = { tulang: t, titik: [pusat[0] + e.geser[0], pusat[1] + e.geser[1], pusat[2] - e.geser[2]].map(bulat) }; namaEfek[s] = pid; const tembak = { effect: s, locator: s };
        if (reaksi(e.kapan)) dorong(keadaan, e.kapan, tambah(s, { loop: false, animation_length: bulat(e.tunda + 0.1), particle_effects: { [detik(e.tunda)]: [tembak] } }));
        else if (e.ulang > 0) { const x = tambah(s, { loop: true, animation_length: bulat(e.ulang), particle_effects: { "0.0": [tembak] } }); if (e.kapan === "selalu") main.push(x); else dorong(keadaan, e.kapan, x); }
        else if (e.kapan === "selalu") tetapEfek.push(tembak); else dorong(efekKeadaan, e.kapan, tembak);
    });
    for (const [n, l] of Object.entries(lokator)) { const b = dasar.bones.find((x) => x.name === (l.badan ?? l.tulang)); if (b) (b.locators ??= {})[n] = l.putar?.some(Boolean) ? { offset: l.titik.map(bulat), rotation: l.putar } : l.titik.map(bulat); }

    // ----- controller -----
    const kontrol = {}, kNama = {}, pasang = (n, isi) => { const x = `controller.animation.${RUANG}.${id}.${n}`; kontrol[x] = isi; kNama[`k_${n}`] = x; main.push(`k_${n}`); };
    if (tetapEfek.length) pasang("tetap", { initial_state: "default", states: { default: { particle_effects: tetapEfek } } });
    const pakai = GERAK.filter((k) => keadaan.has(k.id) || efekKeadaan.has(k.id) || k.id === "diam");
    if (pakai.length > 1 || keadaan.has("diam") || efekKeadaan.has("diam")) {
        const st = {};
        for (const [i, k] of pakai.entries()) {
            const pindah = pakai.slice(0, i).map((x) => ({ [x.id]: x.syarat })); if (k.syarat) for (const x of pakai.slice(i + 1)) pindah.push({ [x.id]: x.syarat ? `!(${k.syarat}) && (${x.syarat})` : `!(${k.syarat})` });
            st[k.id] = { ...(keadaan.has(k.id) ? { animations: keadaan.get(k.id) } : {}), ...(efekKeadaan.has(k.id) ? { particle_effects: efekKeadaan.get(k.id) } : {}), ...(pindah.length ? { transitions: pindah } : {}), blend_transition: 0.2, blend_via_shortest_path: true };
        }
        pasang("gerak", { initial_state: "diam", states: st });
    }
    const reaksiAda = [...REAKSI].filter((k) => keadaan.has(k));
    for (const k of reaksiAda) {
        // beberapa animasi main bergantian. Paling sedikit dua keadaan, supaya pukulan cepat memulai lagi dari awal
        const isi = keadaan.get(k), efek = isi.filter((s) => /^efek_\d+$/.test(s)), gerak = isi.filter((s) => !efek.includes(s)), m = Math.max(2, gerak.length), ke = `v.${k}_ke`, sudah = `v.${k}_sudah`, tuju = (kecuali) => Array.from({ length: m }, (_, i) => i).filter((i) => i !== kecuali).map((i) => ({ [`${k}_${i + 1}`]: `${ke} != ${sudah} && math.mod(${ke}, ${m}) == ${(i + 1) % m}` })), st = { siap: { transitions: tuju(-1), blend_transition: 0.1 } };
        for (let i = 0; i < m; i++) st[`${k}_${i + 1}`] = { animations: [...(gerak.length ? [gerak[i % gerak.length]] : []), ...efek], on_entry: [`${sudah} = ${ke};`], transitions: [...tuju(i), { siap: "query.all_animations_finished" }], blend_transition: 0.1, blend_via_shortest_path: true };
        pasang(k, { initial_state: "siap", states: st });
    }
    const milik = "query.is_owner_identifier_any('minecraft:player')", skrip = {};
    if (reaksiAda.length) {
        skrip.initialize = reaksiAda.flatMap((k) => [`v.${k}_ke = 0.0;`, `v.${k}_sudah = 0.0;`, `v.${k}_lalu = 0.0;`]); skrip.pre_animation = [];
        if (reaksiAda.includes("pukul")) skrip.pre_animation.push(`t.a = ${milik} ? context.owning_entity->variable.attack_time : 0.0;`, "(t.a > 0.0 && (v.pukul_lalu <= 0.0 || t.a < v.pukul_lalu - 0.15)) ? { v.pukul_ke = v.pukul_ke + 1.0; };", "v.pukul_lalu = t.a;");
        // hurt_time tidak selalu diisi oleh game, jadi nyawa yang berkurang juga dihitung
        if (reaksiAda.includes("kena")) skrip.pre_animation.push(`t.h = ${milik} ? context.owning_entity->query.health : 0.0;`, `t.s = ${milik} ? context.owning_entity->query.hurt_time : 0.0;`, "((t.h < (v.kena_nyawa ?? t.h)) || (t.s > 0.0 && v.kena_lalu <= 0.0)) ? { v.kena_ke = v.kena_ke + 1.0; };", "v.kena_nyawa = t.h;", "v.kena_lalu = t.s;");
    }

    const nyala = atur.bahan === "nyala", bahan = nyala ? "entity_emissive_alpha" : atur.bahan === "bening" ? "entity_alphablend" : "entity_alphatest", gambar = `textures/${RUANG}/${id}`, kr = `controller.render.${RUANG}_${id}`, idGeo = `geometry.${RUANG}.${id}`;
    const k = batas(dasar.bones.map(rapiR)), lebar = Math.max(4, Math.ceil(Math.max(...[0, 2].flatMap((i) => [Math.abs(k.min[i]), Math.abs(k.max[i])])) / 8) + 2), putarUv = dasar.bones.some((b) => b.cubes?.some((c) => Object.values(c.uv ?? {}).some((f) => f.uv_rotation)));
    const d = { identifier: `${RUANG}:${id}`, materials: { default: bahan }, textures: { default: gambar }, geometry: { default: idGeo }, ...(Object.keys(namaEfek).length ? { particle_effects: namaEfek } : {}), animations: { ...pendek, ...kNama }, scripts: { ...skrip, animate: main }, render_controllers: [tangan ? kr : { [kr]: "c.item_slot != 'main_hand' && c.item_slot != 'off_hand'" }] };
    return { id, identitas: d.identifier, d, tangan, slot: TEMPAT_RACIK.find((t) => t.id === atur.tempat).slot, rc: { [kr]: { geometry: "Geometry.default", materials: [{ "*": "Material.default" }], textures: ["Texture.default"] } }, kontrol, animasi, buatan, bunyi, isiLuar, isiMata, bungkus: dasar.bungkus, catatan: [...new Set(catatan)], keadaan: Object.fromEntries([...new Set([...keadaan.keys(), ...efekKeadaan.keys(), ...bunyi.map((b) => b.kapan)])].filter((x) => x !== "selalu").map((x) => [x, 1])), gambar,
        geo: { format_version: putarUv ? "1.21.0" : "1.12.0", "minecraft:geometry": [{ description: { identifier: idGeo, texture_width: dasar.tw, texture_height: dasar.th, visible_bounds_width: lebar, visible_bounds_height: 6, visible_bounds_offset: [0, 1.5, 0] }, bones: dasar.bones }] } };
}

/** Untuk pratinjau saja: suara dari script addon-nya dimainkan sebagai suara animasi. @returns {{d:any, animasi:any, alias:Map<string,any>}} */
export function denganBunyi(d, animasi, kontrol, bunyi) {
    const alias = new Map(), a = { ...animasi }, k = structuredClone(kontrol), n = structuredClone(d);
    bunyi.forEach((b, i) => {
        const nama = `bunyi_${i}`, id = `animation.${RUANG}.pratinjau.${nama}`; alias.set(nama, b); n.animations[nama] = id; const saat = { effect: nama };
        a[id] = reaksi(b.kapan) || !b.ulang ? { loop: false, animation_length: b.tunda + 0.1, sound_effects: { [detik(b.tunda)]: [saat] } } : { loop: true, animation_length: b.ulang, sound_effects: { [detik(Math.min(b.tunda, b.ulang))]: [saat] } };
        const x = KAPAN.find((y) => y.id === b.kapan);
        if (b.kapan === "selalu") { n.scripts.animate.push(nama); return; }
        const c = `controller.animation.${RUANG}.pratinjau.${nama}`, syarat = b.kapan === "pukul" ? "context.owning_entity->variable.attack_time > 0.0" : b.kapan === "kena" ? "context.owning_entity->query.hurt_time > 0.0" : b.kapan === "diam" ? `!(${GERAK.filter((y) => y.syarat).map((y) => `(${y.syarat})`).join(" || ")})` : b.kapan === "jalan" && bunyi.some((y) => y.kapan === "lari") ? `(${x.syarat}) && !q.is_sprinting` : x?.syarat; if (!syarat) return;
        k[c] = { initial_state: "siap", states: { siap: { transitions: [{ bunyi: syarat }] }, bunyi: { animations: [nama], transitions: [{ siap: reaksi(b.kapan) ? `!(${syarat}) && q.all_animations_finished` : `!(${syarat})` }] } } }; n.animations[`k_${nama}`] = c; n.scripts.animate.push(`k_${nama}`);
    });
    return { d: n, animasi: a, kontrol: k, alias };
}

// ---------- addon ----------
const SKRIP = (item, slot, daftar) => `// Dibuat oleh Sematin. Memutar suara barang ini menurut keadaan pemakainya.
import { system, world } from "@minecraft/server";

const ITEM = ${JSON.stringify(item)}, SLOT = ${JSON.stringify(slot)};
const SUARA = ${JSON.stringify(daftar, null, 4)};
const keadaan = new Map();

const memakai = (p) => { try { const e = p.getComponent("minecraft:equippable"); return SLOT.some((s) => e?.getEquipment(s)?.typeId === ITEM); } catch { return false; } };
const bunyikan = (p, s) => { try { if (p.isValid) p.dimension.playSound(s.id, p.location, { pitch: s.pitch, volume: s.volume }); } catch { /* chunk belum dimuat */ } };
function saat(p, kapan) {
    if (p?.typeId !== "minecraft:player" || !memakai(p)) return;
    for (const s of SUARA) if (s.kapan === kapan) system.runTimeout(() => bunyikan(p, s), Math.max(1, Math.round(s.tunda * 20)));
}
const ayunan = new Map();
const pukul = (p) => { const t = system.currentTick; if (t - (ayunan.get(p.id) ?? -9) < 4) return; ayunan.set(p.id, t); saat(p, "pukul"); };
world.afterEvents.playerSwingStart?.subscribe((e) => pukul(e.player));
world.afterEvents.entityHitEntity.subscribe((e) => pukul(e.damagingEntity));
world.afterEvents.entityHitBlock.subscribe((e) => pukul(e.damagingEntity));
world.afterEvents.entityHurt.subscribe((e) => saat(e.hurtEntity, "kena"));
world.afterEvents.playerLeave.subscribe((e) => { keadaan.delete(e.playerId); ayunan.delete(e.playerId); });

/** Satu keadaan saja yang berlaku, dengan urutan yang sama seperti animasinya. */
function kini(p) {
    if (p.isSleeping) return "tidur"; if (p.isGliding) return "terbang"; if (p.isSwimming) return "renang"; if (p.getComponent("minecraft:riding")) return "naik";
    if (!p.isOnGround && !p.isInWater) return "udara"; if (p.isSneaking) return "jongkok";
    const v = p.getVelocity(), laju = Math.hypot(v.x, v.z); return laju > 0.02 ? p.isSprinting && SUARA.some((s) => s.kapan === "lari") ? "lari" : "jalan" : "diam";
}
if (SUARA.some((s) => s.kapan !== "pukul" && s.kapan !== "kena")) system.runInterval(() => {
    for (const p of world.getAllPlayers()) {
        if (!memakai(p)) { keadaan.delete(p.id); continue; }
        const t = system.currentTick, k = kini(p); let x = keadaan.get(p.id); if (!x) keadaan.set(p.id, x = { jam: SUARA.map(() => -1) });
        SUARA.forEach((s, i) => {
            if (s.kapan === "pukul" || s.kapan === "kena") return;
            if (s.kapan !== "selalu" && s.kapan !== k) { x.jam[i] = -1; return; }
            if (x.jam[i] === -1) x.jam[i] = t + Math.round(s.tunda * 20);
            if (t >= x.jam[i]) { bunyikan(p, s); x.jam[i] = s.ulang > 0 ? t + Math.max(2, Math.round(s.ulang * 20)) : Infinity; }
        });
    }
}, 2);
`;
const SLOT_SKRIP = { "slot.armor.head": ["Head"], "slot.armor.chest": ["Chest"], "slot.armor.legs": ["Legs"], "slot.armor.feet": ["Feet"], "": ["Mainhand", "Offhand"] };

/**
 * Isi addon yang siap dipasang.
 * @param {{h:any, atur:any, tekstur:Uint8Array, ikon:Uint8Array, partikel:Record<string,any>, gambarPartikel:[string,Uint8Array][], suara:{id:string,nama:string,isi:Uint8Array}[], asal:[string,Uint8Array][]}} o
 * @returns {[string, string|Uint8Array][]}
 */
export function kemasRacikan({ h, atur, tekstur, ikon, partikel, gambarPartikel, suara, asal }) {
    const { id } = h, nama = atur.nama.trim() || "Barang baru", V = [1, 0, atur.versi], [bp, bpData, bpSkrip, rp, rpData] = atur.uuid, mesin = [1, 21, 90], j = (x) => JSON.stringify(x, null, 2), out = [], B = `${id}_BP/`, R = `${id}_RP/`;
    const bunyi = h.bunyi.map(({ isi, kapan, tunda, ulang, pitch, volume }) => ({ id: isi, kapan, tunda, ulang, pitch, volume }));
    const kepala = (n, ket, u) => ({ name: n, description: ket, uuid: u, version: V, min_engine_version: mesin });
    out.push([`${B}manifest.json`, j({ format_version: 2, header: kepala(nama, "Dibuat dengan Sematin", bp), modules: [{ type: "data", uuid: bpData, version: V }, ...(bunyi.length ? [{ type: "script", language: "javascript", entry: "scripts/main.js", uuid: bpSkrip, version: V }] : [])], dependencies: [{ uuid: rp, version: V }, ...(bunyi.length ? [{ module_name: "@minecraft/server", version: "2.0.0" }] : [])] })],
        [`${R}manifest.json`, j({ format_version: 2, header: kepala(nama, "Dibuat dengan Sematin", rp), modules: [{ type: "resources", uuid: rpData, version: V }] })]);
    if (bunyi.length) out.push([`${B}scripts/main.js`, SKRIP(h.identitas, SLOT_SKRIP[h.slot], bunyi)]);
    out.push([`${B}items/${id}.json`, j({ format_version: "1.21.90", "minecraft:item": { description: { identifier: h.identitas, menu_category: { category: "equipment" } }, components: { "minecraft:icon": h.identitas.replace(":", "_"), "minecraft:display_name": { value: nama }, "minecraft:max_stack_size": 1, ...(h.tangan ? { "minecraft:hand_equipped": true, "minecraft:allow_off_hand": true } : { "minecraft:wearable": { slot: h.slot } }) } } })]);
    out.push([`${R}attachables/${id}.json`, j({ format_version: "1.10.0", "minecraft:attachable": { description: h.d } })], [`${R}models/entity/${id}.geo.json`, JSON.stringify(h.geo)], [`${R}animations/${id}.animation.json`, j({ format_version: "1.8.0", animations: h.animasi })], [`${R}render_controllers/${id}.json`, j({ format_version: "1.8.0", render_controllers: h.rc })]);
    if (Object.keys(h.kontrol).length) out.push([`${R}animation_controllers/${id}.json`, j({ format_version: "1.10.0", animation_controllers: h.kontrol })]);
    out.push([`${R}${h.gambar}.png`, tekstur], [`${R}textures/items/${h.identitas.replace(":", "_")}.png`, ikon], [`${R}textures/item_texture.json`, j({ resource_pack_name: id, texture_name: "atlas.items", texture_data: { [h.identitas.replace(":", "_")]: { textures: `textures/items/${h.identitas.replace(":", "_")}` } } })], [`${B}pack_icon.png`, ikon], [`${R}pack_icon.png`, ikon]);
    for (const [p, isi] of Object.entries({ ...partikel, ...h.buatan })) out.push([`${R}particles/${jadiId(p)}.json`, j(isi)]);
    for (const [p, isi] of gambarPartikel) out.push([`${R}${p}.png`, isi]);
    if (suara.length) { out.push([`${R}sounds/sound_definitions.json`, j({ format_version: "1.14.0", sound_definitions: Object.fromEntries(suara.map((s) => [s.id, { category: "player", sounds: [{ name: `sounds/${RUANG}/${s.nama.replace(/\.\w+$/, "")}` }] }])) })]); for (const s of suara) out.push([`${R}sounds/${RUANG}/${s.nama}`, s.isi]); }
    // file asal dan pengaturannya ikut disimpan, supaya bisa dibuka dan diubah lagi di Sematin
    out.push([`${R}sematin/racikan.sematin`, JSON.stringify({ versi: 1, geometry: atur.geometry, atur, bunyi })]); for (const [n, isi] of asal) out.push([`${R}sematin/asal/${n}.sematin`, isi]);
    return out;
}
