// Zip tanpa pustaka. File besar tidak dimuat ke memori: hanya daftar isinya yang dibaca,
// dan isi yang tidak diubah disalin mentah saat disimpan kembali.
import { Galat } from "./json.js?v=920cbe04";

const EOCD = 0x06054b50, PUSAT = 0x02014b50, LOKAL = 0x04034b50;
const MAKS_ENTRI = 200_000;
/** Batas isi satu file yang boleh dibuka ke memori. */
export const MAKS_BUKA = 128 * 1024 * 1024;

const TABEL = new Uint32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
});
export function crc32(b) {
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) c = TABEL[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
}

/** Alirkan byte lewat (de)kompresor, berhenti kalau hasilnya melewati batas. */
export async function alirkan(blob, trafo, batas = MAKS_BUKA) {
    const r = blob.stream().pipeThrough(trafo).getReader();
    const bagian = [];
    let total = 0;
    for (;;) {
        const { done, value } = await r.read();
        if (done) break;
        total += value.length;
        if (total > batas) { await r.cancel(); throw new Galat("Isi file terlalu besar untuk dibuka", "Pastikan file itu memang addon Minecraft."); }
        bagian.push(value);
    }
    const out = new Uint8Array(total);
    let o = 0;
    for (const b of bagian) { out.set(b, o); o += b.length; }
    return out;
}

/** Rapikan jalur dan tolak yang keluar dari folder. */
export function rapiJalur(s) {
    const p = s.replace(/\\/g, "/").replace(/^\/+/, "").split("/").filter((x) => x && x !== ".");
    return p.includes("..") ? "" : p.join("/");
}

/** Satu file: dari zip (mentah), dari disk (blob), atau hasil buatan (data). */
export class Entri {
    constructor(nama, o) { this.nama = nama; Object.assign(this, o); }
    get ukuran() { return this.data ? this.data.length : this.mentah ? this.usize : this.blob.size; }
    async baca() {
        if (this.data) return this.data;
        if (this.ukuran > MAKS_BUKA) throw new Galat(`${this.nama} terlalu besar untuk dibuka`);
        if (!this.mentah) return new Uint8Array(await this.blob.arrayBuffer());
        const b = await this.isiMentah();
        if (this.metode === 0) return new Uint8Array(await b.arrayBuffer());
        try { return await alirkan(b, new DecompressionStream("deflate-raw"), Math.max(this.usize, 1)); } catch (e) {
            if (e instanceof Galat) throw e;
            throw new Galat(`${this.nama} di dalam zip rusak`, "Unduh atau buat ulang file addonnya.");
        }
    }
    async isiMentah() {
        const h = new DataView(await this.sumber.slice(this.awal, this.awal + 30).arrayBuffer());
        if (h.byteLength < 30 || h.getUint32(0, true) !== LOKAL) throw new Galat("Zip rusak", "Unduh ulang file addonnya.");
        const m = this.awal + 30 + h.getUint16(26, true) + h.getUint16(28, true);
        return this.sumber.slice(m, m + this.csize);
    }
}

/** @param {Blob} blob @returns {Promise<Entri[]>} */
export async function bukaZip(blob) {
    if (blob.size < 22) throw new Galat("File zip kosong atau terpotong", "Unduh ulang filenya.");
    const ekor = Math.min(blob.size, 65557 + 20);
    const t = new DataView(await blob.slice(blob.size - ekor).arrayBuffer());
    let p = -1;
    for (let i = t.byteLength - 22; i >= 0; i--) if (t.getUint32(i, true) === EOCD) { p = i; break; }
    if (p < 0) throw new Galat("Ini bukan zip yang utuh", "Kemungkinan unduhannya terputus. Unduh ulang.");
    let jumlah = t.getUint16(p + 10, true), besar = t.getUint32(p + 12, true), mulai = t.getUint32(p + 16, true);
    if ((jumlah === 0xffff || mulai === 0xffffffff) && p >= 20 && t.getUint32(p - 20, true) === 0x07064b50) {
        const z = Number(t.getBigUint64(p - 12, true));
        const e = new DataView(await blob.slice(z, z + 56).arrayBuffer());
        jumlah = Number(e.getBigUint64(32, true)); besar = Number(e.getBigUint64(40, true)); mulai = Number(e.getBigUint64(48, true));
    }
    if (jumlah > MAKS_ENTRI) throw new Galat("Isi zip terlalu banyak", "Pilih file addonnya saja, bukan cadangan seluruh game.");
    const d = new DataView(await blob.slice(mulai, mulai + besar).arrayBuffer());
    const out = [];
    for (let i = 0, o = 0; i < jumlah; i++) {
        if (o + 46 > d.byteLength || d.getUint32(o, true) !== PUSAT) throw new Galat("Daftar isi zip rusak", "Unduh ulang filenya.");
        const flag = d.getUint16(o + 8, true), metode = d.getUint16(o + 10, true);
        const pn = d.getUint16(o + 28, true), px = d.getUint16(o + 30, true), pk = d.getUint16(o + 32, true);
        const nb = new Uint8Array(d.buffer, d.byteOffset + o + 46, pn);
        const asli = new TextDecoder().decode(nb);
        let usize = d.getUint32(o + 24, true), csize = d.getUint32(o + 20, true), awal = d.getUint32(o + 42, true);
        for (let x = o + 46 + pn; x + 4 <= o + 46 + pn + px;) {
            const id = d.getUint16(x, true), len = d.getUint16(x + 2, true);
            if (id === 1) {
                let y = x + 4;
                if (usize === 0xffffffff) { usize = Number(d.getBigUint64(y, true)); y += 8; }
                if (csize === 0xffffffff) { csize = Number(d.getBigUint64(y, true)); y += 8; }
                if (awal === 0xffffffff) awal = Number(d.getBigUint64(y, true));
            }
            x += 4 + len;
        }
        const crc = d.getUint32(o + 16, true);
        o += 46 + pn + px + pk;
        if (/[\\/]$/.test(asli)) continue;
        const nama = rapiJalur(asli);
        if (!nama || nama.startsWith("__MACOSX/") || /(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini)$/i.test(nama)) continue;
        if (flag & 1) throw new Galat("Zip ini memakai kata sandi", "Buka dulu, lalu zip ulang tanpa kata sandi.");
        if (metode !== 0 && metode !== 8) throw new Galat("Jenis kompresi zip ini tidak didukung", "Ekstrak, lalu masukkan foldernya langsung.");
        out.push(new Entri(nama, { mentah: true, sumber: blob, awal, metode, crc, csize, usize }));
    }
    return out;
}

/** Tulis zip sebagai Blob. @param {Entri[]} entri @param {(n: number, total: number) => void} [lapor] */
export async function tulisZip(entri, lapor) {
    const bagian = [], pusat = [];
    let o = 0, n = 0;
    const enk = new TextEncoder();
    for (const e of entri) {
        let metode, crc, csize, usize, isi;
        if (e.mentah) {
            ({ metode, crc, csize, usize } = e);
            isi = await e.isiMentah();
        } else {
            const b = await e.baca();
            crc = crc32(b); usize = b.length;
            const padat = /\.(png|jpe?g|ogg|fsb|zip|mcpack)$/i.test(e.nama) ? b : await alirkan(new Blob([b]), new CompressionStream("deflate-raw"));
            metode = padat.length < b.length ? 8 : 0;
            isi = metode ? padat : b; csize = isi.length;
        }
        if (o + csize > 0xfffffff0) throw new Galat("Hasilnya melebihi 4 GB", "Pisahkan addonnya dulu.");
        const nb = enk.encode(e.nama);
        const h = new DataView(new ArrayBuffer(30));
        const umum = (d, a) => {
            d.setUint16(a, 20, true); d.setUint16(a + 2, 0x800, true); d.setUint16(a + 4, metode, true);
            d.setUint16(a + 6, 0, true); d.setUint16(a + 8, 0x5c21, true); // tanggal tetap, supaya hasil yang sama selalu sama persis
            d.setUint32(a + 10, crc, true); d.setUint32(a + 14, csize, true); d.setUint32(a + 18, usize, true); d.setUint16(a + 22, nb.length, true);
        };
        h.setUint32(0, LOKAL, true); umum(h, 4);
        bagian.push(h.buffer, nb, isi);
        const c = new DataView(new ArrayBuffer(46));
        c.setUint32(0, PUSAT, true); c.setUint16(4, 20, true); umum(c, 6); c.setUint32(42, o, true);
        pusat.push(c.buffer, nb);
        o += 30 + nb.length + csize;
        if (++n % 20 === 0) lapor?.(n, entri.length);
    }
    lapor?.(n, entri.length);
    const besar = pusat.reduce((a, b) => a + b.byteLength, 0);
    if (entri.length > 0xfffe) throw new Galat("File di dalam addon terlalu banyak");
    const f = new DataView(new ArrayBuffer(22));
    f.setUint32(0, EOCD, true); f.setUint16(8, entri.length, true); f.setUint16(10, entri.length, true);
    f.setUint32(12, besar, true); f.setUint32(16, o, true);
    return new Blob([...bagian, ...pusat, f.buffer], { type: "application/zip" });
}
