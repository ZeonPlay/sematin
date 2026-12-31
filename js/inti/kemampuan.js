// Mencari bagian zip pesanan yang tampilannya di sini tidak sama dengan di game, supaya tidak ada yang hilang diam-diam.
import { telitiMolang } from "./molang.js?v=15f737a7";

const RUMUS = /\b(q|query|v|variable|c|context|t|temp|math)\./i, HITUNG = 3;
const sebut = (x) => { const y = [...new Set(x)]; return y.slice(0, HITUNG).join(", ") + (y.length > HITUNG ? `, dan ${y.length - HITUNG} lagi` : ""); };
function* teks(x) { if (typeof x === "string") { if (RUMUS.test(x)) yield x; } else if (x && typeof x === "object") for (const y of Object.values(x)) yield* teks(y); }
const ekor = (s) => String(s).split(/[/:]/).pop();

/** Efek yang dipanggil sebuah partikel lewat peristiwanya. */
function* anakEfek(x) { if (!x || typeof x !== "object") return; if (x.particle_effect?.effect) yield x.particle_effect; for (const y of Object.values(x)) yield* anakEfek(y); }
function* bunyiEfek(x) { if (!x || typeof x !== "object") return; if (x.sound_effect?.event_name) yield x.sound_effect.event_name; for (const y of Object.values(x)) yield* bunyiEfek(y); }

/** Semua suara yang dipicu animasi, controller, partikel, dan langkah efek. @returns {string[]} */
export function suaraDipakai({ deskripsi = [], kontrol = {}, partikel = {} }, anim, interaksi) {
    const nama = new Map(deskripsi.flatMap((d) => Object.entries(d.sound_effects ?? {}).map(([k, x]) => [k.toLowerCase(), x]))), pakai = [], tambah = (e) => { for (const x of [e].flat()) if (x?.effect) pakai.push(nama.get(String(x.effect).toLowerCase()) ?? x.effect); };
    for (const [, a] of anim) for (const e of Object.values(a?.sound_effects ?? {})) tambah(e);
    for (const c of Object.values(kontrol)) for (const s of Object.values(c?.states ?? {})) tambah(s?.sound_effects);
    for (const x of interaksi) for (const s of x.langkah) if (s.suara) pakai.push(s.suara);
    for (const p of Object.values(partikel)) pakai.push(...bunyiEfek(p.events));
    return [...new Set(pakai)];
}

/**
 * @param {{paket:any, anim:[string,any][], geo:any[], ada:(jalur:string)=>boolean, interaksi:any[], skrip:boolean, bertulis:boolean, lewat:any[], periksaSuara:(id:string)=>string}} o
 * @returns {string[]} kalimat siap tampil, yang paling penting dulu
 */
export function periksaKemampuan({ paket, anim, geo, ada, interaksi, skrip, bertulis, lewat, periksaSuara }) {
    const h = [], { deskripsi = [], rc = {}, kontrol = {}, partikel = {}, item = [] } = paket, luar = deskripsi.filter((d) => d.jenis !== "player");
    if (skrip && !bertulis) h.push("Ada script di zip ini. Efek yang dijalankan script tidak tampil di sini, kecuali urutannya ditulis di interaksi.json");
    if (lewat.length) h.push(`Tidak bisa dibaca: ${sebut(lewat.map((x) => x.nama))}`);

    const gambar = luar.flatMap((d) => Object.values(d.textures ?? {})).filter((x) => typeof x === "string" && !ada(x) && !/enchanted|glint|^textures\/misc\//.test(x));
    if (gambar.length) h.push(`Gambar yang tidak ada di zip: ${sebut(gambar.map(ekor))}`);
    const bentuk = new Set(geo.map((g) => g.id.toLowerCase())), kurang = luar.flatMap((d) => Object.values(d.geometry ?? {})).filter((x) => typeof x === "string" && !bentuk.has(x.toLowerCase()));
    if (kurang.length) h.push(`Bentuk yang tidak ada di zip: ${sebut(kurang)}`);

    const nilai = suaraDipakai(paket, anim, interaksi).map((x) => [x, periksaSuara(x)]), ambil = (j) => nilai.filter((x) => x[1] === j).map((x) => x[0]);
    if (ambil("tiruan").length) h.push(`Suara bawaan Minecraft diganti tiruan yang mirip: ${sebut(ambil("tiruan"))}`);
    if (ambil("bawaan").length) h.push(`Suara yang tidak dikenal, jadi tidak terdengar: ${sebut(ambil("bawaan"))}`);
    if (ambil("berkas").length) h.push(`File suara yang tidak ada di zip: ${sebut(ambil("berkas"))}`);
    if (ambil("fsb").length) h.push(`Suara berformat FSB tidak bisa diputar browser: ${sebut(ambil("fsb"))}`);

    // partikel
    const anak = Object.values(partikel).flatMap((p) => [...anakEfek(p.events)]), hilang = anak.map((x) => x.effect).filter((x) => !partikel[x]);
    if (hilang.length) h.push(`Partikel lanjutan yang tidak ada di zip: ${sebut(hilang)}`);
    if (anak.some((x) => String(x.type).startsWith("particle"))) h.push("Ada partikel lanjutan bertipe particle. Di game letaknya di titik nol dunia, jadi tidak kelihatan");
    const jauh = Object.values(partikel).filter((p) => p.components?.["minecraft:particle_motion_parametric"]?.relative_position && !p.components["minecraft:emitter_local_space"]?.position).map((p) => p.description.identifier), menempel = new Set(deskripsi.flatMap((d) => Object.values(d.particle_effects ?? {})));
    if (jauh.some((x) => menempel.has(x))) h.push(`Tidak akan kelihatan di game kalau menempel di model, karena belum memakai emitter_local_space: ${sebut(jauh.filter((x) => menempel.has(x)))}`);

    // rumus dan gerakan
    const query = new Set(), fungsi = new Set(); let rusak = 0;
    for (const s of teks([deskripsi.map((d) => [d.scripts, d.render_controllers]), rc, kontrol, partikel, anim])) { const t = telitiMolang(s); t.query.forEach((x) => query.add(`query.${x}`)); t.fungsi.forEach((x) => fungsi.add(x)); rusak += +t.rusak; }
    if (query.size) h.push(`Nilai dari game yang dianggap 0 di sini: ${sebut(query)}`);
    if (fungsi.size) h.push(`Rumus yang tidak bisa dihitung di sini: ${sebut(fungsi)}`);
    if (rusak) h.push(`${rusak} rumus salah tulis, jadi nilainya 0`);
    if (anim.some(([, a]) => Object.values(a?.bones ?? {}).some((b) => Object.values(b ?? {}).some((c) => c && typeof c === "object" && Object.values(c).some((x) => x?.easing || x?.vector))))) h.push("Animasinya memakai easing GeckoLib. Di Bedrock easing itu tidak jalan, ekspor lagi sebagai animasi Bedrock");
    if (geo.some((g) => g.bones.some((b) => b.jalaTexture))) h.push("Ada bagian texture_meshes (ikon yang ditebalkan). Bagian itu tidak tampil di sini");
    const punya = new Set(deskripsi.map((d) => String(d.identifier).toLowerCase())), ikon = item.filter((x) => !punya.has(x));
    if (ikon.length) h.push(`Item yang hanya berupa ikon, tanpa model 3D: ${sebut(ikon.map(ekor))}`);
    return h;
}
