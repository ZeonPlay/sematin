// Memberi nomor versi pada tiap file yang dimuat, supaya browser tidak memakai simpanan lama setelah web diperbarui.
// Jalankan sebelum commit: node uji/versi.mjs. Dengan --cek hanya memeriksa.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const akar = new URL("../", import.meta.url), baca = (f) => readFileSync(new URL(f, akar), "utf8");
const daftar = (d) => readdirSync(new URL(d, akar)).filter((f) => /\.(js|mjs|css)$/.test(f)).map((f) => d + f);
const kode = [...daftar("js/"), ...daftar("js/inti/"), ...daftar("css/")], semua = [...kode, "index.html", "panduan.html", "uji/uji.mjs", "uji/dasar.mjs", "uji/buat_berkas.mjs"];
const polos = (s) => s.replace(/\?v=[0-9a-f]{8}/g, "");
const h = createHash("sha256"); for (const f of [...kode, "ikon.svg", "pustaka/three.min.js"].sort()) h.update(f + "\0" + polos(baca(f)));
const v = h.digest("hex").slice(0, 8);
const cap = (s) => polos(s).replace(/((?:from |import\(|new URL\()"\.{1,2}\/[^"?]+\.js)"/g, `$1?v=${v}"`).replace(/((?:href|src)="(?:css|js)\/[^"?]+\.(?:css|js))"/g, `$1?v=${v}"`).replace(/ikon\.svg#/g, `ikon.svg?v=${v}#`);
const beda = semua.filter((f) => cap(baca(f)) !== baca(f));
if (process.argv.includes("--cek")) { console.log(beda.length ? `Belum diperbarui: ${beda.join(", ")}` : `versi ${v} cocok`); process.exitCode = beda.length ? 1 : 0; }
else { for (const f of beda) writeFileSync(new URL(f, akar), cap(baca(f))); console.log(`versi ${v}, ${beda.length} file diperbarui`); }
