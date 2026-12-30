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
const beda = semua.filter((f) => cap(baca(f)) !== baca(f)), cek = process.argv.includes("--cek");
if (!cek) for (const f of beda) writeFileSync(new URL(f, akar), cap(baca(f)));

// daftar isi untuk dipakai tanpa internet, dan versi satu file
const sidik = (f) => createHash("sha256").update(readFileSync(new URL(f, akar))).digest("hex"), isi = (d) => readdirSync(new URL(d, akar)).filter((f) => !f.startsWith("LISENSI")).map((f) => d + f);
const simpan = ["index.html", "panduan.html", "favicon.svg", "ikon.svg", ...kode, "pustaka/three.min.js", ...isi("huruf/"), ...isi("berkas/")];
const alamat = (f) => kode.includes(f) || f === "ikon.svg" ? `${f}?v=${v}` : f;
const daftarSw = simpan.map((f) => [alamat(f), sidik(f)]), w = createHash("sha256").update(JSON.stringify(daftarSw) + sidik("uji/luring.mjs")).digest("hex").slice(0, 8);
const sw = baca("uji/sw.templat.js").replace(/^\/\/ Dibuat.*\n/, "// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.\n").replace("__VERSI__", w).replace("__BERKAS__", () => `[\n${daftarSw.map((x) => `    ${JSON.stringify(x)},`).join("\n")}\n]`);
const ada = (f) => { try { return baca(f); } catch { return ""; } };
if (ada("sw.js") !== sw) { beda.push("sw.js"); if (!cek) writeFileSync(new URL("sw.js", akar), sw); }
if (!ada("sematin-offline.html").includes(`name="sematin-versi" content="${w}"`)) { beda.push("sematin-offline.html"); if (!cek) await (await import("./luring.mjs")).buatLuring(w); }
if (cek) { console.log(beda.length ? `Belum diperbarui: ${beda.join(", ")}` : `versi ${v} cocok, simpanan ${w}`); process.exitCode = beda.length ? 1 : 0; }
else console.log(`versi ${v}, simpanan ${w}, ${beda.length} file diperbarui`);
