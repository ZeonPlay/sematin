// Model yang masuk tanpa attachable: dibuatkan pemasangannya di sini, supaya bisa langsung dilihat dipegang atau dipakai.
import { bulat, jadiId } from "./json.js?v=4e499840";
import { batas, buangAcuan, jangkarDari, letakOtomatis, susun } from "./model.js?v=4e499840";
import { BADAN, KAPAN, TEMPAT } from "./tetapan.js?v=4e499840";

const RUANG = "pratinjau";
export const TEMPAT_PAKAI = [{ id: "tangan", nama: "Tangan" }, ...TEMPAT];
const REAKSI = new Set(["pukul", "kena"]), GERAK = KAPAN.filter((k) => k.lapis === "gerak");
const reaksi = (k) => REAKSI.has(k);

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
/** Animasi pegang bawaan modelnya: satu untuk pandangan orang lain, satu untuk pandangan sendiri. */
export function poseSendiri(geo, anim) {
    if (!geo.bones.some((b) => b.ikat)) return null; const cari = (r) => anim.find((x) => r.test(x.nama))?.nama, luar = cari(/third_?person/i), mata = cari(/first_?person/i); return luar ? { luar, mata: mata ?? luar } : null;
}
/** Model yang sudah mengikat dirinya ke tangan dan punya pose sendiri dibiarkan apa adanya. */
function apaAdanya(geo) {
    const lokator = {}; for (const b of geo.bones) for (const [n, p] of Object.entries(b.lokator ?? {})) lokator[n.toLowerCase()] = { tulang: b.name, titik: p, putar: b.lokatorPutar?.[n] };
    return { bones: geo.bones.map((b) => ({ name: b.name, ...(b.parent ? { parent: b.parent } : {}), pivot: b.pivot, ...(b.ikat ? { binding: b.ikat } : {}), ...(b.rotation.some(Boolean) ? { rotation: b.rotation } : {}), ...(b.cubes.length ? { cubes: b.cubes } : {}), ...(b.poly_mesh ? { poly_mesh: b.poly_mesh } : {}) })), asal: Object.fromEntries(geo.bones.map((b) => [b.name.toLowerCase(), [b.name]])), lokator, bungkus: [], tw: geo.tw || 64, th: geo.th || 64, catatan: [] };
}
function diBadan(geo, id, tempat, kerangka) {
    const anak = TEMPAT.find((t) => t.id === tempat), sesuai = kerangka && geo.bones.some((b) => { const j = jangkarDari(b.name); return j && (j === anak.tulang || tempat === "kaki" && j.endsWith("Leg")); });
    const semua = Object.fromEntries(geo.bones.map((b) => [b.name, 1])), h = susun(geo, [], { id, tempat, mode: sesuai ? "sesuai" : "satu", geser: sesuai ? [0, 0, 0] : letakOtomatis(geo, tempat), skala: 1, putar: [0, 0, 0], gerakkan: Object.keys(semua).map((n) => n.toLowerCase()) }), g = h.geo["minecraft:geometry"][0];
    return { bones: g.bones, asal: h.asal, lokator: h.lokator, bungkus: g.bones.filter((b) => BADAN[b.parent] && !BADAN[b.name]).map((b) => b.name), tw: g.description.texture_width, th: g.description.texture_height, catatan: h.catatan };
}
/** Letak awal di tangan: gagang tergenggam, ujungnya menghadap ke depan. Angka orang pertama dari pandangan mata. */
const LUAR = { p: [0, 0, 0], r: [80, 0, 0], s: 1 }, MATA = { p: [1, -8, 0], r: [25, 20, 12], s: 0.8 }, DIAM = { p: [0, 0, 0], r: [0, 0, 0], s: 1 };

/** Saluran animasi untuk letak. Samping dan naik turun searah angka; maju mundur dibalik, karena depan player adalah z minus. */
const saluranLetak = ({ p, r, s }) => ({ position: [p[0], p[1], -p[2]], rotation: [...r], scale: [s, s, s] });

// Di pandangan sendiri tangan player terputar oleh animasi bawaan game, jadi sumbu tangan tidak searah layar.
// Letaknya dihitung menurut layar (kanan, atas, menjauh), lalu dibalik ke sumbu tangan di sini.
const RAD = Math.PI / 180, kali3 = (a, b) => a.map((r) => [0, 1, 2].map((j) => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
function matriks([x, y, z]) {
    const [a, b, c] = [-x * RAD, -y * RAD, z * RAD], [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
    return kali3(kali3([[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]], [[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]]), [[1, 0, 0], [0, ca, -sa], [0, sa, ca]]);
}
const sudut = (m) => { const s = -m[2][0]; return Math.abs(s) > 0.99999 ? [-Math.atan2(-m[1][2], m[1][1]), -Math.sign(s) * Math.PI / 2, 0].map((x) => bulat(x / RAD)) : [-Math.atan2(m[2][1], m[2][2]), -Math.asin(s), Math.atan2(m[1][0], m[0][0])].map((x) => bulat(x / RAD)); };
// mata player memandang ke z plus, jadi kanan layar adalah x minus
const TANGAN = kali3([[-1, 0, 0], [0, 1, 0], [0, 0, -1]], matriks([95, -45, 115])), BALIK = [0, 1, 2].map((i) => TANGAN.map((r) => r[i]));
/** Saluran animasi untuk letak dari mata player. */
const saluranMata = ({ p, r, s }) => { const [x, y, z] = BALIK.map((b) => b[0] * p[0] + b[1] * p[1] - b[2] * p[2]); return { position: [-x, y, z].map(bulat), rotation: sudut(kali3(BALIK, matriks(r))), scale: [s, s, s] }; };

// ---------- animasi ----------
const angka = (o) => Object.keys(o).filter((k) => k.trim() !== "" && Number.isFinite(Number(k)));
const detik = (t) => { const x = bulat(t); return Number.isInteger(x) ? `${x}.0` : String(x); };
const ujung = (a) => Number(a.animation_length) || Math.max(0, ...Object.values(a.bones ?? {}).flatMap((b) => Object.values(b ?? {}).flatMap((c) => c && typeof c === "object" && !Array.isArray(c) ? angka(c).map(Number) : [])));

/** Partikel atau suara yang disebut animasi, dicari dengan nama lengkapnya atau ujungnya. */
const temukan = (n, daftar) => { const k = String(n).toLowerCase(), x = daftar.map((d) => [d, d.toLowerCase()]); return (x.find(([, d]) => d === k) ?? x.find(([, d]) => d.split(/[:.]/).pop() === k.split(/[:.]/).pop()))?.[0]; };

/**
 * @param {{geo:any, anim:{nama:string,isi:any}[], atur:{tempat:string, bahan:string, kapan:Record<string,string>}, kerangka:boolean, partikel:string[], suara:string[]}} o partikel, suara: nama yang tersedia dari file pemakai
 */
export function pakaikan({ geo, anim, atur, kerangka = false, partikel = [], suara = [] }) {
    const id = "barang", tangan = atur.tempat === "tangan", pose = tangan ? poseSendiri(geo, anim) : null, dasar = pose ? apaAdanya(geo) : tangan ? diTangan(geo, id) : diBadan(geo, id, atur.tempat, kerangka), catatan = dasar.catatan.map((c) => c.teks);
    const animasi = {}, pendek = {}, awal = `animation.${RUANG}.${id}.`, tambah = (n, isi) => { let s = n, i = 2; while (pendek[s]) s = `${n}_${i++}`; pendek[s] = awal + s; animasi[awal + s] = isi; return s; };
    const letak = (x, f) => ({ loop: true, bones: Object.fromEntries(dasar.bungkus.map((b) => [b, f(x)])) }), isiLuar = letak(tangan ? LUAR : DIAM, saluranLetak), isiMata = letak(MATA, saluranMata);
    const punya = (n) => anim.find((x) => x.nama === n).isi, main = pose ? [{ [tambah("letak", punya(pose.luar))]: "!c.is_first_person" }, { [tambah("letak_mata", punya(pose.mata))]: "c.is_first_person" }] : tangan ? [{ [tambah("letak", isiLuar)]: "!c.is_first_person" }, { [tambah("letak_mata", isiMata)]: "c.is_first_person" }] : [tambah("letak", isiLuar)];
    const keadaan = new Map(), namaEfek = {}, bunyi = {}, dorong = (m, k, x) => m.set(k, [...(m.get(k) ?? []), x]);

    const lokator = structuredClone(dasar.lokator);
    for (const { nama, isi } of anim) {
        if (pose && (nama === pose.luar || nama === pose.mata)) continue;
        const kapan = atur.kapan[nama]; if (!kapan || kapan === "tidak") continue; const sebut = nama.replace(/^animation\./, "");
        const tulang = {}, hilang = [];
        for (const [n, s] of Object.entries(isi.bones ?? {})) {
            const baru = dasar.asal[n.toLowerCase()] ?? Object.entries(dasar.asal).find(([k]) => k.toLowerCase() === n.toLowerCase())?.[1]; if (!baru) { hilang.push(n); continue; } const h = {};
            for (const c of ["rotation", "position", "scale"]) if (s?.[c] !== undefined) h[c] = s[c]; if (Object.keys(h).length) for (const b of baru) tulang[b] = h;
        }
        if (hilang.length) { const badan = hilang.filter((n) => jangkarDari(n) || BADAN[n]), lain = hilang.filter((n) => !badan.includes(n)); if (badan.length) catatan.push(`"${sebut}" menggerakkan badan player (${badan.slice(0, 3).join(", ")}). Item hanya bisa menggerakkan dirinya sendiri, jadi bagian itu dilewati.`); if (lain.length) catatan.push(`"${sebut}" menggerakkan tulang yang tidak ada di model: ${lain.slice(0, 3).join(", ")}${lain.length > 3 ? `, dan ${lain.length - 3} lagi` : ""}.`); }
        const lama = ujung(isi), sekali = reaksi(kapan), h = { loop: sekali ? false : isi.loop === "hold_on_last_frame" ? "hold_on_last_frame" : true, ...(sekali || lama ? { animation_length: bulat(lama || 0.5) } : {}), bones: tulang };
        for (const k of ["anim_time_update", "blend_weight"]) if (isi[k] !== undefined) h[k] = isi[k]; if (!sekali) for (const k of ["start_delay", "loop_delay"]) if (isi[k] !== undefined) h[k] = isi[k];
        const pe = {}; for (const [t, x] of Object.entries(isi.particle_effects ?? {})) for (const e of [x].flat()) { const p = temukan(e?.effect, partikel); if (!p) { catatan.push(`Partikel "${e?.effect}" di animasi "${sebut}" belum ada filenya.`); continue; } const s = jadiId(p); namaEfek[s] = p; (pe[detik(Number(t))] ??= []).push({ ...e, effect: s }); }
        if (Object.keys(pe).length) h.particle_effects = pe;
        for (const [t, x] of Object.entries(isi.sound_effects ?? {})) for (const e of [x].flat()) { const b = temukan(e?.effect, suara) ?? (String(e?.effect ?? "").includes(".") ? e.effect : null); if (b) { const s = jadiId(b); bunyi[s] = b; ((h.sound_effects ??= {})[detik(Number(t))] ??= []).push({ effect: s }); } else catatan.push(`Suara "${e?.effect}" di animasi "${sebut}" belum ada filenya.`); }
        if (!Object.keys(tulang).length && !h.particle_effects && !h.sound_effects) continue; const s = tambah(jadiId(nama.split(".").pop()) || "gerak", h); if (kapan === "selalu") main.push(s); else dorong(keadaan, kapan, s);
    }

    // partikel tanpa locator di game muncul di kaki player. Di sini ditaruh di ujung barang, dan itu disebutkan
    const yatim = Object.values(animasi).flatMap((a) => Object.values(a.particle_effects ?? {}).flat()).filter((e) => !lokator[String(e.locator ?? "").toLowerCase()]);
    if (yatim.length) {
        const b = dasar.bones.filter((x) => x.cubes?.length || x.poly_mesh).map((x) => { const k = batas([{ ...rapiR(x), parent: undefined, rotation: [0, 0, 0] }]), t = [0, 1, 2].map((i) => (k.max[i] + k.min[i]) / 2); return { n: x.name, t, v: tangan ? Math.hypot(t[0], t[1] - 24, t[2]) : [0, 1, 2].reduce((m, i) => m * (k.max[i] - k.min[i]), 1) }; }).sort((x, y) => y.v - x.v)[0];
        if (b) { lokator.pratinjau_ujung = { tulang: b.n, titik: b.t }; for (const e of yatim) { e.locator = "pratinjau_ujung"; catatan.push(`Partikel ${e.effect} belum punya locator. Di sini ditaruh di barangnya, di game muncul di kaki player`); } }
    }
    for (const [n, l] of Object.entries(lokator)) { const b = dasar.bones.find((x) => x.name === (l.badan ?? l.tulang)); if (b) (b.locators ??= {})[n] = l.putar?.some(Boolean) ? { offset: l.titik.map(bulat), rotation: l.putar } : l.titik.map(bulat); }

    // ----- controller -----
    const kontrol = {}, kNama = {}, pasang = (n, isi) => { const x = `controller.animation.${RUANG}.${id}.${n}`; kontrol[x] = isi; kNama[`k_${n}`] = x; main.push(`k_${n}`); };
    const pakai = GERAK.filter((k) => keadaan.has(k.id) || k.id === "diam");
    if (pakai.length > 1 || keadaan.has("diam")) {
        const st = {};
        for (const [i, k] of pakai.entries()) {
            const pindah = pakai.slice(0, i).map((x) => ({ [x.id]: x.syarat })); if (k.syarat) for (const x of pakai.slice(i + 1)) pindah.push({ [x.id]: x.syarat ? `!(${k.syarat}) && (${x.syarat})` : `!(${k.syarat})` });
            st[k.id] = { ...(keadaan.has(k.id) ? { animations: keadaan.get(k.id) } : {}), ...(pindah.length ? { transitions: pindah } : {}), blend_transition: 0.2, blend_via_shortest_path: true };
        }
        pasang("gerak", { initial_state: "diam", states: st });
    }
    const reaksiAda = [...REAKSI].filter((k) => keadaan.has(k));
    for (const k of reaksiAda) {
        // beberapa animasi main bergantian. Paling sedikit dua keadaan, supaya pukulan cepat memulai lagi dari awal
        const gerak = keadaan.get(k), m = Math.max(2, gerak.length), ke = `v.${k}_ke`, sudah = `v.${k}_sudah`, tuju = (kecuali) => Array.from({ length: m }, (_, i) => i).filter((i) => i !== kecuali).map((i) => ({ [`${k}_${i + 1}`]: `${ke} != ${sudah} && math.mod(${ke}, ${m}) == ${(i + 1) % m}` })), st = { siap: { transitions: tuju(-1), blend_transition: 0.1 } };
        for (let i = 0; i < m; i++) st[`${k}_${i + 1}`] = { animations: [gerak[i % gerak.length]], on_entry: [`${sudah} = ${ke};`], transitions: [...tuju(i), { siap: "query.all_animations_finished" }], blend_transition: 0.1, blend_via_shortest_path: true };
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
    const d = { identifier: `${RUANG}:${id}`, materials: { default: bahan }, textures: { default: gambar }, geometry: { default: idGeo }, particle_effects: namaEfek, sound_effects: bunyi, animations: { ...pendek, ...kNama }, scripts: { ...skrip, animate: main }, render_controllers: [tangan ? kr : { [kr]: "c.item_slot != 'main_hand' && c.item_slot != 'off_hand'" }] };
    return { d: { ...d, jenis: "pegang", slotPakai: tangan ? undefined : "badan" }, tangan, rc: { [kr]: { geometry: "Geometry.default", materials: [{ "*": "Material.default" }], textures: ["Texture.default"] } }, kontrol, animasi, catatan: [...new Set(catatan)], keadaan: Object.fromEntries([...new Set([...keadaan.keys()])].map((x) => [x, 1])),
        geo: { format_version: "1.21.0", "minecraft:geometry": [{ description: { identifier: idGeo, texture_width: dasar.tw, texture_height: dasar.th }, bones: dasar.bones }] } };
}
