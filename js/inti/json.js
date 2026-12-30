// Pembaca JSON yang memaafkan: BOM, komentar, koma berlebih, dan baris Windows.
export class Galat extends Error {
    /** @param {string} pesan @param {string} [saran] */
    constructor(pesan, saran = "") { super(pesan); this.name = "Galat"; this.saran = saran; }
}

function bersihkan(s) {
    let out = "", i = 0;
    const n = s.length;
    while (i < n) {
        const c = s[i];
        if (c === '"') {
            let j = i + 1;
            while (j < n && s[j] !== '"') j += s[j] === "\\" ? 2 : 1;
            out += s.slice(i, j + 1);
            i = j + 1;
        } else if (c === "/" && s[i + 1] === "/") {
            while (i < n && s[i] !== "\n") i++;
        } else if (c === "/" && s[i + 1] === "*") {
            const j = s.indexOf("*/", i + 2);
            const akhir = j < 0 ? n : j + 2;
            out += s.slice(i, akhir).replace(/[^\n]/g, " ");
            i = akhir;
        } else { out += c; i++; }
    }
    // koma berlebih, di luar string
    let hasil = "";
    for (i = 0; i < out.length; i++) {
        const c = out[i];
        if (c === '"') {
            let j = i + 1;
            while (j < out.length && out[j] !== '"') j += out[j] === "\\" ? 2 : 1;
            hasil += out.slice(i, j + 1);
            i = j;
        } else if (c === ",") {
            let j = i + 1;
            while (j < out.length && /\s/.test(out[j])) j++;
            if (out[j] !== "}" && out[j] !== "]") hasil += c;
        } else hasil += c;
    }
    return hasil;
}

/** @param {string} teks @param {string} [nama] */
export function bacaJson(teks, nama = "File") {
    const s = teks.replace(/^\uFEFF/, "").replace(/\0+$/, "");
    if (!s.trim()) throw new Galat(`${nama} kosong`, "Ekspor ulang filenya dari Blockbench.");
    try { return JSON.parse(s); } catch { /* coba lagi setelah dibersihkan */ }
    const b = bersihkan(s);
    try { return JSON.parse(b); } catch (e) {
        const m = /position (\d+)/.exec(String(e));
        const baris = m ? b.slice(0, Number(m[1])).split("\n").length : Number(/line (\d+)/.exec(String(e))?.[1] ?? 0);
        throw new Galat(`${nama} rusak${baris ? ` di sekitar baris ${baris}` : ""}`, "Ekspor ulang filenya dari Blockbench, jangan disunting manual.");
    }
}

/** Aman dipakai sebagai nama di dalam game: huruf kecil, angka, garis bawah. */
export const jadiId = (s) => String(s).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").replace(/^(\d)/, "b_$1").slice(0, 40).replace(/_+$/, "");

export const bulat = (v) => { const r = Math.round(Number(v) * 1e4) / 1e4; return Object.is(r, -0) ? 0 : r; };
