#!/usr/bin/env node
// Sematin untuk AI: membuka Sematin di browser yang tidak kelihatan, memasukkan file model, lalu mengirim gambarnya.
// Tidak perlu npm install. Butuh Node 18 ke atas dan Chrome, Edge, Brave, atau Chromium.
// Semuanya jalan di komputer ini. File model tidak dikirim ke mana pun selain ke AI yang memintanya.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, delimiter, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { BAHAN, BAWAAN } from "../js/inti/tetapan.js";
import { daftarTopik, isiPanduan, topikAda } from "./panduan.mjs";

const SINI = dirname(fileURLToPath(import.meta.url)), HALAMAN = process.env.SEMATIN_HALAMAN || join(SINI, "..", "sematin-offline.html");
const DIBACA = /\.(json|bbmodel|png|jpe?g|webp|tga|ogg|wav|mp3|m4a|fsb|zip|mcpack|mcaddon)$/i, LEWATI = /^(\.|node_modules$|__pycache__$)/, MAKS_FILE = 5000, MAKS_UKURAN = 256 * 1024 * 1024;
const TEMPAT = ["tangan", "kepala", "wajah", "atas", "leher", "bahu", "punggung", "sayap", "pita", "pinggang", "ekor", "kaki", "melayang", "lingkaran"], SAAT = ["diam", "jalan", "lari", "jongkok", "udara", "terbang", "pukul", "kena", "renang", "naik", "tidur"], DARI = ["depan", "belakang", "kanan", "kiri", "atas", "mata"];
class Salah extends Error {}

// ---------- browser ----------
function cariBrowser() {
    if (process.env.SEMATIN_BROWSER) return process.env.SEMATIN_BROWSER; const w = process.platform === "win32", calon = [];
    if (w) for (const d of [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean)) calon.push(...["Google\\Chrome\\Application\\chrome.exe", "Microsoft\\Edge\\Application\\msedge.exe", "BraveSoftware\\Brave-Browser\\Application\\brave.exe", "Chromium\\Application\\chrome.exe"].map((x) => join(d, x)));
    else if (process.platform === "darwin") calon.push(...["Google Chrome", "Microsoft Edge", "Brave Browser", "Chromium"].map((x) => `/Applications/${x}.app/Contents/MacOS/${x}`));
    else for (const n of ["google-chrome-stable", "google-chrome", "chromium", "chromium-browser", "microsoft-edge-stable", "brave", "brave-browser", "vivaldi-stable"]) for (const d of (process.env.PATH ?? "").split(delimiter)) calon.push(join(d, n));
    // browser yang dipasang Playwright, dari versi terbaru
    const pw = process.env.PLAYWRIGHT_BROWSERS_PATH || (w ? join(process.env.LOCALAPPDATA ?? "", "ms-playwright") : process.platform === "darwin" ? join(homedir(), "Library/Caches/ms-playwright") : join(homedir(), ".cache/ms-playwright"));
    if (existsSync(pw)) for (const d of readdirSync(pw).filter((x) => /^chromium-\d+$/.test(x)).sort((a, b) => b.split("-")[1] - a.split("-")[1])) calon.push(...["chrome-linux64/chrome", "chrome-linux/chrome", "chrome-win64/chrome.exe", "chrome-win/chrome.exe"].map((x) => join(pw, d, x)));
    const ada = calon.find((x) => existsSync(x)); if (!ada) throw new Salah("Browser tidak ketemu. Pasang Chrome, Edge, Brave, atau Chromium, atau isi SEMATIN_BROWSER dengan letak programnya."); return ada;
}
/** Bicara dengan browser lewat pipa, jadi tidak ada port yang terbuka. */
class Browser {
    static async buka() {
        const b = new Browser(); b.data = mkdtempSync(join(tmpdir(), "sematin-")); b.nomor = 0; b.tunggu = new Map(); b.dengar = new Set(); let sisa = "";
        b.proses = spawn(cariBrowser(), ["--headless=new", "--remote-debugging-pipe", `--user-data-dir=${b.data}`, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-sync", "--mute-audio", "--window-size=960,960", "--hide-scrollbars", "--force-device-scale-factor=1", "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "about:blank"], { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"], windowsHide: true });
        b.proses.on("error", (e) => b.#mati(e.message)); b.proses.on("exit", () => b.#mati("browsernya tertutup")); b.proses.stdio[3].on("error", () => {});
        b.proses.stdio[4].setEncoding("utf8").on("data", (t) => { sisa += t; let i; while ((i = sisa.indexOf("\0")) >= 0) { const m = JSON.parse(sisa.slice(0, i)); sisa = sisa.slice(i + 1); if (m.id) { const x = b.tunggu.get(m.id); b.tunggu.delete(m.id); if (m.error) x?.t(new Error(m.error.message)); else x?.y(m.result); } else for (const f of b.dengar) f(m); } });
        await b.kirim("Browser.getVersion"); return b;
    }
    #mati(sebab) { this.usai = true; for (const x of this.tunggu.values()) x.t(new Salah(`Browser berhenti: ${sebab}`)); this.tunggu.clear(); try { rmSync(this.data, { recursive: true, force: true, maxRetries: 3 }); } catch { /* masih dipegang sistem, folder sementara */ } }
    kirim(method, params = {}, sessionId) { if (this.usai) return Promise.reject(new Salah("Browser sudah tertutup")); const id = ++this.nomor; return new Promise((y, t) => { this.tunggu.set(id, { y, t }); this.proses.stdio[3].write(`${JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })}\0`); }); }
    tutup() { if (!this.usai) this.proses.kill(); }
}
let browser = null, jam;
const ambilBrowser = async () => { clearTimeout(jam); if (!browser || browser.usai) browser = await Browser.buka(); return browser; };

/** Buka Sematin dengan file itu, jalankan kerja, lalu tutup tabnya. */
async function denganHalaman(file, kerja, alamat = "#lihat") {
    if (!existsSync(HALAMAN)) throw new Salah(`sematin-offline.html tidak ketemu di ${HALAMAN}. Unduh seluruh isi repo Sematin, jangan hanya folder mcp.`);
    const b = await ambilBrowser(), { targetId } = await b.kirim("Target.createTarget", { url: "about:blank" }), { sessionId } = await b.kirim("Target.attachToTarget", { targetId, flatten: true }), galat = [];
    const k = (m, p) => b.kirim(m, p, sessionId), dengar = (m) => { if (m.sessionId !== sessionId) return; if (m.method === "Runtime.exceptionThrown") galat.push(m.params.exceptionDetails.exception?.description?.split("\n")[0] ?? m.params.exceptionDetails.text); };
    const jalan = async (f, ...isi) => { const r = await k("Runtime.evaluate", { expression: `(${f})(...${JSON.stringify(isi)})`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Salah((r.exceptionDetails.exception?.description ?? r.exceptionDetails.text).split("\n")[0].replace(/^Error: /, "")); return r.result.value; };
    b.dengar.add(dengar);
    try {
        await k("Runtime.enable"); await k("Page.enable"); const muat = new Promise((y) => { const f = (m) => { if (m.sessionId === sessionId && m.method === "Page.loadEventFired") { b.dengar.delete(f); y(); } }; b.dengar.add(f); });
        await k("Page.navigate", { url: `${pathToFileURL(HALAMAN)}${alamat}` }); await muat;
        await jalan(async () => { for (let i = 0; i < 200 && !window.sematin; i++) await new Promise((y) => setTimeout(y, 50)); if (!window.sematin) throw new Error("Halaman Sematin ini versi lama. Perbarui sematin-offline.html"); await window.sematin.siap; if (!window.panggung) throw new Error("Browser ini tidak bisa menampilkan 3D"); });
        const { result } = await k("Runtime.evaluate", { expression: "window.berkasMcp = Object.assign(document.createElement('input'), { type: 'file', multiple: true })" });
        await k("DOM.setFileInputFiles", { files: file.map((f) => f.jalur), objectId: result.objectId });
        await jalan(async (nama) => { await window.sematin.terima([...window.berkasMcp.files].map((blob, i) => ({ nama: nama[i], blob }))); }, file.map((f) => f.nama));
        return await kerja(jalan, galat);
    } finally { b.dengar.delete(dengar); await b.kirim("Target.closeTarget", { targetId }).catch(() => {}); jam = setTimeout(() => browser?.tutup(), 120000); jam.unref(); }
}

// ---------- file ----------
function kumpulkan(jalur) {
    const h = []; let besar = 0;
    const tambah = (p, nama) => { besar += statSync(p).size; h.push({ jalur: p, nama }); if (h.length > MAKS_FILE || besar > MAKS_UKURAN) throw new Salah("Foldernya terlalu besar. Tunjuk folder modelnya saja, bukan folder di atasnya."); };
    const masuk = (d, akar) => { for (const x of readdirSync(d, { withFileTypes: true })) { if (LEWATI.test(x.name)) continue; const p = join(d, x.name); if (x.isDirectory()) masuk(p, akar); else if (x.isFile() && DIBACA.test(x.name)) tambah(p, relative(akar, p).replaceAll("\\", "/")); } };
    for (const x of jalur) { const p = resolve(String(x).replace(/^~(?=$|[\\/])/, homedir())); if (!existsSync(p)) throw new Salah(`Tidak ada file atau folder di ${p}`); if (statSync(p).isDirectory()) masuk(p, dirname(p)); else if (DIBACA.test(p)) tambah(p, basename(p)); else throw new Salah(`${basename(p)} bukan file model, gambar, animasi, partikel, atau suara`); }
    if (!h.length) throw new Salah("Tidak ada file model di situ"); return h;
}

// ---------- alat ----------
const bulat = (x) => Math.round(x * 100) / 100;
function tulisLaporan(l, pesan, galat) {
    const t = [], awas = []; t.push(`# ${l.nama || "Tanpa nama"}`);
    for (const m of l.model) {
        t.push("", `## Model ${m.nama}`, `File ${m.berkas}, ${m.geometry}, ${m.kubus} kubus, ${m.tulang.length} tulang: ${m.tulang.slice(0, 40).join(", ")}${m.tulang.length > 40 ? ", ..." : ""}`);
        if (m.kotak) t.push(`Kotak model: x ${bulat(m.kotak.min[0])} sampai ${bulat(m.kotak.max[0])}, y ${bulat(m.kotak.min[1])} sampai ${bulat(m.kotak.max[1])}, z ${bulat(m.kotak.min[2])} sampai ${bulat(m.kotak.max[2])}`);
        t.push(`Gambar: ${m.tekstur ? `${m.tekstur.nama} (${m.tekstur.w}x${m.tekstur.h})` : "BELUM TERPASANG"}`, m.mentah ? `Belum ada attachable. Dipakai di: ${m.tempat} (tebakan, bisa diganti)` : m.jenis === "entity" || m.jenis === "blok" ? `Jenis: ${m.jenis}` : `Dipakai di: ${m.tempat}, menurut file paketnya`);
        if (!m.tekstur) awas.push(`${m.nama}: gambarnya belum terpasang${m.calon.length ? `, pilih salah satu lewat "tekstur": ${m.calon.join(", ")}` : ""}`);
        if (m.tekstur && m.ukuranUv[0] && m.tekstur.w * m.ukuranUv[1] !== m.tekstur.h * m.ukuranUv[0]) awas.push(`${m.nama}: ukuran UV ${m.ukuranUv.join("x")} tidak sebanding dengan gambar ${m.tekstur.w}x${m.tekstur.h}`);
        if (m.uvKeluar) awas.push(`${m.nama}: ada UV yang keluar dari gambar${typeof m.uvKeluar === "number" ? ` (${m.uvKeluar} sisi)` : ""}`);
        for (const a of m.animasi) { t.push(`- Animasi ${a.nama}: ${a.panjang ?? "?"} detik, ${a.ulang ? "berulang" : "sekali"}${a.kapan ? `, main saat: ${a.kapan}` : ""}`); if (a.tulangHilang.length) awas.push(`Animasi ${a.nama} menggerakkan tulang yang tidak ada di ${m.nama}: ${a.tulangHilang.slice(0, 8).join(", ")}`); }
        awas.push(...m.catatan);
    }
    if (l.partikel.length) { t.push("", "## Partikel", ...l.partikel.map((p) => `- ${p.nama}, gambar ${p.gambar || "tidak disebut"}${p.ada ? "" : " (tidak ada di file ini, diganti titik)"}`)); }
    if (l.suara.length) t.push("", "## Suara", ...l.suara.map((x) => `- ${x}`)); if (l.efek.length) t.push("", "## Efek yang bisa dimainkan", ...l.efek.map((x) => `- ${x}`));
    awas.push(...l.catatan, ...pesan, ...galat.map((x) => `Galat di halaman: ${x}`)); t.push("", "## Perlu dicek", ...(awas.length ? [...new Set(awas)].map((x) => `- ${x}`) : ["Tidak ada masalah yang ketahuan"]));
    return t.join("\n");
}
/** Dijalankan di dalam halaman. Tiap petak digambar tepat sesudah panggung menggambar. */
async function potret({ dari, saat, efek, petak, sisi }) {
    const l = window.sematin.addon() ? null : window.sematin.laporan(), dipakai = l?.model.find((m) => m.nama === l.dipilih)?.animasi.filter((x) => x.kapan === saat).map((x) => Number(x.panjang) || 0) ?? [];
    const pg = window.panggung, k = document.querySelector("#kanvas"), w = window.sematin, tik = () => new Promise(requestAnimationFrame), jeda = async (n) => { for (let i = 0; i < n; i++) await tik(); };
    if (!document.querySelector("#gaya-mcp")) document.head.append(Object.assign(document.createElement("style"), { id: "gaya-mcp", textContent: "body > *:not(main), main > *:not(.panggung), .panggung > *:not(#kanvas) { display: none !important } main, .panggung { display: block !important; position: fixed !important; inset: 0 !important; width: 640px !important; height: 640px !important; max-width: none !important; margin: 0 !important; padding: 0 !important; border-radius: 0 !important }" }));
    await jeda(4); const adaTangan = [...pg.benda].some((b) => b.pegang), sudut = { depan: [0.42, 0.1], belakang: [Math.PI + 0.42, 0.1], kanan: [-Math.PI / 2, 0.1], kiri: [Math.PI / 2, 0.1], atas: [0.42, 1.1] };
    if (dari.includes("mata") && !adaTangan) throw new Error("Pandangan mata hanya untuk barang di tangan");
    const tenang = async () => { for (let i = 0; i < 90 && pg.tuju; i++) await tik(); }, hasil = [];
    // kadang kanvasnya sudah dikosongkan browser sebelum sempat disalin, jadi diulang di gambar berikutnya
    const ambil = async (label) => { const c = new OffscreenCanvas(sisi, sisi), g = c.getContext("2d", { willReadFrequently: true }), s = Math.min(k.width, k.height); for (let i = 0; i < 20; i++) { g.drawImage(k, (k.width - s) / 2, (k.height - s) / 2, s, s, 0, 0, sisi, sisi); if (g.getImageData(4, 4, 1, 1).data[3]) break; await tik(); } hasil.push([label(), c]); };
    for (const d of dari) {
        pg.berhenti(); w.gerak(saat); pg.orangPertama(d === "mata"); await tenang(); if (d !== "mata") { pg.sudut.x = sudut[d][0]; pg.sudut.y = sudut[d][1]; }
        if (petak === 1 && !efek) { await jeda(12); await ambil(() => d); continue; }
        await jeda(3); let lama = Math.min(4, Math.max(["pukul", "kena"].includes(saat) ? 0.45 : 1.2, ...dipakai)); if (efek) lama = await w.efek(efek); else w.gerak(saat);
        const t0 = performance.now(); for (let i = 0; i < petak; i++) { const t = petak === 1 ? lama / 2 : lama * i / (petak - 1); do await tik(); while ((performance.now() - t0) / 1000 < t); if (d !== "mata") { pg.sudut.x = sudut[d][0]; pg.sudut.y = sudut[d][1]; } await ambil(() => `${d}, ${((performance.now() - t0) / 1000).toFixed(2)} dtk`); }
    }
    pg.berhenti(); const kolom = petak > 1 ? Math.min(4, petak) : Math.min(hasil.length <= 4 ? 2 : 3, hasil.length), baris = Math.ceil(hasil.length / kolom), c = new OffscreenCanvas(kolom * sisi, baris * sisi), g = c.getContext("2d"); g.font = "16px sans-serif"; g.fillStyle = "#f5ede0"; g.fillRect(0, 0, c.width, c.height);
    hasil.forEach(([label, x], i) => { const X = (i % kolom) * sisi, Y = Math.floor(i / kolom) * sisi; g.drawImage(x, X, Y); g.fillStyle = "#2a2018"; g.fillRect(X, Y, g.measureText(label).width + 16, 26); g.fillStyle = "#fff"; g.fillText(label, X + 8, Y + 18); });
    const b = new Uint8Array(await (await c.convertToBlob({ type: "image/jpeg", quality: 0.88 })).arrayBuffer()); let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s);
}
const pilihan = (nilai, daftar, nama) => { if (nilai !== undefined && !daftar.includes(nilai)) throw new Salah(`${nama} "${nilai}" tidak ada. Pilih: ${daftar.join(", ")}`); return nilai; };
const BERKAS = { type: "array", items: { type: "string" }, minItems: 1, description: "Letak lengkap file atau folder di komputer ini. Boleh satu folder berantakan, satu zip, .mcaddon, atau beberapa file lepas" };
const MODEL = { type: "string", description: "Nama model yang dilihat, kalau file-nya berisi beberapa model" }, TEKSTUR = { type: "string", description: "Nama gambar yang dipakai, kalau pilihan otomatisnya salah" };
const letak = (x) => resolve(String(x).replace(/^~(?=$|[\\/])/, homedir()));
const ADDON = { type: "string", description: "Letak lengkap cosmetic_laughtale.mcaddon yang terbaru. File ini hanya dibaca" };
const TIGA = (description) => ({ type: "array", items: { type: "number" }, minItems: 3, maxItems: 3, description });
function kumpulkanAddon(x) { const p = letak(x ?? ""); if (!x || !/\.(mcaddon|mcpack|zip)$/i.test(p) || !existsSync(p) || !statSync(p).isFile()) throw new Salah(`Isi addon dengan letak file .mcaddon. Tidak ada di ${x || "(kosong)"}`); return { jalur: p, nama: basename(p) }; }
const butuhAddon = async (jalan) => { if (!await jalan(() => Boolean(window.sematin.addon()))) throw new Salah(["Addon itu tidak bisa dibaca sebagai Cosmetic Laughtale", ...await jalan(() => window.sematin.pesan())].join(". ")); };
const versi = (v) => Array.isArray(v) ? v.join(".") : v;
const ALAT = {
    panduan: {
        description: `Baca cara kerja Sematin dan aturan membuat model Minecraft Bedrock yang cocok dengannya. Panggil ini SEBELUM membuat model, animasi, atau interaksi.json, dan sebelum memasang ke toko atau server. Mulai dari topik mulai. Topik: ${daftarTopik()}.`,
        inputSchema: { type: "object", properties: { topik: { type: "array", items: { type: "string", enum: topikAda() }, minItems: 1, description: "Satu topik atau lebih. Bawaan: mulai" } }, additionalProperties: false }, tanpaBerkas: true,
        jalan: async (o) => { const t = o.topik?.length ? [...new Set([o.topik].flat())] : ["mulai"]; for (const x of t) pilihan(x, topikAda(), "Topik"); return [{ type: "text", text: `${isiPanduan(t)}\n\nTopik lain: ${topikAda().filter((x) => !t.includes(x)).join(", ") || "sudah semua"}` }]; },
    },
    isi_addon: {
        description: "Lihat isi addon Cosmetic Laughtale: versi, tier dan harga yang biasa dipakai, tempat pakai, dan semua barang yang sudah ada. Pakai sebelum pasang, supaya nama tidak bentrok dan harganya sejalan. Hanya membaca.",
        inputSchema: { type: "object", properties: { addon: ADDON }, required: ["addon"], additionalProperties: false }, tanpaBerkas: true,
        jalan: (o) => denganHalaman([kumpulkanAddon(o.addon)], async (jalan) => {
            await butuhAddon(jalan); const a = await jalan(() => window.sematin.addon());
            return [{ type: "text", text: [`# ${a.nama || "Addon"}`, `Versi BP ${versi(a.versi.bp)}, RP ${versi(a.versi.rp)}. ${a.barang.length} barang.`, `Tempat pakai: ${a.slot.join(", ")}`, "", "## Harga yang biasa dipakai tiap tier", ...Object.entries(a.harga).map(([t, [h, m]]) => `- ${t}: ${m === "gratis" ? "gratis" : `${h} ${m}`}`), "", "## Barang", "| id | Nama | Tempat | Tier | Harga | Dibuat di Sematin |", "|---|---|---|---|---|---|", ...a.barang.map((b) => `| ${b.id} | ${b.nama} | ${b.slot} | ${b.tier || b.koleksi || "event"} | ${b.mata === "gratis" ? "gratis" : `${b.harga} ${b.mata}`} | ${b.milikku ? "ya" : "tidak"} |`)].join("\n") }];
        }, ""),
    },
    pasang: {
        description: "Pasang satu model ke addon Cosmetic Laughtale dan simpan hasilnya sebagai file .mcaddon BARU. Addon asli tidak diubah dan file yang sudah ada tidak pernah ditimpa. Ikon toko dipotret otomatis, nomor versi dinaikkan, lalu hasilnya diperiksa. Pakai hanya kalau pemakai minta barangnya masuk toko, setelah periksa dan lihat beres. Tidak memasang ke dunia atau server.",
        inputSchema: { type: "object", properties: {
            berkas: BERKAS, addon: ADDON, simpan_ke: { type: "string", description: "Letak lengkap file .mcaddon baru yang akan dibuat. Foldernya harus sudah ada, file-nya belum boleh ada" },
            nama: { type: "string", maxLength: 32, description: "Nama barang di toko" }, tier: { type: "string", description: "Id tier, lihat isi_addon. Bawaan: common" }, harga: { type: "integer", minimum: 1, description: "Bawaan: harga yang biasa dipakai tier itu" }, mata: { type: "string", enum: ["koin", "gem", "gratis"] },
            keterangan: { type: "string", maxLength: 160, description: "Satu kalimat, tampil di toko" }, dijual: { type: "boolean", description: "Bawaan: true" },
            tempat: { type: "string", enum: TEMPAT.filter((x) => x !== "tangan"), description: "Bawaan: ditebak dari model" }, geser: TIGA("Geseran tambahan dalam piksel: samping, naik, maju. Positif: ke kiri player, ke atas, ke depan"), ukuran: { type: "number", minimum: 10, maximum: 400, description: "Persen, bawaan 100" }, putar: TIGA("Derajat: miring depan, putar, miring samping"),
            kapan: { type: "object", additionalProperties: { type: "string", enum: ["selalu", ...SAAT, "tidak"] }, description: "Kapan tiap animasi main. Bawaan: ditebak dari namanya" }, gerakan_tambahan: { type: "string", enum: BAWAAN.map((x) => x.id).filter(Boolean), description: "Gerakan siap pakai, tanpa membuat animasi" }, bahan: { type: "string", enum: BAHAN.map((x) => x.id) }, model: MODEL, tekstur: TEKSTUR,
        }, required: ["berkas", "addon", "simpan_ke", "nama"], additionalProperties: false }, menulis: true,
        jalan: (o, file) => {
            const ke = letak(o.simpan_ke); if (!/\.mcaddon$/i.test(ke)) throw new Salah("simpan_ke harus berakhiran .mcaddon"); if (existsSync(ke)) throw new Salah(`${ke} sudah ada. Pakai nama lain, supaya tidak ada yang tertimpa`); if (!existsSync(dirname(ke))) throw new Salah(`Folder ${dirname(ke)} tidak ada`);
            if (typeof o.nama !== "string" || !/[a-z0-9]/i.test(o.nama)) throw new Salah("nama perlu memuat huruf atau angka biasa"); if (file.some((f) => /\.(mcaddon|mcpack|zip)$/i.test(f.nama))) throw new Salah("berkas diisi file modelnya saja, bukan zip atau addon. Addon-nya di isian addon");
            pilihan(o.tempat, TEMPAT.filter((x) => x !== "tangan"), "Tempat"); pilihan(o.mata, ["koin", "gem", "gratis"], "Mata uang"); pilihan(o.bahan, BAHAN.map((x) => x.id), "Bahan"); pilihan(o.gerakan_tambahan, BAWAAN.map((x) => x.id), "Gerakan tambahan"); for (const v of Object.values(o.kapan ?? {})) pilihan(v, ["selalu", ...SAAT, "tidak"], "Waktu");
            for (const n of ["geser", "putar"]) if (o[n] && !(Array.isArray(o[n]) && o[n].length === 3 && o[n].every(Number.isFinite))) throw new Salah(`${n} berisi tiga angka`); for (const [n, m] of [["geser", 16], ["putar", 180]]) if (o[n]?.some((x) => Math.abs(x) > m)) throw new Salah(`${n} antara -${m} dan ${m}, sama dengan slider di web`); if (o.ukuran !== undefined && !(o.ukuran >= 10 && o.ukuran <= 400)) throw new Salah("ukuran antara 10 dan 400"); if (o.harga !== undefined && !(Number.isInteger(o.harga) && o.harga > 0)) throw new Salah("harga berupa angka bulat di atas 0");
            const adaSaat = Object.entries(o.kapan ?? {}).map(([, k]) => k).find((k) => !["selalu", "tidak"].includes(k));
            return denganHalaman([...file, kumpulkanAddon(o.addon)], async (jalan, galat) => {
                await butuhAddon(jalan); const h = await jalan((x) => window.sematin.pasang(x), { model: o.model, tekstur: o.tekstur, tempat: o.tempat, geser: o.geser, putar: o.putar, ukuran: o.ukuran, bahan: o.bahan, bawaan: o.gerakan_tambahan, kapan: o.kapan, nama: o.nama.trim(), keterangan: o.keterangan, dijual: o.dijual, tier: o.tier, harga: o.harga, mata: o.mata }).catch(async (e) => { throw new Salah([e.message, ...await jalan(() => window.sematin.pesan())].join(". ")); });
                const buruk = h.cek.filter((c) => !c.ok); if (buruk.length) throw new Salah(`Tidak disimpan, karena hasilnya belum aman: ${buruk.map((c) => `${c.nama}${c.ket ? ` (${c.ket})` : ""}`).join("; ")}`);
                const data = await jalan(potret, { dari: ["depan", "belakang"], saat: adaSaat ?? "diam", petak: 1, sisi: 480 });
                try { writeFileSync(ke, Buffer.from(h.isi, "base64"), { flag: "wx" }); } catch (e) { throw new Salah(`Gagal menyimpan ke ${ke}: ${e.message}`); }
                const d = h.label, anim = Object.entries(h.kapan).map(([n, k]) => `${n.replace(/^animation\./, "")} = ${k}`);
                return [{ type: "image", data, mimeType: "image/jpeg" }, { type: "text", text: [`${d.nama} (${h.id}) terpasang di ${h.tempat}, tier ${d.tier}, ${d.mata === "gratis" ? "gratis" : `${d.harga} ${d.mata}`}${d.dijual ? "" : ", tidak dijual"}.`, `File baru: ${ke}`, `Versi BP ${versi(h.versi.bp)}, RP ${versi(h.versi.rp)}. ${h.cek.length} dari ${h.cek.length} pemeriksaan lolos.`, anim.length ? `Animasi: ${anim.join(", ")}` : "Tanpa animasi", ...[...new Set([...h.catatan, ...galat])].map((x) => `- ${x}`), "Belum dicoba di Minecraft. Minta pemiliknya membuka file itu di dunia uji, lalu ketik /cosmetic."].join("\n") }];
            }, "");
        },
    },
    periksa: {
        description: "Periksa file model Minecraft Bedrock (geometry atau bbmodel, texture, animasi, partikel, suara, attachable) dan sebutkan apa yang salah: gambar tidak terpasang, tulang animasi yang tidak ada di model, UV keluar, partikel tanpa gambar atau locator, rumus rusak. Hanya membaca, tidak mengubah file. Pakai setelah membuat atau mengubah model.",
        inputSchema: { type: "object", properties: { berkas: BERKAS }, required: ["berkas"], additionalProperties: false },
        jalan: (o, file) => denganHalaman(file, async (jalan, galat) => [{ type: "text", text: tulisLaporan(await jalan(() => window.sematin.laporan()), await jalan(() => window.sematin.pesan()), galat) }]),
    },
    lihat: {
        description: "Lihat model Minecraft Bedrock dipakai atau dipegang player, sebagai gambar. Bisa dari beberapa arah sekaligus, dan bisa sebagai urutan gerakan, misalnya saat memukul atau saat sebuah efek dimainkan. Pakai untuk mengecek hasil buatan sendiri sebelum bilang selesai. Tidak mengubah file. Letak di web ini tiruan, jadi tetap perlu dicek di Minecraft.",
        inputSchema: { type: "object", properties: {
            berkas: BERKAS, dari: { type: "array", items: { type: "string", enum: DARI }, description: "Arah pandang. Kanan dan kiri menurut player-nya. mata berarti pandangan orang pertama, hanya untuk barang di tangan. Bawaan: depan dan belakang" },
            saat: { type: "string", enum: SAAT, description: "Yang sedang dilakukan player. Bawaan: diam" }, urutan: { type: "integer", minimum: 1, maximum: 12, description: "Jumlah gambar berurutan untuk melihat gerakan. Bawaan: 8 untuk pukul, kena, dan efek, selain itu 1" },
            tempat: { type: "string", enum: TEMPAT, description: "Tempat pakai, untuk model yang belum punya attachable" }, tangan: { type: "string", enum: ["kanan", "kiri", "dua"] },
            kapan: { type: "object", additionalProperties: { type: "string", enum: ["selalu", ...SAAT, "tidak"] }, description: "Kapan tiap animasi main, untuk model yang belum punya attachable. Contoh: {\"tebas\": \"pukul\"}" }, efek: { type: "string", description: "Nama efek atau partikel yang dimainkan. Daftarnya ada di alat periksa" }, model: MODEL, tekstur: TEKSTUR,
        }, required: ["berkas"], additionalProperties: false },
        jalan: (o, file) => {
            const dari = o.dari?.length ? [...new Set(o.dari)] : o.efek || ["pukul", "kena"].includes(o.saat) ? ["depan"] : ["depan", "belakang"]; for (const d of dari) pilihan(d, DARI, "Arah"); const saat = pilihan(o.saat, SAAT, "Gerakan") ?? "diam", petak = Math.max(1, Math.min(12, Math.round(Number(o.urutan)) || (o.efek || ["pukul", "kena"].includes(saat) ? 8 : 1)));
            return denganHalaman(file, async (jalan, galat) => {
                await jalan((x) => window.sematin.atur(x), { model: o.model, tempat: o.tempat, tangan: o.tangan, tekstur: o.tekstur, kapan: o.kapan });
                const data = await jalan(potret, { dari, saat, efek: o.efek, petak, sisi: petak > 1 || dari.length > 2 ? 360 : 512 }), l = await jalan(() => window.sematin.laporan()), m = l.model.find((x) => x.nama === l.dipilih) ?? l.model[0];
                const ket = [m && `${m.nama}, dipakai di ${m.tempat || m.jenis}, gambar ${m.tekstur?.nama ?? "BELUM TERPASANG"}`, l.model.length > 1 && `Model lain di file ini: ${l.model.filter((x) => x !== m).map((x) => x.nama).join(", ")}`, ...(m?.catatan ?? []), ...await jalan(() => window.sematin.pesan()), ...galat].filter(Boolean);
                return [{ type: "image", data, mimeType: "image/jpeg" }, { type: "text", text: ket.join("\n") }];
            });
        },
    },
};

// ---------- MCP lewat stdin dan stdout ----------
const PEMBUKA = `Sematin membantu membuat kosmetik Minecraft Bedrock untuk addon Cosmetic Laughtale: melihat model di badan player tanpa membuka game, memeriksa file-nya, dan memasangnya ke toko.
Urutan kerja: panduan (topik mulai, lalu model atau animasi) sebelum membuat file; periksa; lihat dari beberapa arah dan nilai gambarnya; betulkan sampai benar; baru laporkan. Kalau diminta masuk toko: isi_addon, lalu pasang.
Yang sering salah: depan player adalah z negatif dan sisi kanannya x negatif; kepala mulai dari y 24 sampai 32; nama tulang di animasi harus sama dengan di model; model, gambar, dan animasi diberi nama yang sama.
pasang membuat file addon baru dan tidak menyentuh yang asli. Tier dan harga keputusan pemiliknya. Manekin ini tiruan, jadi hasil akhirnya tetap dicoba di Minecraft.
Topik panduan: ${topikAda().join(", ")}.`;
const tulis = (x) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...x })}\n`);
let antre = Promise.resolve();
async function panggil({ name, arguments: isian }) {
    // sebagian AI menulis satu nilai tanpa kurung siku, atau mengirim null untuk yang kosong
    const o = Object.fromEntries(Object.entries(isian ?? {}).filter(([, v]) => v !== null)); for (const n of ["berkas", "dari", "topik"]) if (typeof o[n] === "string") o[n] = [o[n]]; if (typeof o.nama === "number") o.nama = String(o.nama);
    const a = Object.hasOwn(ALAT, name) ? ALAT[name] : null; if (!a) throw Object.assign(new Error(`Alat ${name} tidak ada`), { code: -32602 });
    let habis; const batas = new Promise((_, t) => { habis = setTimeout(() => { browser?.tutup(); t(new Salah("Terlalu lama, jadi dihentikan. Coba folder yang lebih kecil atau urutan yang lebih pendek.")); }, 90000); });
    try { const asing = Object.keys(o).filter((k) => !(k in a.inputSchema.properties)); if (asing.length) throw new Salah(`Isian tidak dikenal: ${asing.join(", ")}`); if (a.tanpaBerkas) return { content: await Promise.race([a.jalan(o), batas]) }; if (!Array.isArray(o.berkas) || !o.berkas.length) throw new Salah("Isi berkas dengan letak file atau folder modelnya"); return { content: await Promise.race([a.jalan(o, kumpulkan(o.berkas)), batas]) }; }
    catch (e) { if (!(e instanceof Salah)) console.error(e); return { content: [{ type: "text", text: e.message }], isError: true }; } finally { clearTimeout(habis); }
}
async function terima(m) {
    if (m.id === undefined || m.method === undefined) return;
    try {
        if (m.method === "initialize") return tulis({ id: m.id, result: { protocolVersion: ["2024-11-05", "2025-03-26", "2025-06-18"].includes(m.params?.protocolVersion) ? m.params.protocolVersion : "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "sematin", version: "1.1.0" }, instructions: PEMBUKA } });
        if (m.method === "ping") return tulis({ id: m.id, result: {} });
        if (m.method === "tools/list") return tulis({ id: m.id, result: { tools: Object.entries(ALAT).map(([name, a]) => ({ name, description: a.description, inputSchema: a.inputSchema, annotations: { readOnlyHint: !a.menulis, ...(a.menulis ? { destructiveHint: false, idempotentHint: false } : {}), openWorldHint: false } })) } });
        if (m.method === "tools/call") { const h = antre.then(() => panggil(m.params ?? {})); antre = h.catch(() => {}); return tulis({ id: m.id, result: await h }); }
        tulis({ id: m.id, error: { code: -32601, message: `${m.method} tidak dikenal` } });
    } catch (e) { tulis({ id: m.id, error: { code: e.code ?? -32603, message: e.message } }); }
}
let sisa = ""; process.stdin.setEncoding("utf8");
process.stdin.on("data", (t) => { sisa += t; let i; while ((i = sisa.indexOf("\n")) >= 0) { const b = sisa.slice(0, i).trim(); sisa = sisa.slice(i + 1); if (!b) continue; let m; try { m = JSON.parse(b); } catch { tulis({ id: null, error: { code: -32700, message: "Bukan JSON" } }); continue; } terima(m); } });
process.stdin.on("end", () => antre.finally(() => { browser?.tutup(); setTimeout(() => process.exit(0), 200); }));
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { browser?.tutup(); setTimeout(() => process.exit(0), 200); });
