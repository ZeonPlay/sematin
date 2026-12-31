// Membaca interaksi.json: urutan efek yang di game dijalankan script. Isinya cuma data, tidak ada kode dari zip yang dijalankan.
import { Galat } from "./json.js?v=e7bf6013";

const GERAKAN = ["diam", "jalan", "lari", "jongkok", "udara", "terbang", "pukul", "kena", "renang", "tidur", "naik"];
const TANGAN = ["kanan", "kiri", "dua"];
const teks = (x, n) => typeof x === "string" ? x.trim().slice(0, n) : "";
const angka = (x, d, a, b) => { const n = Number(x); return x === undefined || x === null || !Number.isFinite(n) ? d : Math.min(b, Math.max(a, n)); };
const titik = (x, d) => Array.isArray(x) ? [0, 1, 2].map((i) => angka(x[i], 0, -32, 32)) : d;
export const MAKS_LAMA = 30, MAKS_LANGKAH = 400;

/** @param {any} j isi interaksi.json @returns {{nama:string, keterangan:string, model:{geometry:string,nama:string}[], interaksi:any[], salah:string[]}} */
export function bacaInteraksi(j) {
    if (!j || typeof j !== "object" || Array.isArray(j)) throw new Galat("interaksi.json tidak bisa dibaca", "Isinya harus diawali kurung kurawal. Contohnya ada di Panduan.");
    const salah = [], daftar = Array.isArray(j.interaksi) ? j.interaksi.slice(0, 40) : [];
    const interaksi = daftar.flatMap((x, i) => {
        const nama = teks(x?.nama, 48) || `Efek ${i + 1}`, langkah = [];
        for (const [n, s] of (Array.isArray(x?.langkah) ? x.langkah : []).slice(0, MAKS_LANGKAH).entries()) {
            const h = { detik: angka(s?.detik, 0, 0, MAKS_LAMA) }, lama = s?.lama === undefined ? undefined : angka(s.lama, 1, 0.05, MAKS_LAMA);
            if (typeof s?.entity === "string") Object.assign(h, { entity: s.entity.toLowerCase(), letak: titik(s.letak, [0, 0, 0]), ke: titik(s.ke, null), putar: angka(s.putar, 0, -360, 360), ukuran: s.ukuran === undefined ? undefined : angka(s.ukuran, 1, 0.05, 20), lama });
            else if (typeof s?.partikel === "string") Object.assign(h, { partikel: s.partikel, letak: titik(s.letak, [0, 1, 0]), putar: angka(s.putar, 0, -360, 360) });
            else if (s?.sasaran) Object.assign(h, { sasaran: titik(s.sasaran, [0, 0, 2]), lama });
            else if (typeof s?.suara === "string") Object.assign(h, { suara: s.suara, pitch: angka(s.pitch, 1, 0.05, 4), volume: angka(s.volume, 1, 0, 1) });
            else if (typeof s?.animasi === "string") Object.assign(h, { animasi: s.animasi, lama });
            else if (typeof s?.blok === "string") Object.assign(h, { blok: s.blok.toLowerCase(), letak: titik(s.letak, [0, 0, 2]), putar: angka(s.putar, 0, -360, 360), state: s.state && typeof s.state === "object" ? s.state : {}, ukuran: 1, lama });
            else if (GERAKAN.includes(s?.gerakan)) Object.assign(h, { gerakan: s.gerakan });
            else if (s?.atur && typeof s.atur === "object") Object.assign(h, { atur: Object.entries(s.atur).filter(([, v]) => ["number", "boolean", "string"].includes(typeof v)).map(([k, v]) => [k.toLowerCase(), typeof v === "boolean" ? +v : typeof v === "string" ? v.toLowerCase() : v]), lama });
            else { salah.push(`${nama}, langkah ${n + 1}`); continue; }
            langkah.push(h);
        }
        if (!langkah.length) { salah.push(nama); return []; }
        langkah.sort((a, b) => a.detik - b.detik);
        const lama = angka(x.lama, Math.min(MAKS_LAMA, Math.max(...langkah.map((s) => s.detik + (s.lama ?? 1)))), 0.2, MAKS_LAMA);
        return [{ nama, keterangan: teks(x.keterangan, 160), model: teks(x.model, 120).toLowerCase(), lama, langkah, ...(GERAKAN.includes(x.saat) ? { saat: x.saat } : {}) }];
    });
    const model = (Array.isArray(j.model) ? j.model : []).map((m) => typeof m === "string" ? { geometry: m.toLowerCase(), nama: "" } : { geometry: teks(m?.geometry ?? m?.blok, 160).toLowerCase(), nama: teks(m?.nama, 48), ...(TANGAN.includes(m?.tangan) ? { tangan: m.tangan } : {}) }).filter((m) => m.geometry);
    return { bersama: j.bersama === true, tangan: TANGAN.includes(j.tangan) ? j.tangan : "", nama: teks(j.nama, 48), keterangan: teks(j.keterangan, 240), model, interaksi, salah };
}
/** Tanpa interaksi.json: tiap entity lepas tetap mendapat tombolnya sendiri, muncul di depan player. */
export const interaksiOtomatis = (entity) => entity.map(({ id, nama, lama, ukuran }) => { const l = angka(lama, 3, 0.3, 8); return { nama, keterangan: "", model: "", lama: l + 0.4, langkah: [{ detik: 0, entity: id, letak: [0, 0, 2.5], ke: null, putar: 0, ukuran, lama: l }] }; });
/** Tombol untuk animasi yang menggerakkan badan player, misalnya emote yang di game dijalankan script. @param {[string,any][]} anim */
export const gayaOtomatis = (anim) => anim.map(([id, a]) => { const l = angka(a.animation_length, 0, 0, MAKS_LAMA) || Math.max(1, ...Object.values(a.bones ?? {}).flatMap((b) => Object.values(b ?? {}).flatMap((c) => c && typeof c === "object" && !Array.isArray(c) ? Object.keys(c).map(Number).filter(Number.isFinite) : []))), lama = Math.min(MAKS_LAMA, a.loop ? Math.max(4, l * 2) : l); return { nama: id.split(".").pop().replace(/_+/g, " ").replace(/^./, (c) => c.toUpperCase()), keterangan: "Gaya badan", model: "", lama: lama + 0.2, langkah: [{ detik: 0, animasi: id, lama }] }; });
/** Jari-jari model dari sumbunya, dalam blok. */
export const jariJari = (geo) => Math.min(3, geo.bones.flatMap((b) => [...b.cubes.flatMap((c) => [0, 2].flatMap((i) => [Math.abs(c.origin[i]), Math.abs(c.origin[i] + c.size[i])])), ...(b.poly_mesh?.positions ?? []).flatMap((p) => [Math.abs(p[0]), Math.abs(p[2])])]).reduce((a, x) => Math.max(a, x), 0) / 16);
/** Seberapa jauh ke depan dan ke samping efeknya, dalam blok, supaya kamera mundur secukupnya. @param {(id:string)=>number} [jari] jari-jari entity yang muncul di dekat player */
export function jangkauan(x, jari = () => 0) { let depan = 0, sisi = 0; for (const s of x.langkah) if (s.entity && !s.ke && s.letak[2] < 1) sisi = Math.max(sisi, jari(s.entity)); for (const s of x.langkah) for (const p of [s.letak, s.ke, Array.isArray(s.sasaran) ? s.sasaran : null]) if (p) { depan = Math.max(depan, p[2]); sisi = Math.max(sisi, Math.abs(p[0])); } return { depan, sisi }; }
