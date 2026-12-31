// Membaca geometry (lama, baru, .bbmodel) dan menyusunnya supaya menempel di badan player.
import { Galat, bulat, jadiId } from "./json.js?v=4852b49a";
import { BADAN, BAWAAN, JANGKAR, KAPAN, KOTAK, NAMA_TULANG, NS, TEMPAT } from "./tetapan.js?v=4852b49a";

const SISI = ["north", "east", "south", "west", "up", "down"];
export const TINGGI = "query.get_root_locator_offset('armor_offset.default_neck', 1)";
const v3 = (v, d = 0) => [0, 1, 2].map((i) => { const x = Number(Array.isArray(v) ? v[i] : d); return Number.isFinite(x) ? x : d; });

/** Nama tulang badan player, apa pun gaya penulisannya. */
const POLOS = Object.fromEntries(JANGKAR.map((j) => [j.toLowerCase(), j]));
export const jangkarDari = (nama) => POLOS[String(nama).toLowerCase().replace(/[\s_.-]/g, "").replace(/^(player|steve|alex)/, "")];

/** UV kotak menjadi UV per sisi, sama seperti Blockbench. */
function bukaUv(uv, size, mirror) {
    const [w, h, d] = size.map((x) => Math.floor(Math.abs(x) + 1e-7));
    const [u, v] = uv;
    const f = {
        east: [u, v + d, d, h], north: [u + d, v + d, w, h], west: [u + d + w, v + d, d, h], south: [u + 2 * d + w, v + d, w, h],
        up: [u + d, v, w, d], down: [u + d + w, v + d, w, -d],
    };
    if (mirror) {
        [f.east, f.west] = [f.west, f.east];
        for (const k of SISI) { const [a, b, c, e] = f[k]; f[k] = [a + c, b, -c, e]; }
    }
    return Object.fromEntries(SISI.map((k) => [k, { uv: f[k].slice(0, 2), uv_size: f[k].slice(2) }]));
}

function rapiKubus(c, tulang) {
    const size = v3(c.size), k = { origin: v3(c.origin), size };
    const inf = c.inflate ?? tulang.inflate;
    if (inf) k.inflate = Number(inf) || 0;
    if (c.rotation && v3(c.rotation).some(Boolean)) { k.rotation = v3(c.rotation); k.pivot = v3(c.pivot ?? [0, 1, 2].map((i) => k.origin[i] + size[i] / 2)); }
    if (Array.isArray(c.uv)) k.uv = bukaUv(c.uv.map(Number), size, c.mirror ?? tulang.mirror);
    else {
        k.uv = {};
        for (const s of SISI) {
            const f = c.uv?.[s];
            if (!f || !Array.isArray(f.uv)) continue;
            const bw = s === "up" || s === "down" ? [size[0], size[2]] : [s === "north" || s === "south" ? size[0] : size[2], size[1]];
            k.uv[s] = { uv: f.uv.map(Number), uv_size: (f.uv_size ?? bw).map(Number), ...(f.uv_rotation ? { uv_rotation: f.uv_rotation } : {}), ...(f.material_instance ? { material_instance: String(f.material_instance) } : {}) };
        }
    }
    return k;
}

function rapiGeo(id, tw, th, bones) {
    const out = [], pakai = new Set();
    for (const b of bones ?? []) {
        if (!b || typeof b.name !== "string") continue;
        let nama = b.name, n = 2;
        while (pakai.has(nama.toLowerCase())) nama = `${b.name}_${n++}`;
        pakai.add(nama.toLowerCase());
        const t = { name: nama, parent: b.parent, pivot: v3(b.pivot), rotation: v3(b.rotation ?? b.bind_pose_rotation), cubes: [] };
        if (!b.neverRender) t.cubes = (b.cubes ?? []).filter((c) => c && c.size).map((c) => rapiKubus(c, b));
        if (b.poly_mesh?.positions) t.poly_mesh = b.poly_mesh;
        if (b.binding) t.ikat = String(b.binding);
        if (b.texture_meshes) t.jalaTexture = true;
        if (b.locators && Object.keys(b.locators).length) t.lokator = Object.fromEntries(Object.entries(b.locators).map(([k, v]) => [k, v3(Array.isArray(v) ? v : v?.offset)]));
        const arah = Object.entries(t.lokator ?? {}).flatMap(([k]) => { const r = v3(b.locators[k]?.rotation); return r.some(Boolean) ? [[k, r]] : []; }); if (arah.length) t.lokatorPutar = Object.fromEntries(arah);
        out.push(t);
    }
    // induk yang hilang atau berputar dilepas
    const peta = new Map(out.map((b) => [b.name.toLowerCase(), b]));
    for (const b of out) {
        b.parent = b.parent ? peta.get(String(b.parent).toLowerCase())?.name : undefined;
        const lewat = new Set([b.name]);
        for (let p = b.parent; p; p = peta.get(p.toLowerCase()).parent) { if (lewat.has(p)) { b.parent = undefined; break; } lewat.add(p); }
    }
    return { id, tw: Number(tw) || 0, th: Number(th) || 0, bones: out };
}

/** File .geo.json gaya lama maupun baru. @returns daftar geometry di dalamnya */
export function muatGeo(j) {
    const out = [];
    const baru = j["minecraft:geometry"];
    if (Array.isArray(baru)) {
        for (const g of baru) out.push(rapiGeo(g.description?.identifier ?? "geometry.model", g.description?.texture_width, g.description?.texture_height, g.bones));
    } else {
        for (const [k, g] of Object.entries(j)) {
            if (!k.startsWith("geometry.") || typeof g !== "object") continue;
            const [id, induk] = k.split(":");
            const kunci = induk && Object.keys(j).find((x) => x.split(":")[0] === induk);
            const milik = g.bones ?? [];
            const warisan = kunci ? (j[kunci].bones ?? []).filter((b) => !milik.some((m) => m.name === b.name)) : [];
            out.push(rapiGeo(id, g.texturewidth ?? j[kunci]?.texturewidth, g.textureheight ?? j[kunci]?.textureheight, [...warisan, ...milik]));
        }
    }
    const berisi = out.filter((g) => g.bones.some((b) => b.cubes.length || b.poly_mesh));
    if (!berisi.length) throw new Galat("Modelnya kosong, tidak ada kubus di dalamnya", "Di Blockbench: File, Export, Export Bedrock Geometry.");
    return berisi;
}

/** Proyek .bbmodel: bentuk dan texture. */
export function muatBB(m) {
    const el = new Map((m.elements ?? []).map((e) => [e.uuid, e])), gr = new Map((m.groups ?? []).map((g) => [g.uuid, g]));
    const catatan = [], bones = [], hitung = new Map();
    let mesh = 0;
    const kubus = (e) => {
        const a = v3(e.from), b = v3(e.to), o = v3(e.origin), r = v3(e.rotation);
        const c = { origin: [-b[0], a[1], a[2]], size: [0, 1, 2].map((i) => b[i] - a[i]), uv: {} };
        if (e.inflate) c.inflate = e.inflate;
        if (r.some(Boolean)) { c.pivot = [-o[0], o[1], o[2]]; c.rotation = [-r[0], -r[1], r[2]]; }
        for (const s of SISI) {
            const f = e.faces?.[s];
            if (!f || f.texture === null || f.texture === undefined && !e.box_uv) continue;
            if (typeof f.texture === "number") hitung.set(f.texture, (hitung.get(f.texture) ?? 0) + 1);
            let u = f.uv;
            if (s === "up" || s === "down") u = [u[2], u[3], u[0], u[1]];
            c.uv[s] = { uv: [u[0], u[1]], uv_size: [u[2] - u[0], u[3] - u[1]], ...(f.rotation ? { uv_rotation: f.rotation } : {}) };
        }
        return c;
    };
    const lepas = [];
    const jalan = (n, induk) => {
        if (typeof n === "string") {
            const e = el.get(n);
            if (!e || e.export === false) return null;
            if (e.type && e.type !== "cube") { if (e.type === "mesh") mesh++; return null; }
            return kubus(e);
        }
        const g = { ...gr.get(n.uuid), ...n }, o = v3(g.origin), r = v3(g.rotation);
        if (g.export === false) return null;
        const b = { name: String(g.name ?? "tulang"), parent: induk, pivot: [-o[0], o[1], o[2]], rotation: [-r[0], -r[1], r[2]], cubes: [] };
        bones.push(b);
        for (const a of n.children ?? []) { const c = jalan(a, b.name); if (c) b.cubes.push(c); }
        return null;
    };
    for (const n of m.outliner ?? []) { const c = jalan(n, undefined); if (c) lepas.push(c); }
    if (lepas.length) bones.push({ name: "isi", pivot: [0, 0, 0], cubes: lepas });
    if (mesh) catatan.push({ jenis: "awas", teks: `${mesh} bagian memakai mesh dan dilewati. Minecraft Bedrock hanya bisa kubus.` });
    if (!bones.some((b) => b.cubes.length)) throw new Galat("Modelnya kosong, tidak ada kubus di dalamnya");
    if (hitung.size > 1) catatan.push({ jenis: "awas", teks: `Model memakai ${hitung.size} texture, padahal satu barang hanya bisa satu. Yang paling banyak dipakai yang diambil.` });
    const pilih = [...hitung].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
    if (m.animations?.length) catatan.push({ jenis: "awas", teks: "Animasi di dalam .bbmodel tidak dibaca. Ekspor animasinya: Animation, Export Animations." });
    const t = m.textures?.[pilih];
    return {
        geo: rapiGeo(`geometry.${m.model_identifier || m.name || "model"}`, t?.uv_width || m.resolution?.width, t?.uv_height || m.resolution?.height, bones),
        tekstur: typeof t?.source === "string" && t.source.startsWith("data:image/png;base64,") ? Uint8Array.from(atob(t.source.split(",")[1]), (c) => c.charCodeAt(0)) : null,
        catatan,
    };
}

/** @returns daftar animasi {nama, isi} */
export function muatAnim(j) {
    if (j.animation_controllers) throw new Galat("Ini animation controller, bukan animasi", "Yang dibutuhkan file .animation.json. Perpindahan gerakannya sudah diatur di sini.");
    return Object.entries(j.animations ?? {}).filter(([, a]) => a && typeof a === "object").map(([nama, isi]) => ({ nama, isi }));
}

// ---------- ukuran dan letak ----------

const RAD = Math.PI / 180;
function putarTitik(p, pivot, r) {
    let [x, y, z] = [p[0] - pivot[0], p[1] - pivot[1], p[2] - pivot[2]];
    const [a, b, c] = [-r[0] * RAD, -r[1] * RAD, r[2] * RAD];
    x = -x; // ke ruang Blockbench
    [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
    [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
    [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
    return [-x + pivot[0], y + pivot[1], z + pivot[2]];
}
/** Kotak pembatas yang memperhitungkan semua rotasi. */
export function batas(bones, saring = () => true) {
    const peta = new Map(bones.map((b) => [b.name, b]));
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (const b of bones) {
        if (!saring(b)) continue;
        const titik = [];
        for (const c of b.cubes) for (let i = 0; i < 8; i++) {
            const inf = c.inflate ?? 0;
            const p = [0, 1, 2].map((k) => c.origin[k] + ((i >> k) & 1 ? c.size[k] + inf : -inf));
            titik.push(c.rotation ? putarTitik(p, c.pivot, c.rotation) : p);
        }
        for (const p of b.poly_mesh?.positions ?? []) titik.push(p);
        for (let p of titik) {
            for (let t = b; t; t = peta.get(t.parent)) if (t.rotation?.some(Boolean)) p = putarTitik(p, t.pivot, t.rotation);
            for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], p[k]); max[k] = Math.max(max[k], p[k]); }
        }
    }
    return min[0] === Infinity ? null : { min, max };
}

const dekat = (a, b, e = 0.3) => a.every((x, i) => Math.abs(x - b[i]) <= e);
/** Buang badan player yang ikut terekspor sebagai acuan. */
export function buangAcuan(bones, utuh = false) {
    if (utuh) return { bones, dibuang: 0 };
    const cocok = new Map();
    for (const b of bones) for (const c of b.cubes) {
        if ((c.inflate ?? 0) > 0.51 || c.rotation) continue;
        const k = KOTAK.find(([, o, s]) => dekat(c.size, s) && dekat(c.origin, o)
            || s[0] === 4 && dekat(c.size, [3, 12, 4]) && (dekat(c.origin, o) || dekat(c.origin, [o[0] + 1, o[1], o[2]]) || dekat(c.origin, [o[0], o[1] - 0.5, o[2]]) || dekat(c.origin, [o[0] + 1, o[1] - 0.5, o[2]])));
        if (k) cocok.set(c, k[0]);
    }
    const acuan = (n) => /^(ref|acuan|sematin)[_-]/i.test(n);
    const badan = new Set(cocok.values()).size >= 3;
    let dibuang = 0;
    const out = bones.map((b) => {
        const cubes = acuan(b.name) ? [] : b.cubes.filter((c) => !(badan && cocok.has(c)));
        dibuang += b.cubes.length - cubes.length;
        return { ...b, cubes };
    });
    return { bones: out, dibuang };
}

const KATA = [["wajah", /glass|kacamata|mask|topeng|wajah|face|mata|eye|kumis|janggut/], ["atas", /halo|orbit/], ["sayap", /wing|sayap/], ["ekor", /tail|ekor/], ["kaki", /boot|shoe|sepatu|sandal|kaki|foot/],
    ["leher", /scarf|syal|kalung|dasi|neck|leher/], ["bahu", /shoulder|bahu|pundak/], ["pinggang", /belt|sabuk|waist|pinggang/], ["pita", /pita|bow_?tie|ribbon/],
    ["lingkaran", /aura|ring|cincin|lingkar/], ["melayang", /pet|float|melayang|roh|spirit/], ["punggung", /bag|tas|ransel|back|punggung|sword|pedang|cape|jubah|gulung/], ["kepala", /hat|topi|helm|crown|mahkota|horn|tanduk|ear|telinga|cap|kepala|head|rambut|hair|beret/]];

/** Baca niat pembuatnya: memakai kerangka player atau model lepas, dan cocoknya di mana. */
export function telaah(geo, namaFile = "") {
    const { bones, dibuang } = buangAcuan(geo.bones, geo.utuh);
    const kotak = batas(bones);
    if (!kotak) throw new Galat("Isinya hanya badan player acuan, belum ada barangnya", "Tambahkan kubus barangmu, lalu ekspor ulang.");
    const isi = (n) => {
        const b = bones.find((x) => x.name === n);
        return b.cubes.length > 0 || Boolean(b.poly_mesh) || bones.some((x) => x.parent === n && !jangkarDari(x.name) && isi(x.name));
    };
    const jangkar = bones.filter((b) => { const j = jangkarDari(b.name); return j && dekat(b.pivot, BADAN[j].pivot, 1.01) && isi(b.name); }).map((b) => jangkarDari(b.name));
    const kerangka = jangkar.length > 0;
    const t = [0, 1, 2].map((i) => (kotak.min[i] + kotak.max[i]) / 2);
    const nama = `${namaFile} ${geo.id}`.toLowerCase();
    let tempat = KATA.find(([, r]) => r.test(nama))?.[0];
    if (kerangka) {
        const milik = (id) => id === "kaki" ? jangkar.some((j) => j.endsWith("Leg")) : jangkar.includes(TEMPAT.find((x) => x.id === id).tulang);
        if (!tempat || !milik(tempat)) tempat = jangkar.includes("head") ? (t[2] < -3.5 && t[1] < 32 ? "wajah" : t[1] > 36 ? "atas" : "kepala") : jangkar.some((j) => j.endsWith("Leg")) ? "kaki" : t[2] > 2 ? (t[1] < 14 ? "ekor" : "punggung") : jangkar.some((j) => j.endsWith("Arm")) ? "bahu" : t[1] > 21 ? "leher" : "pinggang";
    }
    tempat ??= t[1] > 27 ? "kepala" : t[1] > 8 && t[2] > 2 ? "punggung" : "kepala";
    return { kotak, kerangka, jangkar: [...new Set(jangkar)], tempat, dibuang, kubus: bones.reduce((n, b) => n + b.cubes.length, 0), tulang: bones.length };
}

const titikTempel = (kotak, t) => [0, 1, 2].map((i) => t.sisi[i] < 0 ? kotak.min[i] : t.sisi[i] > 0 ? kotak.max[i] : (kotak.min[i] + kotak.max[i]) / 2);

/** Geseran supaya model yang dibuat di titik nol pindah ke tempatnya. paksa: abaikan posisi asli. */
export function letakOtomatis(geo, tempatId, paksa = false) {
    const t = TEMPAT.find((x) => x.id === tempatId), k = batas(buangAcuan(geo.bones, geo.utuh).bones);
    const p = titikTempel(k, t), d = t.sasaran.map((x, i) => x - p[i]);
    if (tempatId === "kaki" && k.min[0] < -3 && k.max[0] > 3) d[0] = -(k.min[0] + k.max[0]) / 2;
    const longgar = { melayang: 20, lingkaran: 14 }[tempatId] ?? 9;
    // model yang seluruhnya terkubur di dalam badan atau kepala jelas belum diletakkan, walaupun dekat
    const muat = (x, z, y0, y1) => k.min[0] >= -x && k.max[0] <= x && k.min[2] >= -z && k.max[2] <= z && k.min[1] >= y0 && k.max[1] <= y1, terkubur = muat(4, 2, 0, 24) || muat(4, 4, 24, 32);
    if (!paksa && !terkubur && d.every((x) => Math.abs(x) <= longgar)) return [0, 0, 0];
    return d.map((x) => Math.round(x * 4) / 4);
}

// ---------- animasi ----------

const angkaKunci = (o) => Object.keys(o).filter((k) => k.trim() !== "" && Number.isFinite(Number(k)));
function ubahSaluran(v, f, info) {
    if (typeof v === "number") return f(v);
    if (typeof v === "string") return f(info.molang(v));
    if (Array.isArray(v)) return v.slice(0, 3).map((x) => ubahSaluran(x, f, info));
    if (!v || typeof v !== "object") return 0;
    if ("vector" in v) { if (v.easing && v.easing !== "linear") info.gecko = true; return ubahSaluran(v.vector, f, info); }
    const k = angkaKunci(v);
    if (k.length) {
        const out = {};
        for (const t of k.sort((a, b) => a - b)) { info.akhir = Math.max(info.akhir, Number(t)); out[Number(t) % 1 ? String(Number(t)) : `${Number(t)}.0`] = ubahSaluran(v[t], f, info); }
        return out;
    }
    const out = {};
    for (const s of ["pre", "post"]) if (s in v) out[s] = ubahSaluran(v[s], f, info);
    if (v.lerp_mode) out.lerp_mode = v.lerp_mode;
    return "post" in out || "pre" in out ? out : 0;
}
const kali = (s) => (v) => typeof v === "number" ? bulat(v * s) : s === 1 ? v : `(${v}) * ${bulat(s)}`;

const POLA = [["kena", /hurt|sakit|kena|damage/], ["pukul", /attack|serang|pukul|swing|hit|tebas|slash/], ["terbang", /glide|elytra|fly|terbang/], ["renang", /swim|renang/], ["tidur", /sleep|tidur/], ["naik", /ride|riding|naik/],
    ["udara", /jump|lompat|fall|jatuh/], ["jongkok", /sneak|crouch|jongkok/], ["lari", /run|sprint|lari/], ["jalan", /walk|jalan|move/], ["diam", /idle|diam|stand/]];

/**
 * Tebakan kapan tiap animasi diputar, dari namanya. Animasi yang main bersamaan dijumlahkan game,
 * jadi dua animasi pada tulang yang sama tidak pernah ditebak main berbarengan: yang kalah cocok ditandai "tidak".
 * @param {{nama:string,isi:any}[]} anim @returns {Record<string,string>}
 */
export function tebakKapan(anim) {
    const daftar = anim.map(({ nama, isi }, urut) => {
        const s = nama.toLowerCase().split(".").pop(), pola = POLA.find(([, r]) => r.test(s)), kata = pola && s.match(pola[1])[0];
        // nama yang persis paling diutamakan, lalu yang diawali katanya, lalu yang paling pendek
        return { nama, urut, s, k: pola?.[0], nilai: pola ? (s === kata ? 100 : s.startsWith(kata) ? 50 : 0) - s.length : 0, ulang: Boolean(isi?.loop), tulang: Object.keys(isi?.bones ?? {}).map((x) => x.toLowerCase()) };
    });
    if (daftar.length === 1) return { [daftar[0].nama]: !daftar[0].k || daftar[0].k === "diam" ? "selalu" : daftar[0].k };
    const hasil = {}, semua = new Set(), isi = (daftar, tujuan) => {
        const kena = new Set(semua.size && tujuan === "selalu" ? semua : []);
        let ada = false;
        for (const a of daftar) {
            const boleh = a.tulang.length > 0 && !a.tulang.some((x) => kena.has(x));
            hasil[a.nama] = boleh ? tujuan : "tidak";
            if (boleh) { ada = true; for (const x of a.tulang) { kena.add(x); semua.add(x); } }
        }
        return ada;
    };
    for (const [k] of POLA) isi(daftar.filter((a) => a.k === k).sort((a, b) => b.nilai - a.nilai || a.urut - b.urut), k);
    const asing = daftar.filter((a) => !a.k), ulang = asing.filter((a) => a.ulang);
    for (const a of asing) hasil[a.nama] = "tidak";
    if (!isi(ulang, "selalu") && !semua.size && asing.length) hasil[asing[0].nama] = "selalu";
    return Object.fromEntries(anim.map((a) => [a.nama, hasil[a.nama]]));
}

const batang = (n) => jadiId(n.replace(/\.(geo|geometry|animation|anim|animations|model)?\.?(json|png|jpe?g|webp|bbmodel)$/i, "").replace(/(_|-|\s)(tex|texture|geo|anim|animation)$/i, ""));
export const mirip = (a, b) => { const x = batang(a), y = batang(b); return x === y ? 3 : x && y && (x.startsWith(`${y}_`) || y.startsWith(`${x}_`)) ? 2 : 0; };
export { batang };
const BUKAN_TEXTURE = /(^|\/)(ikon|icons?|ui|gui|particles?|items?|blocks?)\//i;
/** Nilai kecocokan sebuah texture untuk sebuah model. 0 berarti jangan dipasangkan.
 * @param {string} berkas nama file model @param {{tw:number,th:number}} geo @param {{nama:string,jalur?:string,w:number,h:number}} t */
export function cocokTekstur(berkas, geo, t) {
    const m = mirip(berkas, t.nama); if (!m) return 0;
    const pas = !geo.tw || !geo.th || t.w * geo.th === t.h * geo.tw;
    if (m < 3 && !pas) return 0;
    return Math.max(0, m * 10 + (pas ? 3 : 0) + (t.w === geo.tw && t.h === geo.th ? 4 : 0) - (BUKAN_TEXTURE.test(t.jalur ?? "") ? 25 : 0));
}

// ---------- susun ----------

/**
 * Hasilkan geometry, animasi, dan controller siap pakai.
 * @param {ReturnType<typeof rapiGeo>} geo
 * @param {{nama:string,isi:any}[]} anim
 * @param {{id:string,tempat:string,mode?:"sesuai"|"satu",tulang?:string,geser?:number[],skala?:number,putar?:number[],bawaan?:string,kapan?:Record<string,string>,gerakkan?:string[]}} o gerakkan: tulang yang tetap disimpan untuk pratinjau
 */
export function susun(geo, anim, o) {
    const catatan = [], awas = (teks) => catatan.push({ jenis: "awas", teks }), info = (teks) => catatan.push({ jenis: "catatan", teks });
    const { id } = o, tempat = TEMPAT.find((t) => t.id === o.tempat) ?? TEMPAT[0];
    const skala = Number(o.skala) > 0 ? Number(o.skala) : 1, geser = v3(o.geser), sesuai = o.mode === "sesuai";
    const { bones: asal, dibuang } = buangAcuan(geo.bones, geo.utuh);
    if (dibuang) info(`${dibuang} kubus badan acuan dibuang, jadi player tidak dobel.`);
    if (asal.some((b) => b.jalaTexture)) awas("Bagian texture mesh dilewati karena tidak bisa dipakai di badan player.");
    const peta = new Map(asal.map((b) => [b.name, b])), kecil = new Map(asal.map((b) => [b.name.toLowerCase(), b]));
    const dipakai = anim.map((a) => ({ ...a, kapan: KAPAN.find((k) => k.id === (o.kapan?.[a.nama] ?? "selalu")) ?? KAPAN[0] })).filter((a) => a.kapan.lapis);
    const digerakkan = new Set([...o.gerakkan ?? [], ...dipakai.flatMap((a) => Object.keys(a.isi.bones ?? {}).map((n) => n.toLowerCase()))]);

    // tulang acuan player dilepas dari induknya; selebihnya mempertahankan susunan asli
    const jangkar = (b) => sesuai ? jangkarDari(b.name) : undefined;
    const isi = (b) => b.cubes.length > 0 || Boolean(b.poly_mesh);
    const anak = (b) => asal.filter((x) => x.parent === b.name && !jangkar(x));
    const hidup = new Map();
    const berisi = (b) => { if (!hidup.has(b)) { hidup.set(b, isi(b)); hidup.set(b, isi(b) || anak(b).some(berisi)); } return hidup.get(b); };
    const simpan = new Set(asal.filter((b) => berisi(b) && (isi(b) || digerakkan.has(b.name.toLowerCase()) || b.rotation.some(Boolean))));
    if (sesuai) {
        for (const b of asal) if (jangkar(b) && digerakkan.has(b.name.toLowerCase()) && asal.some((x) => jangkar(x) && x.parent === b.name && berisi(x)))
            info(`Gerakan "${b.name}" hanya menggerakkan barangnya, tidak ikut ke bagian badan lain.`);
    }
    const induk = (b) => { for (let p = b; ;) { if (jangkar(p)) return null; p = peta.get(p.parent); if (!p) return null; if (simpan.has(p)) return p; } };
    const pangkal = (b) => { for (let p = b; p; p = peta.get(p.parent)) if (jangkar(p)) return jangkar(p); return undefined; };

    const nama = new Map(), terpakai = new Set([id]);
    const namai = (s) => { const d = `${id}_${jadiId(s) || "bagian"}`; let n = d, i = 2; while (terpakai.has(n)) n = `${d}_${i++}`; terpakai.add(n); return n; };
    const bungkus = new Map(), hasil = [];
    const tujuan = o.tulang && BADAN[o.tulang] ? o.tulang : tempat.tulang;

    const kotakAsal = batas(asal);
    if (!kotakAsal) throw new Galat("Belum ada barang di model ini", "Tambahkan kubus barangmu, lalu ekspor ulang.");
    const c = titikTempel(kotakAsal, tempat);
    const pindah = (p) => p.map((x, i) => bulat((x - c[i]) * skala + c[i] + geser[i]));

    // sepasang sepatu dalam satu tulang: dibelah supaya tiap kaki membawa miliknya
    let daftar = asal.filter((b) => simpan.has(b));
    const puncak = (b) => !induk(b);
    const duaKaki = tempat.id === "kaki" && !o.tulang;
    const tengahX = (cs) => { const k = batas([{ name: "x", pivot: [0, 0, 0], rotation: [0, 0, 0], cubes: cs }]); return k ? (k.min[0] + k.max[0]) / 2 + geser[0] : 0; };
    if (duaKaki && kotakAsal.min[0] + geser[0] < -3 && kotakAsal.max[0] + geser[0] > 3) daftar = daftar.flatMap((b) => {
        if (pangkal(b) || !puncak(b) || daftar.some((x) => induk(x) === b) || b.poly_mesh) return [b];
        const kiri = b.cubes.filter((k) => tengahX([k]) > 0.01), kanan = b.cubes.filter((k) => !kiri.includes(k));
        return kiri.length && kanan.length ? [{ ...b, cubes: kiri, sisiKaki: "leftLeg" }, { ...b, name: `${b.name}_kanan`, kembar: b.name, cubes: kanan, sisiKaki: "rightLeg" }] : [b];
    });
    const kakiDari = (b) => {
        if (b.sisiKaki) return b.sisiKaki;
        const ikut = daftar.filter((x) => { for (let p = x; p; p = induk(p)) if (p === b) return true; return false; });
        return tengahX(ikut.flatMap((x) => x.cubes)) >= 0 ? "leftLeg" : "rightLeg";
    };
    for (const b of daftar) nama.set(b.name.toLowerCase(), [...(nama.get(b.name.toLowerCase()) ?? []), namai(b.name)]);
    for (const b of daftar) if (b.kembar) nama.get(b.kembar.toLowerCase()).push(nama.get(b.name.toLowerCase())[0]);

    for (const b of daftar) {
        const p = b.sisiKaki ? null : induk(b);
        let atas;
        if (p) atas = nama.get(p.name.toLowerCase())[0];
        else {
            const t = pangkal(b) ?? (duaKaki ? kakiDari(b) : tujuan);
            if (!bungkus.has(t)) bungkus.set(t, { name: bungkus.size ? namai(`di_${t}`) : id, parent: t, isi: [] });
            bungkus.get(t).isi.push(b);
            atas = bungkus.get(t).name;
        }
        const t = { name: nama.get(b.name.toLowerCase())[0], parent: atas, pivot: pindah(b.pivot) };
        if (b.rotation.some(Boolean)) t.rotation = b.rotation.map(bulat);
        if (b.cubes.length) t.cubes = b.cubes.map((k) => ({
            origin: pindah(k.origin), size: k.size.map((x) => bulat(x * skala)), ...(k.inflate ? { inflate: bulat(k.inflate * skala) } : {}),
            ...(k.rotation ? { pivot: pindah(k.pivot), rotation: k.rotation.map(bulat) } : {}),
            uv: Object.fromEntries(Object.entries(k.uv).map(([s, f]) => [s, { ...f, uv: f.uv.map(bulat), uv_size: f.uv_size.map(bulat) }])),
        }));
        if (b.poly_mesh) t.poly_mesh = { ...b.poly_mesh, positions: b.poly_mesh.positions.map(pindah) };
        hasil.push(t);
    }

    const perlu = new Set(["root", "waist", "body", "head"]);
    for (const t of bungkus.keys()) perlu.add(t);
    const dasar = Object.entries(BADAN).filter(([n]) => perlu.has(n)).map(([name, b]) => ({ name, ...b }));
    const putar = v3(o.putar);
    const pembungkus = [...bungkus].map(([t, w]) => {
        const milik = new Set();
        const kumpul = (n) => { milik.add(n); for (const h of hasil) if (h.parent === n) kumpul(h.name); };
        kumpul(w.name);
        const k = batas(hasil.map((h) => ({ rotation: [0, 0, 0], ...h, cubes: h.cubes ?? [] })), (h) => milik.has(h.name));
        const p = k ? titikTempel(k, tempat) : BADAN[t].pivot;
        return { name: w.name, parent: t, pivot: p.map(bulat), ...(putar.some(Boolean) ? { rotation: putar.map(bulat) } : {}) };
    });
    const bones = [...dasar, ...pembungkus, ...hasil];

    // ----- animasi -----
    const animasi = {}, tetap = [], keadaan = new Map();
    const letak = {};
    for (const w of pembungkus) if (!w.parent.endsWith("Leg")) letak[w.name] = { position: [0, TINGGI, 0] };
    const awal = `animation.${NS}.${id}.`;
    if (Object.keys(letak).length) { animasi[`${awal}letak`] = { loop: true, bones: letak }; tetap.push("letak"); }
    const bw = BAWAAN.find((x) => x.id === o.bawaan && x.id);
    if (bw) {
        animasi[`${awal}bawaan`] = { loop: true, bones: Object.fromEntries(pembungkus.map((w) => [w.name, { ...(bw.rotation ? { rotation: bw.rotation } : {}), ...(bw.position ? { position: bw.position } : {}) }])) };
        tetap.push("bawaan");
    }
    const badanIkut = new Set(), semuaVariabel = new Map();
    const slug = new Set(["letak", "bawaan", "kontrol_gerak", "kontrol_reaksi"]);
    for (const a of dipakai) {
        const hilang = [], tulang = {}, variabel = new Set();
        const ket = {
            akhir: 0, gecko: false,
            molang: (s) => {
                for (const m of s.matchAll(/\b(?:v|variable)\.([a-z_]\w*)/gi)) variabel.add(m[1].toLowerCase());
                return s.replace(/(bone_\w+\s*\(\s*)'([^']+)'/g, (u, d, n) => nama.has(n.toLowerCase()) ? `${d}'${nama.get(n.toLowerCase())[0]}'` : u);
            },
        };
        for (const [n, s] of Object.entries(a.isi.bones ?? {})) {
            const baru = nama.get(n.toLowerCase());
            if (!baru) { if (!kecil.has(n.toLowerCase())) hilang.push(n); else if (jangkarDari(n)) badanIkut.add(NAMA_TULANG[jangkarDari(n)].toLowerCase()); continue; }
            const h = {};
            for (const k of ["rotation", "position", "scale"]) if (s?.[k] !== undefined) h[k] = ubahSaluran(s[k], kali(k === "position" ? skala : 1), ket);
            if (Object.keys(h).length) for (const b of baru) tulang[b] = h;
        }
        const pendek = a.nama.replace(/^animation\./, "");
        if (hilang.length) awas(`Animasi "${pendek}" menggerakkan tulang yang tidak ada di model: ${hilang.slice(0, 4).join(", ")}${hilang.length > 4 ? ` dan ${hilang.length - 4} lagi` : ""}.`);
        if (!Object.keys(tulang).length) { awas(`Animasi "${pendek}" tidak menggerakkan bagian mana pun dari model ini, jadi dilewati.`); continue; }
        if (ket.gecko) awas(`Animasi "${pendek}" memakai easing GeckoLib (Java). Gerakannya jadi lurus. Pakai format Bedrock Entity di Blockbench.`);
        if (a.isi.particle_effects || a.isi.sound_effects || a.isi.timeline) awas(`Partikel, suara, dan perintah di animasi "${pendek}" dilewati.`);
        let s = jadiId(a.nama.split(".").pop()) || "gerak", i = 2;
        for (const d = s; slug.has(s);) s = `${d}_${i++}`;
        slug.add(s);
        const { isi: x } = a, h = {};
        const panjang = Number(x.animation_length) > 0 ? Number(x.animation_length) : ket.akhir;
        const sekali = a.kapan.lapis === "reaksi";
        h.loop = sekali ? false : x.loop === "hold_on_last_frame" ? "hold_on_last_frame" : true;
        if (sekali || panjang) h.animation_length = bulat(panjang || 0.5);
        for (const k of ["anim_time_update", "blend_weight", "start_delay", "loop_delay"]) if (x[k] !== undefined && !(sekali && k !== "blend_weight")) h[k] = typeof x[k] === "string" ? ket.molang(x[k]) : x[k];
        h.bones = tulang;
        animasi[awal + s] = h;
        for (const vv of variabel) semuaVariabel.set(vv, pendek);
        if (a.kapan.lapis === "tetap") tetap.push(s); else keadaan.set(a.kapan.id, [...(keadaan.get(a.kapan.id) ?? []), s]);
    }

    if (badanIkut.size) info(`Gerakan ${[...badanIkut].join(", ")} player dilewati, yang bergerak hanya barangnya.`);

    const kontrol = {};
    const gerak = KAPAN.filter((k) => k.lapis === "gerak" && (keadaan.has(k.id) || k.id === "diam"));
    if (gerak.length > 1 || keadaan.has("diam")) {
        const st = {};
        for (const [i, k] of gerak.entries()) {
            const pindahKe = gerak.slice(0, i).map((x) => ({ [x.id]: x.syarat }));
            if (k.syarat) for (const x of gerak.slice(i + 1)) pindahKe.push({ [x.id]: x.syarat ? `!(${k.syarat}) && (${x.syarat})` : `!(${k.syarat})` });
            st[k.id] = { ...(keadaan.has(k.id) ? { animations: keadaan.get(k.id).map((s) => `${id}_${s}`) } : {}), ...(pindahKe.length ? { transitions: pindahKe } : {}), blend_transition: 0.2, blend_via_shortest_path: true };
        }
        kontrol[`controller.animation.${NS}.${id}.gerak`] = { initial_state: "diam", states: st };
    }
    const reaksi = KAPAN.filter((k) => k.lapis === "reaksi" && keadaan.has(k.id));
    if (reaksi.length) {
        const st = { siap: { transitions: reaksi.map((k) => ({ [k.id]: k.syarat })), blend_transition: 0.1 } };
        for (const k of reaksi) st[k.id] = { animations: keadaan.get(k.id).map((s) => `${id}_${s}`), transitions: [{ siap: k.id === "kena" ? `query.all_animations_finished && !${k.syarat}` : "query.all_animations_finished" }], blend_transition: 0.1 };
        kontrol[`controller.animation.${NS}.${id}.reaksi`] = { initial_state: "siap", states: st };
    }

    // titik partikel: di tulang barangnya, di badan player, atau di kaki kalau tulangnya tidak ada
    const lokator = {};
    for (const b of geo.bones) for (const [n, p] of Object.entries(b.lokator ?? {})) {
        let x = b, t; while (x && !t) { t = nama.get(x.name.toLowerCase())?.[0]; const j = jangkarDari(x.name) ?? (BADAN[x.name] && x.name); if (!t && j) { lokator[n.toLowerCase()] = { badan: j, titik: p, putar: b.lokatorPutar?.[n] }; break; } if (!t) x = geo.bones.find((y) => y.name === x.parent); }
        if (t) lokator[n.toLowerCase()] = { tulang: t, titik: pindah(p), putar: b.lokatorPutar?.[n] };
    }

    const k = batas(bones.map((b) => ({ rotation: [0, 0, 0], ...b, cubes: b.cubes ?? [] })));
    const lebar = Math.max(4, Math.ceil((2 * Math.max(...[0, 2].flatMap((i) => [Math.abs(k.min[i]), Math.abs(k.max[i])]))) / 16) + 2);
    const bawah = Math.min(0, k.min[1] / 16 - 0.5), tinggi = Math.max(2.5, k.max[1] / 16 + 0.5) - bawah;
    if (Math.max(...[0, 1, 2].map((i) => k.max[i] - k.min[i])) > 96) awas("Barangnya lebih dari 6 blok. Pertimbangkan mengecilkan ukurannya.");
    const putarUv = bones.some((b) => b.cubes?.some((q) => Object.values(q.uv).some((f) => f.uv_rotation)));
    return {
        geo: {
            format_version: putarUv ? "1.21.0" : "1.12.0", "minecraft:geometry": [{
                description: { identifier: `geometry.${NS}.${id}`, texture_width: geo.tw || 64, texture_height: geo.th || 64, visible_bounds_width: lebar, visible_bounds_height: bulat(tinggi), visible_bounds_offset: [0, bulat(bawah + tinggi / 2), 0] },
                bones,
            }],
        },
        animasi: { format_version: "1.8.0", animations: animasi },
        kontrol: Object.keys(kontrol).length ? { format_version: "1.10.0", animation_controllers: kontrol } : null,
        tetap, keadaan: Object.fromEntries(keadaan), reaksiKena: keadaan.has("kena"),
        variabel: [...semuaVariabel], catatan, kotak: k, letakBarang: { pusat: c, geser, skala }, asal: Object.fromEntries(nama), lokator,
    };
}

/** Muka-muka poly_mesh: tiap sudut berupa [letak, arah, uv], uv sudah 0 sampai 1 dari kiri atas. */
export function mukaMesh(m, tw, th) {
    const P = m.positions ?? [], N = m.normals ?? [], U = m.uvs ?? [], n = m.polys === "tri_list" ? 3 : 4;
    const muka = Array.isArray(m.polys) ? m.polys : Array.from({ length: Math.floor(P.length / n) }, (_, i) => Array.from({ length: n }, (_, j) => [i * n + j, i * n + j, i * n + j]));
    // uv mesh dihitung dari bawah, tidak seperti uv kubus
    const sudut = ([a, b, c]) => { const u = U[c] ?? [0, 0], x = m.normalized_uvs ? 1 : 1 / tw, y = m.normalized_uvs ? 1 : 1 / th; return P[a] && [P[a], N[b] ?? [0, 1, 0], [u[0] * x, 1 - u[1] * y]]; };
    return muka.map((f) => { const s = f.map(sudut).filter(Boolean); return s.length > 3 && s[3].every((x, i) => String(x) === String(s[2][i])) ? s.slice(0, 3) : s; }).filter((f) => f.length > 2);
}

/** Sisi yang mengambil gambar di luar texture. */
export function uvKeluar(geo) {
    let n = 0;
    for (const b of geo.bones) for (const c of b.cubes) for (const f of Object.values(c.uv)) {
        const x = [f.uv[0], f.uv[0] + f.uv_size[0]], y = [f.uv[1], f.uv[1] + f.uv_size[1]];
        if (Math.min(...x) < -0.01 || Math.min(...y) < -0.01 || Math.max(...x) > geo.tw + 0.01 || Math.max(...y) > geo.th + 0.01) n++;
    }
    return n;
}
