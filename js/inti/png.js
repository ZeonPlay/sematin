// PNG baca dan tulis. Canvas tidak dipakai karena merusak warna piksel yang alphanya kecil.
import { crc32, alirkan } from "./zip.js?v=15f737a7";
import { Galat } from "./json.js?v=15f737a7";

const TANDA = [137, 80, 78, 71, 13, 10, 26, 10];
export const adalahPng = (b) => TANDA.every((x, i) => b[i] === x);

/** @param {Uint8Array} b */
export function kepalaPng(b) {
    if (!adalahPng(b) || b.length < 33) throw new Galat("Gambar ini bukan PNG yang utuh", "Simpan ulang texturenya sebagai PNG.");
    const d = new DataView(b.buffer, b.byteOffset, b.byteLength);
    return { w: d.getUint32(16), h: d.getUint32(20), bit: b[24], jenis: b[25], selang: b[28] };
}

/** @returns {Promise<{w:number,h:number,px:Uint8Array}|null>} null kalau jenisnya perlu dibuka lewat browser */
export async function bacaPng(b) {
    const { w, h, bit, jenis, selang } = kepalaPng(b);
    if (!w || !h || w * h > 8192 * 8192) throw new Galat(`Ukuran texture ${w}×${h} tidak wajar`, "Pakai texture paling besar 1024×1024.");
    if (bit === 16 || selang) return null;
    const d = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const idat = [];
    let pal, tr;
    for (let o = 8; o + 12 <= b.length;) {
        const n = d.getUint32(o), t = String.fromCharCode(...b.subarray(o + 4, o + 8)), isi = b.subarray(o + 8, o + 8 + n);
        if (t === "IDAT") idat.push(isi); else if (t === "PLTE") pal = isi; else if (t === "tRNS") tr = isi; else if (t === "IEND") break;
        o += 12 + n;
    }
    const kanal = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[jenis];
    if (!kanal || !idat.length || (jenis === 3 && !pal)) throw new Galat("Texture PNG rusak", "Simpan ulang texturenya.");
    const baris = Math.ceil((w * kanal * bit) / 8), bpp = Math.max(1, (kanal * bit) >> 3);
    let raw;
    try { raw = await alirkan(new Blob(idat), new DecompressionStream("deflate"), (baris + 1) * h + 1024); } catch { throw new Galat("Texture PNG rusak", "Simpan ulang texturenya."); }
    if (raw.length < (baris + 1) * h) throw new Galat("Texture PNG terpotong", "Simpan ulang texturenya.");
    const px = new Uint8Array(w * h * 4);
    let lalu = new Uint8Array(baris);
    for (let y = 0; y < h; y++) {
        const f = raw[y * (baris + 1)], r = raw.subarray(y * (baris + 1) + 1, (y + 1) * (baris + 1));
        for (let i = 0; i < baris; i++) {
            const a = i >= bpp ? r[i - bpp] : 0, u = lalu[i], c = i >= bpp ? lalu[i - bpp] : 0;
            let t = 0;
            if (f === 1) t = a; else if (f === 2) t = u; else if (f === 3) t = (a + u) >> 1;
            else if (f === 4) { const p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c); t = pa <= pb && pa <= pc ? a : pb <= pc ? u : c; }
            r[i] = r[i] + t;
        }
        for (let x = 0; x < w; x++) {
            const o = (y * w + x) * 4;
            const s = (k) => bit === 8 ? r[x * kanal + k] : (r[(x * bit) >> 3] >> (8 - bit - ((x * bit) & 7))) & ((1 << bit) - 1);
            if (jenis === 3) { const i = s(0); px[o] = pal[i * 3]; px[o + 1] = pal[i * 3 + 1]; px[o + 2] = pal[i * 3 + 2]; px[o + 3] = tr && i < tr.length ? tr[i] : 255; }
            else if (jenis === 0 || jenis === 4) {
                const v = s(0), g = bit === 8 ? v : (v * 255) / ((1 << bit) - 1);
                px[o] = px[o + 1] = px[o + 2] = g;
                px[o + 3] = jenis === 4 ? s(1) : tr && v === ((tr[0] << 8) | tr[1]) ? 0 : 255;
            } else {
                px[o] = s(0); px[o + 1] = s(1); px[o + 2] = s(2);
                px[o + 3] = jenis === 6 ? s(3) : tr && px[o] === tr[1] && px[o + 1] === tr[3] && px[o + 2] === tr[5] ? 0 : 255;
            }
        }
        lalu = r;
    }
    return { w, h, px };
}

/** @returns {Promise<Uint8Array>} */
export async function tulisPng(w, h, px) {
    const raw = new Uint8Array((w * 4 + 1) * h);
    for (let y = 0; y < h; y++) raw.set(px.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
    const idat = await alirkan(new Blob([raw]), new CompressionStream("deflate"));
    const kepala = new Uint8Array(13), d = new DataView(kepala.buffer);
    d.setUint32(0, w); d.setUint32(4, h); kepala[8] = 8; kepala[9] = 6;
    const out = new Uint8Array(8 + 25 + 12 + idat.length + 12);
    out.set(TANDA);
    let o = 8;
    for (const [t, isi] of [["IHDR", kepala], ["IDAT", idat], ["IEND", new Uint8Array(0)]]) {
        const v = new DataView(out.buffer);
        v.setUint32(o, isi.length);
        for (let i = 0; i < 4; i++) out[o + 4 + i] = t.charCodeAt(i);
        out.set(isi, o + 8);
        v.setUint32(o + 8 + isi.length, crc32(out.subarray(o + 4, o + 8 + isi.length)));
        o += 12 + isi.length;
    }
    return out;
}

/**
 * Di addon, pixel ber-alpha sangat rendah berarti menyala, bukan tembus pandang.
 * @param {Uint8Array} px @returns {boolean} apakah texture ini memakai tanda itu
 */
export function bertandaNyala(px) {
    let rendah = 0, sebagian = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i] > 0 && px[i] < 255) { sebagian++; if (px[i] <= 26) rendah++; }
    return rendah > 0 && rendah >= sebagian * 0.8;
}

/** Gambar TGA, polos maupun RLE. @param {Uint8Array} b @returns {{w:number,h:number,px:Uint8Array}} */
export function bacaTga(b) {
    const salah = () => new Galat("Gambar TGA rusak", "Simpan texturenya sebagai PNG."); if (b.length < 18) throw salah();
    const jenis = b[2] & 7, rle = Boolean(b[2] & 8), w = b[12] | b[13] << 8, h = b[14] | b[15] << 8, bit = b[16], n = Math.ceil(bit / 8), atas = Boolean(b[17] & 32), kanan = Boolean(b[17] & 16);
    if (!w || !h || w * h > 8192 * 8192 || ![1, 2, 3].includes(jenis) || ![8, 15, 16, 24, 32].includes(bit)) throw salah();
    const nPal = b[5] | b[6] << 8, bitPal = b[7], lPal = Math.ceil(bitPal / 8), awalPal = b[3] | b[4] << 8, pal = 18 + b[0]; let o = pal + (b[1] ? nPal * lPal : 0);
    const warna = (p, bit) => bit === 32 ? [b[p + 2], b[p + 1], b[p], b[p + 3]] : bit === 24 ? [b[p + 2], b[p + 1], b[p], 255] : (() => { const v = b[p] | b[p + 1] << 8, s = (x) => Math.round((v >> x & 31) * 255 / 31); return [s(10), s(5), s(0), 255]; })();
    const baca = (p) => jenis === 3 ? [b[p], b[p], b[p], bit === 16 ? b[p + 1] : 255] : jenis === 1 ? warna(pal + ((bit === 8 ? b[p] : b[p] | b[p + 1] << 8) - awalPal) * lPal, bitPal) : warna(p, bit);
    const px = new Uint8Array(w * h * 4), taruh = (i, c) => { const x = i % w, y = Math.floor(i / w); px.set(c, ((atas ? y : h - 1 - y) * w + (kanan ? w - 1 - x : x)) * 4); };
    for (let i = 0; i < w * h;) {
        if (!rle) { if (o + n > b.length) throw salah(); taruh(i++, baca(o)); o += n; continue; }
        const k = b[o++]; if (k === undefined || o + n > b.length) throw salah(); const m = (k & 127) + 1;
        if (k & 128) { const c = baca(o); o += n; for (let j = 0; j < m && i < w * h; j++) taruh(i++, c); } else for (let j = 0; j < m && i < w * h; j++) { if (o + n > b.length) throw salah(); taruh(i++, baca(o)); o += n; }
    }
    return { w, h, px };
}
