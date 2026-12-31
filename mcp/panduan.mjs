// Isi alat panduan. Teksnya diambil dari panduan.html dan js/inti/tetapan.js, jadi AI dan webnya selalu menyebut hal yang sama.
// Yang ditulis di sini hanya yang tidak dibutuhkan pembaca web: aturan file untuk AI yang menulis JSON-nya langsung.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BADAN, BAHAN, BAWAAN, KAPAN, KOTAK, NAMA_TULANG, TEMPAT } from "../js/inti/tetapan.js";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), ".."), BUANG = new Set(["svg", "input", "select", "label", "nav", "script", "style"]), KOSONG = new Set(["input", "br", "meta", "link", "img", "use"]);
const urai = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
/** HTML panduan menjadi teks biasa. Tombol dan contoh interaktif dilewati, karena hanya berguna di layar. */
export function jadiTeks(html) {
    let t = "", lewat = 0, pra = false; const tumpuk = [], baris = () => { if (!t.endsWith("\n")) t += "\n"; };
    for (const [, tutup, nama, atribut, isi] of html.matchAll(/<(\/?)([a-z][a-z0-9]*)([^>]*)>|([^<]+)/g)) {
        if (isi !== undefined) { if (!lewat) t += pra ? urai(isi) : urai(isi).replace(/\s+/g, " ").replace(/^ /, /\s$/.test(t) ? "" : " "); continue; }
        if (tutup) {
            const x = tumpuk.pop(); if (x?.lewat) lewat--; if (lewat) continue;
            if (nama === "pre" || nama === "textarea") { pra = false; baris(); t += "```\n"; } else if (nama === "code" && !pra) t += "`"; else if (nama === "td" || nama === "th") t += " | "; else if (/^(p|li|h\d|tr|div|summary|ol|ul)$/.test(nama)) baris();
            continue;
        }
        const buang = BUANG.has(nama) || nama === "button" && !/class="judul"/.test(atribut) || /class="(tombol|kancing|lanjut|maju|cari)/.test(atribut) || /id="(kerangka|label-coba|cek-nama|ket-tulang|hasil-versi|tak-ketemu|tamat)"/.test(atribut);
        if (KOSONG.has(nama)) { if (nama === "br" && !lewat) baris(); continue; }
        tumpuk.push({ lewat: buang }); if (buang) lewat++; if (lewat) continue;
        if (nama === "pre" || nama === "textarea") { baris(); t += "```\n"; pra = true; } else if (nama === "code" && !pra) t += "`"; else if (nama === "li" && !/class="ruas"/.test(atribut)) { baris(); t += "- "; } else if (nama === "h2") { baris(); t += "\n# "; } else if (nama === "h3") { baris(); t += "\n## "; } else if (nama === "summary") { baris(); t += "\n### "; } else if (/^(p|tr|div|ol|ul)$/.test(nama)) { if (!/- $/.test(t)) baris(); }
    }
    return t.replace(/[ \t]+\n/g, "\n").replace(/ \|\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
const bagian = (id) => {
    const h = readFileSync(join(AKAR, "panduan.html"), "utf8"), awal = h.search(new RegExp(`<(section|li)[^>]* id="${id}"`)); if (awal < 0) throw new Error(`Bagian ${id} tidak ada di panduan.html`);
    const nama = /^<(\w+)/.exec(h.slice(awal))[1]; let d = 0;
    for (const m of h.slice(awal).matchAll(new RegExp(`<(/?)${nama}\\b[^>]*>`, "g"))) { d += m[1] ? -1 : 1; if (!d) return jadiTeks(h.slice(awal, awal + m.index + m[0].length)); }
    throw new Error(`Bagian ${id} tidak ditutup`);
};
const berkas = (n) => join(AKAR, "berkas", n), json = (x) => `\`\`\`json\n${JSON.stringify(x, null, 1).replace(/\n\s*(-?[\d.]+,?)(?=\n)/g, " $1").replace(/(\d)\n\s*\]/g, "$1 ]")}\n\`\`\``;

export const CONTOH_GEO = { format_version: "1.12.0", "minecraft:geometry": [{ description: { identifier: "geometry.topi", texture_width: 64, texture_height: 64 }, bones: [
    { name: "head", pivot: [0, 24, 0] },
    { name: "topi", parent: "head", pivot: [0, 32, 0], cubes: [{ origin: [-6, 31, -6], size: [12, 1, 12], uv: [0, 0] }, { origin: [-4, 32, -4], size: [8, 5, 8], uv: [0, 16] }] },
    { name: "bulu", parent: "topi", pivot: [4, 33, 0], cubes: [{ origin: [4, 33, -1], size: [1, 6, 2], uv: [40, 16] }] },
] }] };
export const CONTOH_ANIM = { format_version: "1.8.0", animations: {
    "animation.topi.diam": { loop: true, animation_length: 2, bones: { bulu: { rotation: { "0.0": [0, 0, 0], "1.0": [0, 0, -8], "2.0": [0, 0, 0] } } } },
    "animation.topi.jalan": { loop: true, animation_length: 0.8, bones: { bulu: { rotation: [0, 0, "math.sin(query.anim_time * 450.0) * 12.0"] } } },
} };

const modelAI = () => `# Aturan file model, untuk yang menulis JSON-nya langsung

- Satuan 1 = satu piksel skin, 16 = satu block. Titik nol ada di lantai, di antara kedua kaki.
- Sumbu x negatif = sisi kanan player, x positif = sisi kirinya. y ke atas. z negatif = depan, z positif = punggung.
- \`origin\` adalah sudut terkecil kubus, \`size\` ukurannya. \`rotation\` dalam derajat, berputar di \`pivot\`.
- \`uv\` boleh \`[u, v]\` (box UV) atau per sisi: \`{ "north": { "uv": [0, 0], "uv_size": [8, 8] } }\` untuk north, south, east, west, up, down. North adalah depan.
- Box UV memakai kotak selebar 2 x (lebar + dalam) dan setinggi dalam + tinggi. Jangan sampai saling menimpa atau keluar dari gambar.
- \`texture_width\` dan \`texture_height\` harus sebanding dengan ukuran PNG.
- Supaya langsung menempel, tulis tulang badan dengan titik putar di bawah ini, lalu jadikan induk tulang barangmu. Tanpa itu, model dianggap lepas dan ditempelkan otomatis.
- Jangan memberi nama tulang barangmu sama dengan tulang badan. Mesh di .bbmodel tidak terbawa, pakai kubus.
- Lebih dari 600 kubus atau gambar di atas 1024 piksel membuat HP berat.

| Tulang | Bagian | Titik putar | Kotak badan: dari | ukuran |
|---|---|---|---|---|
${KOTAK.map(([n, o, s]) => `| ${n} | ${NAMA_TULANG[n]} | ${BADAN[n].pivot.join(", ")} | ${o.join(", ")} | ${s.join(", ")} |`).join("\n")}

Contoh topi kecil yang benar, simpan sebagai \`topi.geo.json\` bersama \`topi.png\` 64x64:

${json(CONTOH_GEO)}

File contoh lengkap di komputer ini:
- Model jadi: ${berkas("contoh.geo.json")}, ${berkas("contoh.png")}, ${berkas("contoh.animation.json")}
- Template Blockbench berisi badan player: ${berkas("template-sematin.bbmodel")}`;
const animasiAI = () => `# Aturan file animasi

- \`rotation\` dalam derajat, \`position\` dalam piksel, \`scale\` pengali. Nilainya angka tetap, rumus Molang, atau kunci waktu dalam detik.
- Nama tulang harus sama persis dengan di model. Gerakkan tulang barangmu, bukan tulang badan seperti \`head\`.
- Animasi berulang diberi \`"loop": true\`, dan kunci pertama sama dengan kunci terakhir supaya tidak tersentak.
- Animasi saat memukul dan kena pukul jangan berulang. Sekitar 0,3 sampai 0,5 detik.
- Rumus yang aman: \`query.anim_time\`, \`query.life_time\`, \`query.modified_move_speed\`, \`query.modified_distance_moved\`. \`math.sin\` memakai derajat.
- Beri nama menurut waktunya, misalnya \`animation.topi.jalan\`, supaya langsung tertebak.

${json(CONTOH_ANIM)}

| kapan | Artinya |
|---|---|
${KAPAN.map((k) => `| ${k.id} | ${k.nama}${{ tetap: ", main terus", gerak: ", bergantian dengan gerakan lain", reaksi: ", sekali main" }[k.lapis] ?? ""} |`).join("\n")}

Tanpa membuat animasi, alat pasang punya \`gerakan_tambahan\`: ${BAWAAN.filter((x) => x.id).map((x) => `${x.id} (${x.nama.toLowerCase()})`).join(", ")}.`;
const tempatAI = () => `# Tempat pakai

| tempat | Nama | Biasanya untuk | Menempel ke | Titik tempel (x, y, z) |
|---|---|---|---|---|
${TEMPAT.map((t) => `| ${t.id} | ${t.nama} | ${t.ket.toLowerCase()} | ${t.tulang} | ${t.sasaran.join(", ")} |`).join("\n")}

Bahan: ${BAHAN.map((x) => `${x.id} (${x.ket.toLowerCase()})`).join(", ")}.
Barang di badan sebaiknya berjarak sedikitnya 0,25 dari kotak badan, supaya tidak tembus lapisan luar skin.`;
const interaksiAI = `# Batas interaksi.json

- Paling banyak 40 efek, dan 400 langkah tiap efek. \`detik\` dan \`lama\` paling lama 30.
- \`letak\`, \`ke\`, dan \`sasaran\` antara -32 dan 32 block: kanan, atas, depan dari kaki player.
- \`gerakan\`: diam, jalan, lari, jongkok, udara, terbang, pukul, kena, renang, tidur, naik.
- Tiap langkah berisi satu jenis saja. Nama entity, partikel, dan suara harus sama dengan identifier di file-nya.
- Setelah ditulis, pakai \`periksa\` untuk melihat langkah yang tidak terbaca, lalu \`lihat\` dengan \`efek\` berisi nama efeknya.`;
const kerjaAI = `# Cara kerja yang disarankan

1. Baca topik \`model\`, dan \`animasi\` kalau ada gerakannya.
2. Buat file dengan nama yang sama: \`topi.geo.json\`, \`topi.png\`, \`topi.animation.json\`.
3. \`periksa\` folder itu. Betulkan semua yang ada di "Perlu dicek".
4. \`lihat\` dari depan, belakang, kanan, dan kiri. Lihat gambarnya sungguh-sungguh: apakah tembus badan, melayang, terbalik, atau gambarnya salah tempat.
5. Kalau ada animasi, \`lihat\` dengan \`saat\` dan \`urutan\` 6 sampai 8.
6. Ulangi sampai benar, baru laporkan dengan menyebut apa yang sudah dan belum dicek.
7. Diminta masuk toko? \`isi_addon\` untuk melihat tier, harga, dan nama yang sudah ada, lalu \`pasang\`. Hasilnya file addon baru, aslinya tidak berubah. Tier bisa bertambah kapan saja, jadi pakai daftar dari \`isi_addon\`. Tanyakan tier dan harganya kalau belum disebut.
8. Pemasangan ke dunia atau server dilakukan pemiliknya, atau atas permintaannya. Manekin ini tiruan, jadi minta dicoba di dunia uji.

Sematin untuk addon Cosmetic Laughtale. Partikel, suara, dan senjata bisa dilihat, tetapi belum bisa dipasang ke toko.
Versi web untuk manusia: https://zeonplay.github.io/sematin/ dan https://zeonplay.github.io/sematin/panduan.html`;

const TOPIK = {
    mulai: ["urutan kerja yang disarankan, baca ini dulu", () => kerjaAI],
    model: ["tulang, sumbu, UV, contoh geometry, cara di Blockbench", () => `${modelAI()}\n\n${bagian("buat")}\n\n${bagian("ekspor")}`],
    tempat: ["13 tempat pakai, titik tempel, bahan", () => `${tempatAI()}\n\n${bagian("tempat")}`],
    animasi: ["aturan animasi, rumus, dan kapan mainnya", () => `${animasiAI()}\n\n${bagian("gerak")}`],
    interaksi: ["zip untuk pembeli dan format interaksi.json", () => `${interaksiAI}\n${bagian("pesanan")}`],
    toko: ["label, tier, harga, memasang ke addon, membuka di Minecraft", () => `${bagian("toko")}\n\n${bagian("minecraft")}`],
    server: ["memasang addon di server", () => bagian("server")],
    masalah: ["yang sering salah, obatnya, dan batas Sematin", () => bagian("tanya")],
};
export const topikAda = () => Object.keys(TOPIK);
export const daftarTopik = () => topikAda().map((t) => `${t}: ${TOPIK[t][0]}`).join("; ");
export const isiPanduan = (topik) => topik.map((t) => TOPIK[t][1]()).join("\n\n---\n\n");
