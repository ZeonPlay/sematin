// Tampilan. Semua pekerjaan berat dititipkan ke pekerja.js, manekin dimuat belakangan.
import { BADAN, BAHAN, BAWAAN, JANGKAR, KAPAN, NAMA_TULANG, TEMPAT } from "./inti/tetapan.js?v=920cbe04";
import { jadiId } from "./inti/json.js?v=920cbe04";
import { batang, cocokTekstur, mirip, tebakKapan } from "./inti/model.js?v=920cbe04";
import { Paket } from "./inti/asli.js?v=920cbe04";
import { TITIK, buatPesanan } from "./pesanan.js?v=920cbe04";
import { bacaPng } from "./inti/png.js?v=920cbe04";
import { ambil, ambilSkin, simpan as simpanLokal, simpanSkin } from "./simpanan.js?v=920cbe04";

const $ = (s) => document.querySelector(s);
/** @param {string} t @param {Record<string,any>} [p] @param {...any} isi */
function el(t, p = {}, ...isi) {
    const e = document.createElement(t);
    for (const [k, v] of Object.entries(p)) {
        if (v === undefined || v === null || v === false) continue;
        if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k in e && !k.includes("-") && k !== "list") e[k] = v; else e.setAttribute(k, v === true ? "" : v);
    }
    e.append(...isi.flat(3).filter((x) => x !== null && x !== undefined && x !== false && x !== ""));
    return e;
}
/** Terisi hanya di versi satu file (sematin-offline.html): isi pekerja dan berkas contoh, supaya tidak ada yang diambil dari luar. */
const SATU = globalThis.SEMATIN_SATU;
async function berkas(n) {
    if (SATU) return new Blob([Uint8Array.from(atob(SATU.berkas[n]), (c) => c.charCodeAt(0))]);
    const r = await fetch(`berkas/${n}`); if (!r.ok) throw new Error("Contohnya gagal dimuat, coba muat ulang halaman ini"); return r.blob();
}
function ik(n) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use"); s.setAttribute("class", "ik"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", SATU ? `#ik-${n}` : `ikon.svg?v=920cbe04#${n}`); s.append(u); return s; }
const tombol = (teks, onclick, kelas = "", ikon) => el("button", { type: "button", className: `tombol ${kelas}`, onclick }, ikon && ik(ikon), teks);
const ribu = (n) => Number(n).toLocaleString("id-ID");
const versiTeks = (v) => Array.isArray(v) ? v.join(".") : String(v);

const TIER = [["common", "Common", "§f"], ["uncommon", "Uncommon", "§a"], ["rare", "Rare", "§9"], ["epic", "Epic", "§5"], ["legendary", "Legendary", "§6"], ["mythic", "Mythic", "§d"], ["secret", "Secret", "§c"]].map(([id, nama, warna]) => ({ id, nama, warna }));
const HARGA = { common: [2500, "koin"], uncommon: [5000, "koin"], rare: [10000, "koin"], epic: [20, "gem"], legendary: [40, "gem"], mythic: [80, "gem"] };
const WARNA = { "§f": "#fff", "§a": "#55ff55", "§9": "#8c8cff", "§5": "#e06be0", "§6": "#ffaa00", "§d": "#ff7bff", "§c": "#ff6b6b", "§u": "#c78bff" };

const S = { peta: {}, sumber: { deskripsi: [], rc: {}, kontrol: {}, partikel: {} }, semuaAnim: new Map(), paket: null, petaPartikel: new Map(), addon: null, barang: [], aktif: 0, langkah: 1, tekstur: [], anim: [], hasil: null, belumUnduh: false, naik: true, lalu: null, sibuk: false };
const kini = () => S.barang[S.aktif];

// ---------- pekerja ----------
let nomor = 0, pekerja;
const tunggu = new Map();
function nyalakan() {
    pekerja = SATU ? new Worker(URL.createObjectURL(new Blob([SATU.pekerja], { type: "text/javascript" }))) : new Worker(new URL("./pekerja.js?v=920cbe04", import.meta.url), { type: "module" });
    pekerja.onmessage = ({ data: d }) => {
        const t = tunggu.get(d.n); if (!t) return;
        if (d.lapor) return proses(...d.lapor);
        tunggu.delete(d.n); if (!tunggu.size) proses();
        if (d.galat) t.tidak(Object.assign(new Error(d.galat.pesan), { saran: d.galat.saran })); else t.ya(d.hasil);
    };
    pekerja.onerror = () => { for (const t of tunggu.values()) t.tidak(Object.assign(new Error("Browser ini tidak bisa menjalankan Sematin"), { saran: "Perbarui browsernya, atau pakai Chrome, Edge, atau Firefox terbaru." })); tunggu.clear(); proses(); };
}
const kerja = (apa, arg) => new Promise((ya, tidak) => { const n = ++nomor; tunggu.set(n, { ya, tidak }); pekerja.postMessage({ n, apa, arg }); });
let tunda;
function proses(teks, n, t) {
    const p = $("#proses");
    if (!teks) { clearTimeout(tunda); tunda = 0; p.hidden = true; return; }
    p.firstChild.textContent = t > 1 ? `${teks}, ${ribu(n)} dari ${ribu(t)}` : teks;
    p.querySelector("b").style.transform = `scaleX(${t > 1 ? n / t : 0.4})`;
    if (p.hidden && !tunda) tunda = setTimeout(() => { p.hidden = false; }, 150);
}

// ---------- kabar ----------
function kabar(teks, saran = "", baik = false) {
    const k = el("div", { className: `kabar${baik ? " baik" : ""}` }, ik(baik ? "check" : "triangle-alert"), el("div", {}, el("p", {}, teks), saran && el("p", {}, saran)), el("button", { type: "button", "aria-label": "Tutup pesan", onclick: () => k.remove() }, ik("x")));
    $("#pesan").append(k);
    while ($("#pesan").children.length > 4) $("#pesan").firstChild.remove();
    if (baik) setTimeout(() => k.remove(), 6000); else k.scrollIntoView({ block: "nearest" });
}
/** Jalankan sesuatu yang bisa gagal; galatnya selalu sampai ke pemakai. */
async function aman(f) { try { return await f(); } catch (e) { console.error(e); kabar(e.message, e.saran ?? ""); return undefined; } }

// ---------- manekin ----------
let panggung = null, gagalPanggung = false, giliran = 0, jamSusun;
const gambarSiap = (async () => {
    await new Promise((r) => (window.requestIdleCallback ?? setTimeout)(r));
    await document.fonts.load("600 32px Bricolage").catch(() => {});
    try {
        const { Panggung } = await import("./panggung.js?v=920cbe04");
        panggung = new Panggung($("#kanvas")); panggung.cari = cariPartikel; panggung.partikel.daftar = (id) => S.sumber.partikel[id]; if (S.pesanan) panggung.pameran(true); $("#kanvas").classList.add("ada"); $("#siap").hidden = true; window.panggung = panggung;
    } catch (e) { console.error(e); gagalPanggung = true; $("#siap").textContent = "Manekin 3D tidak bisa tampil di browser ini. Pemasangan tetap bisa dilanjutkan."; }
})();
/** Cara main barang ini di resource pack asalnya, kalau ikut dimasukkan. asli: ada gerakan atau gambar bergerak yang bisa ditiru. */
function dariPaket(b) {
    if (b.paketDari === S.paket && b.paketGeo === b.pilihGeo && b.paketSlot === b.data.slot) return b.paket;
    const g = b.geo[b.pilihGeo], pemain = S.paket?.untuk(g.id, b.data.slot, b.idPaket) ?? null;
    Object.assign(b, { paketDari: S.paket, paketGeo: b.pilihGeo, paketSlot: b.data.slot, lapisan: null });
    return b.paket = pemain && { pemain, asli: !pemain.hanyaRumus && pemain.bergerak(new Set(g.bones.map((x) => x.name.toLowerCase()))), gerakkan: pemain.hanyaRumus ? [] : pemain.tulang() };
}
const lihatAsli = (b) => Boolean(b && dariPaket(b)?.asli && b.lihatAsli !== false);
const jalurTexture = (t) => `/${t.jalur}`.toLowerCase().replace(/\.\w+$/, "");
async function isiPx(t) { t.px ??= (await bacaPng(t.png)).px; return t; }
/** Texture partikel dimuat waktu pertama dibutuhkan. */
const cariPartikel = (jalur) => { const k = String(jalur).toLowerCase(); let t = S.petaPartikel.get(k); if (t === undefined) { t = S.tekstur.find((x) => jalurTexture(x).endsWith(`/${k}`)) ?? (S.pesanan && !/^textures\/particle\/(particles|flame_atlas|campfire_smoke)$/.test(k) ? S.tekstur.find((x) => jalurTexture(x).split("/").pop() === k.split("/").pop()) : null) ?? (S.pesanan ? TITIK : null); S.petaPartikel.set(k, t); if (t && !t.px) isiPx(t).catch(() => {}); } return t; };
/** Lapisan gambar dari render controller. Texture atau bahan yang dipilih sendiri selalu menang. */
async function lapisanAsli(b) {
    const kunci = `${S.tekstur.indexOf(b.tekstur)}|${b.teksturDipilih}|${b.bahanDipilih && b.bahan}`;
    if (b.lapisan?.kunci === kunci) return b.lapisan.isi;
    const isi = await isiLapisan(b.paket.pemain, b);
    b.lapisan = { kunci, isi }; return isi;
}
async function isiLapisan(pemain, b) {
    const isi = [];
    for (const l of pemain?.lapisan() ?? []) {
        const g = b.teksturDipilih ? [] : l.jalur.map((j) => j && S.tekstur.find((t) => jalurTexture(t).endsWith(`/${j.toLowerCase()}`)));
        const lengkap = g.length > 0 && g.every(Boolean); if (!lengkap && !b.tekstur) continue; for (const t of lengkap ? g : [b.tekstur]) await isiPx(t);
        isi.push({ ...l, gambar: lengkap ? g : [b.tekstur], nomor: lengkap ? l.nomor : null, ...(b.bahanDipilih ? { paksa: b.bahan, tanda: b.tekstur.nyala } : {}) });
    }
    // model tanpa render controller: gambarnya dipakai apa adanya
    if (!isi.length && b.tekstur) isi.push({ syarat: () => 1, bahan: [], tampak: [], uv: null, kilau: null, terang: false, gambar: [await isiPx(b.tekstur)], nomor: null, paksa: b.bahan, tanda: b.tekstur.nyala });
    return isi;
}
const opsi = (b) => ({ id: b.data.id || "barang", tempat: b.tempat, mode: b.mode, tulang: b.tulang, geser: [b.dasar[0] + b.geser[0], b.dasar[1] + b.geser[1], b.dasar[2] - b.geser[2]], skala: b.skala, putar: b.putar, bawaan: b.bawaan, kapan: b.kapan });
function perbarui(segera) { clearTimeout(jamSusun); return new Promise((r) => { jamSusun = setTimeout(() => r(susunUlang()), segera ? 0 : 60); }); }
/** Untuk slider: barang di manekin langsung ikut, hitungan lengkapnya menyusul setelah slidernya diam. */
function geserkan(b) { panggung?.letakkan(opsi(b), true); clearTimeout(jamSusun); jamSusun = setTimeout(susunUlang, 300); }
/** Semua yang dibutuhkan panggung untuk satu barang di badan. */
async function rakit(b) {
    const paket = dariPaket(b), asli = lihatAsli(b), h = await kerja("susun", { geo: b.geo[b.pilihGeo], anim: b.anim, opsi: asli ? { ...opsi(b), gerakkan: paket.gerakkan } : opsi(b) }), t = b.tekstur; if (t) await isiPx(t);
    return { h, gambar: t, bahan: b.bahan, bertanda: t?.nyala, paket: paket && { pemain: paket.pemain, asli, lapisan: asli && t ? await lapisanAsli(b) : null, cari: cariPartikel } };
}
async function susunUlang() {
    const dipilih = kini(), g = ++giliran; let b = dipilih;
    await gambarSiap;
    if (S.pesanan) pesanan.siapkan();
    if (!b) { $("#tanpa").hidden = true; panggung?.pasang(null); if (S.pesanan) tulisGerakan(); return; }
    if (S.pesanan && !(b = await pesanan.tampil(b))) { if (g === giliran) { $("#tanpa").hidden = true; tulisGerakan(); } return; }
    if (g !== giliran) return;
    let x; try { x = await rakit(b); } catch (e) { b.galat = e.message; kabar(e.message, e.saran); return; }
    if (g !== giliran || dipilih !== kini()) return;
    const { h, gambar: t, paket } = x, asli = Boolean(paket?.asli); b.susunan = h; b.galat = "";
    const hanya = asli && paket.pemain.saat; $("#tanpa").hidden = Boolean(t) && !hanya; $("#tanpa").textContent = t && hanya ? `Di game ini hanya muncul saat ${NAMA_COBA[hanya].toLowerCase()}` : b.calon?.length ? S.pesanan ? "Baru bentuknya, pilih gambarnya di bawah" : "Baru bentuknya, pilih gambarnya di langkah 1" : "Baru bentuknya, gambarnya (PNG) belum dimasukkan";
    // barang yang hanya muncul di satu keadaan langsung diperlihatkan di situ, lalu dikembalikan waktu pindah barang
    if (S.tampil !== b) { if (hanya) { S.pinjam = true; coba = hanya; panggung?.main(hanya); } else if (S.pinjam) { S.pinjam = false; coba = "diam"; panggung?.main(coba); } S.tampil = b; }
    try { panggung?.pasang(h, t, b.bahan, t?.nyala, paket); panggung?.letakkan(opsi(b)); } catch (e) { console.error(e); kabar(`Pratinjau ${b.data.nama || b.berkas} gagal tampil`, "Barangnya tetap bisa dipasang."); }
    tulisGerakan(); tulisCatatan();
}
const BELAKANG = ["punggung", "sayap", "pita", "ekor"];
async function potret(b) {
    if (b.ikonSendiri) return;
    await gambarSiap;
    if (b.tekstur && panggung?.item) b.ikon = await panggung.ikon(BELAKANG.includes(b.tempat));
    else if (b.tekstur) { const c = new OffscreenCanvas(64, 64), x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(await createImageBitmap(new Blob([b.tekstur.png])), 0, 0, 64, 64); b.ikon = new Uint8Array(await (await c.convertToBlob()).arrayBuffer()); }
}
const COBA = ["diam", "jalan", "lari", "jongkok", "udara", "terbang", "pukul", "kena"], NAMA_COBA = { diam: "Diam", jalan: "Jalan", lari: "Lari", jongkok: "Jongkok", udara: "Lompat", terbang: "Elytra", pukul: "Memukul", kena: "Kena pukul", renang: "Renang", tidur: "Tidur", naik: "Naik" };
let coba = "diam";
function tulisGerakan() {
    const ekstra = Object.keys(kini()?.susunan?.keadaan ?? {}).filter((k) => !COBA.includes(k));
    $("#gerakan").replaceChildren(...[...COBA, ...ekstra].map((k) => el("button", { type: "button", "aria-pressed": String(k === coba), onclick: () => { if (S.pesanan && pesanan.saat(k)) { coba = "diam"; return tulisGerakan(); } coba = k; panggung?.main(k); tulisGerakan(); } }, NAMA_COBA[k])));
}
let belakang = false;
function hadap(b) { belakang = b; panggung?.hadap(b); $("#balik span").textContent = b ? "Lihat depan" : "Lihat belakang"; }
$("#balik").onclick = () => hadap(!belakang);
// skin pratinjau: hanya untuk melihat, tidak ikut masuk ke addon
let skin = null;
/** Lengan ramping (3 piksel) menyisakan dua kolom kosong di tiap lengan. Sebagian boleh terisi, karena ada yang menaruh gambar lain di situ. */
function tebakRamping(g) {
    if (g.width !== g.height) return false;
    const s = g.width / 64, x = new OffscreenCanvas(g.width, g.height).getContext("2d");
    x.drawImage(g, 0, 0);
    let kosong = 0, semua = 0;
    for (const [a, b] of [[54, 20], [46, 52]]) { const d = x.getImageData(a * s, b * s, 2 * s, 12 * s).data; for (let i = 3; i < d.length; i += 4) { semua++; if (!d[i]) kosong++; } }
    return kosong > semua / 2;
}
async function pakaiSkin(isi, ramping) {
    let g; try { g = await createImageBitmap(new Blob([isi])); } catch { throw Object.assign(new Error("File skin itu tidak bisa dibuka"), { saran: "Pakai skin PNG 64×64." }); }
    if (g.width !== g.height && g.width !== g.height * 2 || g.width % 64) throw Object.assign(new Error(`Ukuran skin ${g.width}×${g.height} tidak dikenal`), { saran: "Pakai skin PNG 64×64." });
    skin = { isi, ramping: ramping ?? tebakRamping(g) };
    await gambarSiap; panggung?.skin(g, skin.ramping); tulisSkin(); simpanSkin(skin);
}
function tulisSkin() { $("#teks-skin").textContent = skin ? "Ganti skin" : "Pakai skin-mu"; $("#ramping").hidden = $("#lepas-skin").hidden = !skin; $("#ramping").setAttribute("aria-pressed", String(Boolean(skin?.ramping))); }
$("#skin").onchange = (e) => aman(async () => { const f = e.target.files[0]; if (!f) return; const isi = await f.arrayBuffer(); e.target.value = ""; await pakaiSkin(isi); });
$("#ramping").onclick = () => aman(() => pakaiSkin(skin.isi, !skin.ramping));
$("#lepas-skin").onclick = () => { skin = null; panggung?.manekin(); tulisSkin(); simpanSkin(null); };
ambilSkin().then((s) => s?.isi && pakaiSkin(s.isi, s.ramping)).catch(() => {});

// ---------- menerima file ----------
async function terima(file) {
    if (!file.length || S.sibuk) return;
    S.sibuk = true;
    try {
        if (!S.pesanan && file.length === 1 && /\.zip$/i.test(file[0].nama) && await kerja("intip", { file: file[0] })) { location.hash = "lihat"; pesanan.buka(); }
        if (S.pesanan) { file = await pesanan.bongkar(file); gambar(); }
        const adaAddon = !S.pesanan && file.some((f) => /\.(mcaddon|mcpack|zip|mcworld)$/i.test(f.nama) || /(^|\/)manifest\.json$/i.test(f.nama));
        if (adaAddon && S.belumUnduh && !confirm("Addon sebelumnya belum diunduh. Tetap ganti?")) return;
        const dariFolder = file.some((f) => f.nama.includes("/"));
        proses("Membaca file", 0, 1);
        const h = await kerja("kenali", { file, longgar: Boolean(S.pesanan) });
        if (S.pesanan) h.model = h.model.flatMap((m) => m.geo.length > 1 ? m.geo.map((g) => ({ ...m, nama: g.id.replace(/^geometry\./, ""), geo: [g] })) : [m]);
        // folder proyek berisi .bbmodel dan hasil ekspornya: itu model yang sama, jadi cukup hasil ekspornya
        if (S.pesanan) { const bb = (m) => /\.bbmodel$/i.test(m.nama), jadi = h.model.filter((m) => !bb(m)); h.model = h.model.filter((m) => !bb(m) || !jadi.some((x) => x.geo[0].id.toLowerCase() === m.geo[0].id.toLowerCase() || batang(x.nama) === batang(m.nama))); }
        if (h.addon) { S.addon = h.addon; S.hasil = null; S.belumUnduh = false; for (const b of S.barang) { b.terpasang = null; segarkanLabel(b); } }
        catatPaket(h);
        const lama = S.barang.length;
        S.tekstur.push(...h.tekstur);
        if (h.tekstur.length < 5) for (const t of h.tekstur) if (t.awas) kabar(`${t.nama}: ${t.awas.toLowerCase()}`);
        for (const m of h.model) await tambahModel(m);
        const sasaran = S.barang.slice(lama).length ? S.barang.slice(lama) : S.barang;
        // namanya tidak nyambung: lihat tulang yang digerakkannya, paling sedikit separuhnya ada di model itu
        const setulang = (a) => {
            const t = [...new Set(a.anim.flatMap((x) => Object.keys(x.isi?.bones ?? {})).map((n) => n.toLowerCase()))]; if (!t.length) return null;
            const n = sasaran.map((b) => { const ada = new Set(b.geo[b.pilihGeo].bones.map((x) => x.name.toLowerCase())); return [t.filter((x) => ada.has(x)).length / t.length, b]; }).sort((x, y) => y[0] - x[0]);
            return n[0]?.[0] >= 0.5 && !(n[1]?.[0] === n[0][0]) ? n[0][1] : null;
        };
        for (const a of h.anim) {
            const cocok = S.barang.length === 1 ? S.barang[0] : [...sasaran].sort((x, y) => mirip(y.berkas, a.nama) - mirip(x.berkas, a.nama))[0];
            const tulang = S.barang.length > 1 && !(cocok && mirip(cocok.berkas, a.nama)) ? setulang(a) : null; if (tulang) { tambahAnim(tulang, a); continue; }
            if (cocok && (S.barang.length === 1 || mirip(cocok.berkas, a.nama))) tambahAnim(cocok, a); else if (kini() && !h.model.length) tambahAnim(kini(), a); else S.anim.push(a);
        }
        if (h.model.length) { S.aktif = lama; for (const a of S.anim.splice(0)) tambahAnim(kini(), a); }
        Object.assign(S.peta, h.peta);
        if (h.tekstur.length || h.model.length) await pasangkanTexture(h.model.length > 0, h.tekstur);
        if (S.pesanan) {
            if (!h.model.length && !pesanan.adaIsi(h)) throw Object.assign(new Error("Tidak ada model di dalam zip itu"), { saran: "Pilih zip pesanan yang kamu terima, tanpa diubah." });
            await pesanan.susun(h); hadap(kini()?.jenis === "pakai" && !S.pesanan.bersama && BELAKANG.includes(kini().mentah?.tempat ?? kini().tempat)); gambar(); await perbarui(true); return;
        }
        const kurang = S.barang.filter((b) => !b.tekstur);
        if (h.model.length && kurang.length && !S.tekstur.length) kabar("Yang masuk baru bentuk modelnya, belum ada gambarnya", dariFolder ? "Pilih folder di atasnya, yang berisi folder models dan textures sekaligus. Texturenya dipasangkan sendiri, dan animasinya ikut main." : "Masukkan juga file PNG-nya. Namanya boleh beda, nanti dicocokkan sendiri.");
        else if (S.barang.length > 1 && kurang.length && (h.model.length || h.tekstur.length)) kabar(`${kurang.length} model belum ketemu texturenya: ${kurang.slice(0, 4).map((b) => b.data.nama || b.berkas).join(", ")}${kurang.length > 4 ? ", dan lainnya" : ""}`, "Buka modelnya (tombol bergaris putus-putus), lalu pilih gambarnya di langkah 1.");
        const lewat = h.lewat.filter((x) => x.saran || !h.model.length && !h.tekstur.length && !h.anim.length && !h.addon);
        const muat = lewat.length > 4 ? 3 : 4;
        for (const x of lewat.slice(0, muat)) kabar(x.saran ? x.sebab : `${x.nama} ${x.sebab}`, x.saran);
        if (lewat.length > muat) kabar(`${lewat.length - muat} file lain juga dilewati`);
        if (h.model.length) { S.langkah = 1; S.hasil = null; hadap(BELAKANG.includes(kini().tempat)); }
        if (h.addon && !h.model.length) kabar(`Addon terbaca, ${h.addon.barang.length} barang di dalamnya`, "", true);
        gambar(); await perbarui(true);
    } catch (e) { console.error(e); kabar(e.message, e.saran ?? ""); } finally { S.sibuk = false; if (!tunggu.size) proses(); }
}

/** Kumpulkan rumus, animation controller, dan partikel dari resource pack yang dimasukkan, untuk pratinjau. */
function catatPaket(h) {
    const p = h.paket, s = S.sumber; S.petaPartikel = new Map();
    for (const a of h.anim) for (const x of a.anim) S.semuaAnim.set(x.nama, x.isi);
    if (p) { s.deskripsi.unshift(...p.deskripsi); for (const k of ["rc", "kontrol", "partikel"]) Object.assign(s[k], p[k]); }
    if (h.rumus) S.rumus = h.rumus;
    if (h.rumus || h.anim.length || p?.deskripsi.length || p && Object.keys({ ...p.rc, ...p.kontrol }).length) S.paket = s.deskripsi.length || S.rumus ? new Paket({ ...s, deskripsi: [...s.deskripsi, ...(S.rumus ? [S.rumus] : [])] }, S.semuaAnim) : null;
}
/** Pasangkan texture ke model: dari isi resource pack, nama, letak UV, lalu nama yang mirip. Yang ragu dibiarkan supaya dipilih sendiri. */
async function pasangkanTexture(adaModel, baru) {
    const jalur = (t) => `/${t.jalur}`.toLowerCase().replace(/\.\w+$/, ""), pakai = (b, t, asal) => { pakaiTekstur(b, t); b.asalTekstur = asal; b.calon = []; };
    const satu = S.barang.length === 1, perlu = S.barang.filter((b) => !b.teksturDipilih && (!b.tekstur || b.asalTekstur === "mirip" || !adaModel && satu && baru.length === 1));
    const nilai = (b, min) => S.tekstur.map((t) => [cocokTekstur(b.berkas, b.geo[b.pilihGeo], t), t]).filter(([n, t]) => n > 0 && mirip(b.berkas, t.nama) >= min).sort((x, y) => y[0] - x[0])[0]?.[1];
    const sisa = [];
    for (const b of perlu) {
        if (!adaModel && satu && baru.length === 1) { pakai(b, baru[0], "nama"); continue; }
        const daftar = (S.peta[`${b.geo[b.pilihGeo].id}`.toLowerCase()] ?? []).map((p) => S.tekstur.find((t) => jalur(t).endsWith(`/${p.toLowerCase()}`))).filter(Boolean), nama = nilai(b, 3);
        const asli = nama && !/(^|\/)(ikon|icons?)\//i.test(nama.jalur) ? nama : undefined, bingkai = (x) => /_f?\d+\.\w+$/i.test(x.nama);
        const t = daftar.find((x) => mirip(b.berkas, x.nama) === 3) ?? daftar.find((x) => !bingkai(x)) ?? asli ?? daftar[0];
        if (t) pakai(b, t, "nama"); else sisa.push(b);
    }
    if (!S.tekstur.length) return;
    // bingkai animasi dan ikon tidak ikut dicari, begitu juga texture yang sudah pasti milik model lain
    const terpakai = new Set(S.barang.filter((b) => b.tekstur && b.asalTekstur !== "mirip").map((b) => b.tekstur)), nama = new Set(S.tekstur.map((t) => t.nama.toLowerCase()));
    // gambar milik partikel bukan texture model, kecuali memang cuma itu yang ada
    const efek = S.pesanan ? Object.values(S.sumber.partikel).map((x) => String(x.description?.basic_render_parameters?.texture ?? "").toLowerCase().split("/").pop()) : [], punyaEfek = (t) => efek.includes(jalurTexture(t).split("/").pop()), bebas = S.tekstur.some((t) => !punyaEfek(t)) ? S.tekstur.filter((t) => !punyaEfek(t)) : S.tekstur;
    const no = bebas.filter((t) => !terpakai.has(t) && !/(^|\/)(ikon|icons?|particles?)\//i.test(t.jalur) && !(/_f?\d+\.\w+$/i.test(t.nama) && nama.has(t.nama.toLowerCase().replace(/_f?\d+(\.\w+)$/, "$1")))).map((t) => t.no);
    for (const [i, b] of sisa.entries()) {
        proses("Mencocokkan texture", i, sisa.length);
        const h = await kerja("cari", { geo: b.geo[b.pilihGeo], no }), dari = (n) => S.tekstur.find((t) => t.no === n);
        if (h.yakin) { pakai(b, dari(h.urut[0].id), "pola"); continue; }
        const m = nilai(b, 2); if (m) pakai(b, m, "mirip"); else if (satu && bebas.length === 1) pakai(b, bebas[0], "nama");
        b.calon = (h.urut.length ? h.urut.map((x) => dari(x.id)) : no.slice(0, 12).map(dari)).filter((t) => t !== b.tekstur);
    }
}
/** Gambar kecil sebuah texture, dipotong ke bagian yang terisi. Pixel menyala ikut ditampilkan penuh. */
async function cuplik(t, c) {
    const px = t.px ??= (await bacaPng(t.png)).px; let x0 = t.w, y0 = t.h, x1 = 0, y1 = 0;
    for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (px[(y * t.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    if (x1 <= x0) return;
    const d = new ImageData(new Uint8ClampedArray(px), t.w, t.h); for (let i = 3; i < d.data.length; i += 4) if (d.data[i]) d.data[i] = 255;
    c.width = x1 - x0; c.height = y1 - y0; c.getContext("2d").putImageData(d, -x0, -y0);
}
/** Pilihan bergambar kalau pencarian texture belum yakin. Tetap tampil setelah dipilih, supaya bisa dicoba satu-satu. */
function pilihanTexture(b) {
    if (!b?.calon?.length) return null;
    return el("div", { className: "calon" }, el("p", { className: "sub" }, b.tekstur ? "Texturenya sudah pas? Coba yang lain di sini" : "Yang mana texturenya? Tekan untuk mencoba di manekin"), el("div", { className: "baris" }, b.calon.map((t) => {
        const c = el("canvas", { width: 1, height: 1 }); cuplik(t, c);
        return el("button", { type: "button", title: t.nama, "aria-label": `Coba ${t.nama}`, "aria-pressed": String(b.tekstur === t), onclick: () => { pakaiTekstur(b, t); b.teksturDipilih = true; ubah(b); gambar(); perbarui(true); } }, c, el("span", {}, t.nama));
    })));
}

async function tambahModel(m) {
    for (const [i, g] of m.geo.entries()) if (m.geo.length > 1 && !g.bones.some((b) => b.cubes.length || b.poly_mesh)) m.geo.splice(i, 1);
    let t; try { t = await kerja("telaah", { geo: m.geo[0], nama: m.nama }); } catch (e) { kabar(`${m.nama}: ${e.message}`, e.saran); return; }
    const dasar = batang(m.nama), n = /^(model|geometry|untitled|unnamed|barang_baru|b_\d+)?$/.test(dasar) ? "" : dasar.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const b = { berkas: m.nama, geo: m.geo, pilihGeo: 0, tekstur: null, anim: [], kapan: {}, catatanAwal: m.catatan, bawaan: "", bahan: "biasa", tulang: "", geser: [0, 0, 0], skala: 1, putar: [0, 0, 0], ikon: null, terpasang: null, labelDisentuh: {} };
    b.data = { nama: n, id: jadiId(n), tier: "common", koleksi: "", info: "", harga: 2500, mata: "koin", elytra: false, dijual: true, mulai: 0, sampai: 0 };
    pakaiTelaah(b, t); segarkanLabel(b);
    S.barang.push(b);
}
function pakaiTelaah(b, t) { b.telaah = t; b.tempat = t.tempat; b.mode = t.kerangka ? "sesuai" : "satu"; b.dasar = t.geser; b.data.slot = t.tempat; b.data.elytra = BELAKANG.slice(0, 3).includes(t.tempat); }
function tambahAnim(b, a) { for (const x of a.anim) { const i = b.anim.findIndex((y) => y.nama === x.nama); if (i >= 0) b.anim[i] = x; else b.anim.push(x); } const t = tebakKapan(b.anim); for (const x of b.anim) if (!b.kapanDipilih?.has(x.nama)) b.kapan[x.nama] = t[x.nama]; b.berkasAnim = a.nama; }
function pakaiTekstur(b, t) {
    b.tekstur = t; b.ikon = b.ikonSendiri ? b.ikon : null;
    if (!b.bahanDipilih) b.bahan = t.nyala ? "nyala" : t.bening > 0.02 ? "bening" : "biasa";
}
const ubah = (b) => { b.berubah = true; S.hasil = null; if (!b.ikonSendiri) b.ikon = null; };

// ---------- label ----------
const tierAda = () => S.addon?.tier.length ? S.addon.tier : TIER;
function hargaTier(t) {
    const isi = (S.addon?.barang ?? []).filter((x) => x.tier === t).map((x) => `${x.harga}|${x.mata}`);
    const n = isi.sort((a, b) => isi.filter((x) => x === b).length - isi.filter((x) => x === a).length)[0]?.split("|");
    return n ? [Number(n[0]), n[1]] : HARGA[t] ?? [100, "gem"];
}
function segarkanLabel(b) { if (b.data.tier && !b.labelDisentuh.harga) [b.data.harga, b.data.mata] = hargaTier(b.data.tier); }
const keWib = (t) => t ? new Date(t + 7 * 3600e3).toISOString().slice(0, 16) : "";
const dariWib = (s) => s ? Date.parse(`${s}:00+07:00`) : 0;

function isian(nama, kontrol, ket, bidang) { const id = `i${++nomor}`; const k = kontrol.matches("input,select,textarea") ? kontrol : kontrol.querySelector("input,select,textarea"); if (k) { k.id = id; if (bidang) k.dataset.bidang = bidang; } return el("div", { className: "isian" }, el("label", { htmlFor: id }, nama), kontrol, ket && el("p", { className: "ket" }, ket), bidang && el("p", { className: "salah", "data-salah": bidang, hidden: true })); }
const pilihan = (isi, nilai, onchange) => { const s = el("select", { onchange: (e) => onchange(e.target.value) }, isi.map(([v, t]) => el("option", { value: v }, t))); s.value = nilai; return s; };

/** Formulir nama, tier, harga: dipakai barang baru dan barang lama. */
function formLabel(d, disentuh, sesudah, baru) {
    const kotak = el("div", { className: "badan-label", style: "display:grid;gap:16px" });
    const tulis = () => {
        const nama = el("input", { type: "text", value: d.nama, maxLength: 32, autocomplete: "off", oninput: (e) => { d.nama = e.target.value; if (baru && !disentuh.id) d.id = jadiId(d.nama); sesudah(); } });
        const harga = el("input", { type: "number", min: 1, step: 1, inputMode: "numeric", value: d.mata === "gratis" ? "" : d.harga, disabled: d.mata === "gratis", oninput: (e) => { d.harga = Number(e.target.value); disentuh.harga = true; sesudah(); } });
        kotak.replaceChildren(...[
            isian("Nama barang", nama, "", "nama"),
            isian("Tier", pilihan([...tierAda().map((t) => [t.id, t.nama]), ["", "Event terbatas"]], d.tier ?? "", (v) => { d.tier = v; if (v && !disentuh.harga) [d.harga, d.mata] = hargaTier(v); if (!v && !d.koleksi) d.koleksi = S.addon?.koleksi[0] ?? ""; tulis(); sesudah(); }), "", "tier"),
            d.tier ? null : isian("Nama event", el("input", { type: "text", value: d.koleksi ?? "", oninput: (e) => { d.koleksi = e.target.value; sesudah(); } }), "Barang event tampil di rak paling depan", "koleksi"),
            d.tier ? null : el("div", { className: "dua" }, isian("Mulai dijual", el("input", { type: "datetime-local", value: keWib(d.mulai), oninput: (e) => { d.mulai = dariWib(e.target.value); sesudah(); } }), "WIB, boleh kosong", "mulai"), isian("Selesai dijual", el("input", { type: "datetime-local", value: keWib(d.sampai), oninput: (e) => { d.sampai = dariWib(e.target.value); sesudah(); } }), "WIB, boleh kosong", "sampai")),
            el("div", { className: "dua" }, isian("Bayar pakai", pilihan([["koin", "Koin"], ["gem", "Gem"], ["gratis", "Gratis"]], d.mata, (v) => { d.mata = v; disentuh.harga = true; if (v !== "gratis" && !d.harga) d.harga = 100; tulis(); sesudah(); })), isian("Harga", harga, "", "harga")),
            isian("Keterangan", el("textarea", { value: d.info ?? "", maxLength: 160, rows: 2, oninput: (e) => { d.info = e.target.value; sesudah(); } }), "Satu kalimat, tampil saat barang dibuka di toko", "info"),
            ...(baru ? [el("label", { className: "centang" }, el("input", { type: "checkbox", checked: d.elytra, onchange: (e) => { d.elytra = e.target.checked; sesudah(); } }), "Sembunyikan saat memakai elytra")] : []),
            el("label", { className: "centang" }, el("input", { type: "checkbox", checked: d.dijual, onchange: (e) => { d.dijual = e.target.checked; sesudah(); } }), "Dijual di toko"),
        ].filter(Boolean));
    };
    tulis();
    return kotak;
}
function tandai(akar, masalah, semua) {
    for (const s of akar.querySelectorAll("[data-salah]")) { const m = masalah.find((x) => x.bidang === s.dataset.salah); const k = akar.querySelector(`[data-bidang="${s.dataset.salah}"]`); const tampil = m && (semua || k?.value); s.textContent = tampil ? m.teks : ""; s.hidden = !tampil; k?.setAttribute("aria-invalid", String(Boolean(tampil))); }
}

// ---------- langkah ----------
const siapFile = (b) => Boolean(b?.tekstur);
const LANGKAH = [
    { judul: "File dari Blockbench", ringkas: (b) => b ? b.berkas : "", beres: siapFile, isi: langkahFile },
    { judul: "Dipakai di mana", ringkas: (b) => TEMPAT.find((t) => t.id === b.tempat).nama, isi: langkahTempat },
    { judul: "Gerakan", ringkas: (b) => { const n = b.anim.filter((a) => b.kapan[a.nama] !== "tidak").length; return n ? `${n} animasi` : b.bawaan ? BAWAAN.find((x) => x.id === b.bawaan).nama : "Diam"; }, isi: langkahGerak },
    { judul: "Label toko", ringkas: (b) => b.data.nama || "", isi: langkahLabel },
    { judul: "Pasang dan unduh", ringkas: () => S.hasil ? "Selesai" : "", isi: langkahSelesai },
];
function keLangkah(n) { S.langkah = n; const b = kini(); if (b) b.sampai = Math.max(b.sampai ?? 1, n); gambar(); $(`#langkah > li:nth-child(${n}) .judul`)?.focus({ preventScroll: true }); $(`#langkah > li:nth-child(${n})`)?.scrollIntoView({ block: "nearest" }); if (n === 4 && b && !b.ikon) potret(b).then(() => tulisLabel(b)); }
const lanjut = (n, teks = "Lanjut") => el("div", { className: "lanjut" }, tombol(teks, () => keLangkah(n), "utama"));

function gambar() {
    const moda = S.pesanan ? "buka-lihat" : "buka-pasang"; for (const t of document.querySelectorAll(".moda a")) t.setAttribute("aria-current", t.id === moda ? "page" : "false");
    if (S.pesanan) { $("#buka-isi").hidden = true; return pesanan.gambar(); }
    const b = kini(), gulung = $(".antre")?.scrollTop ?? 0;
    $("#kepala").replaceChildren(b
        ? el("div", {}, el("h1", {}, b.data.nama || "Barang baru"), S.barang.length > 1 && el("div", { className: "antre", role: "group", "aria-label": "Pilih barang" }, S.barang.map((x, i) => el("button", { type: "button", "aria-current": String(i === S.aktif), className: x.tekstur ? "" : "kurang", title: x.tekstur ? "" : "Belum ada texture", onclick: () => { S.aktif = i; S.hasil = null; S.langkah = Math.min(S.langkah, x.sampai ?? 1); hadap(BELAKANG.includes(x.tempat)); gambar(); perbarui(true); } }, x.terpasang && !x.berubah && ik("check"), x.data.nama || x.berkas))))
        : el("div", {}, el("h1", {}, "Pasang model Blockbench ke badan player"), el("p", {}, "Cukup hasil ekspornya. Letak tulang, animasi, toko, dan ikon Cosmetic Laughtale diurus di sini")));
    if ($(".antre")) $(".antre").scrollTop = gulung;
    $("#langkah").replaceChildren(...LANGKAH.map((l, i) => {
        const n = i + 1, buka = S.langkah === n, boleh = n === 1 || siapFile(b), beres = n === 5 ? Boolean(S.hasil) : boleh && (n === 1 ? siapFile(b) : (b?.sampai ?? 1) > n);
        return el("li", { className: `${buka ? "buka" : ""} ${beres ? "beres" : ""}` }, el("span", { className: "kancing", "aria-hidden": "true" }, beres && !buka ? ik("check") : String(n)),
            el("button", { type: "button", className: "judul", disabled: !boleh, "aria-expanded": String(buka), onclick: () => keLangkah(n) }, el("b", {}, l.judul), el("span", {}, !buka && beres && b ? l.ringkas(b) : "")),
            buka && el("div", { className: "badan" }, l.isi(b)));
    }));
    $("#buka-isi").hidden = !S.addon; if (S.addon) $("#teks-isi").textContent = `Isi addon (${S.addon.barang.length})`;
}

function langkahFile(b) {
    const baris = (nama, ada, isi, ...lain) => el("li", { className: ada ? "ada" : "" }, ik(ada ? "check" : "plus"), el("b", {}, nama), isi instanceof Node ? isi : el("span", { title: isi }, isi), ...lain);
    const t = S.tekstur, a = S.addon;
    return [
        pilihanTexture(b),
        el("div", { className: "wadah" }, el("p", {}, b ? "Tarik file yang masih kurang ke halaman ini" : "Tarik semua file ke halaman ini: model, texture, animasi, dan addon-nya"),
            el("div", { className: "baris" }, tombol("Pilih file", () => $("#pilih").click(), b ? "kedua" : "utama", "upload"), !b && tombol("Coba contoh", contoh, "kedua")),
            el("button", { type: "button", className: "taut ket", onclick: () => $("#pilih-folder").click() }, "Pilih satu folder")),
        el("ul", { className: "berkas" },
            baris("Model", b, !b ? ".geo.json atau .bbmodel" : b.geo.length > 1 ? pilihan(b.geo.map((g, i) => [String(i), g.id.replace(/^geometry\./, "")]), String(b.pilihGeo), (v) => aman(async () => { b.pilihGeo = Number(v); pakaiTelaah(b, await kerja("telaah", { geo: b.geo[b.pilihGeo], nama: b.berkas })); ubah(b); gambar(); perbarui(true); })) : `${b.berkas}, ${ribu(b.telaah.kubus)} kubus`, b && el("button", { type: "button", className: "tombol sepi kotak", "aria-label": `Lepas ${b.berkas}`, onclick: () => buangBarang(b) }, ik("x"))),
            baris("Texture", b?.tekstur, t.length > 1 && b ? pilihan([...(b.tekstur ? [] : [["", "Pilih texture"]]), ...t.map((x, i) => [String(i), t.some((y) => y !== x && y.nama === x.nama) ? x.jalur.split("/").slice(-2).join("/") : x.nama])], b.tekstur ? String(Math.max(0, t.indexOf(b.tekstur))) : "", (v) => { if (v === "") return; pakaiTekstur(b, t[Number(v)]); b.teksturDipilih = true; ubah(b); gambar(); perbarui(true); }) : b?.tekstur ? `${b.tekstur.nama}, ${b.tekstur.w}×${b.tekstur.h}` : t.length ? `${t.length} texture menunggu modelnya` : ".png"),
            baris("Animasi", b?.anim.length, b?.anim.length ? `${b.anim.length} animasi` : S.anim.length ? "Menunggu modelnya" : "Boleh kosong, .animation.json"),
            baris("Addon", a, a ? `${a.barang.length} barang, versi ${versiTeks(a.versi.bp)}` : S.lalu ? el("button", { type: "button", className: "taut", style: "text-align:left", onclick: lanjutkan }, `Lanjutkan ${S.lalu.nama}`) : "cosmetic_laughtale.mcaddon")),
        b && el("ul", { className: "catatan", id: "catatan" }, daftarCatatan(b)),
        siapFile(b) && lanjut(2),
        !b && el("p", { className: "ket" }, "Belum punya model? ", el("a", { className: "taut", href: SATU ? `data:application/octet-stream;base64,${SATU.berkas["template-sematin.bbmodel"]}` : "berkas/template-sematin.bbmodel", download: "template-sematin.bbmodel" }, "Unduh template badan player"), " lalu buka di Blockbench"),
    ];
}
function daftarCatatan(b) {
    const c = [...b.catatanAwal, ...(b.susunan?.catatan ?? [])], g = b.geo[b.pilihGeo], t = b.tekstur;
    if (!t) c.push({ jenis: "awas", teks: b.calon?.length ? "Texturenya belum pasti yang mana. Pilih gambarnya di atas." : "Texturenya belum ada. File model hanya berisi bentuk, gambarnya di file PNG terpisah. Simpan dari Blockbench, lalu tarik ke sini." });
    else if (g.tw && g.th && Math.abs(t.w / t.h - g.tw / g.th) > 0.01) c.push({ jenis: "awas", teks: `Texture ${t.w}×${t.h} tidak sebanding dengan model (${g.tw}×${g.th}). Gambarnya bisa bergeser, cek di manekin.` });
    if (t && !b.teksturDipilih && b.asalTekstur === "pola") c.push({ jenis: "catatan", teks: `${t.nama} dipasangkan dari letak gambarnya, karena namanya beda dari model.` });
    if (t && !b.teksturDipilih && b.asalTekstur === "mirip") c.push({ jenis: "awas", teks: `${t.nama} dipasangkan karena namanya mirip. Kalau gambarnya salah, pilih texture lain di atas.` });
    const v = b.susunan?.variabel?.[0]; if (v && !dariPaket(b)) c.push({ jenis: "awas", teks: `Animasinya memakai rumus dari file player (variable.${v[0]}), jadi di sini masih diam. Pilih folder resource pack-nya yang lengkap, atau masukkan addon-nya, supaya bergerak.` });
    if (t && Math.max(t.w, t.h) > 1024) c.push({ jenis: "awas", teks: "Texture-nya lebih dari 1024 piksel. HP lama bisa lambat, sebaiknya diperkecil." });
    if (b.telaah.uv) c.push({ jenis: "awas", teks: `${b.telaah.uv} sisi mengambil gambar di luar batas texture. Cek UV-nya kalau ada warna yang aneh.` });
    if (b.telaah.kubus > 600) c.push({ jenis: "awas", teks: `${ribu(b.telaah.kubus)} kubus termasuk banyak. Kalau dipakai ramai-ramai, game bisa berat.` });
    return c.map((x) => el("li", { className: x.jenis }, ik(x.jenis === "awas" ? "triangle-alert" : "info"), el("span", {}, x.teks)));
}
function tulisCatatan() { const b = kini(), c = $("#catatan"); if (b && c) c.replaceChildren(...daftarCatatan(b)); }
function buangBarang(b) { S.barang.splice(S.barang.indexOf(b), 1); S.aktif = Math.max(0, S.aktif - 1); if (!S.barang.length) { S.tekstur = []; S.anim = []; } S.langkah = 1; gambar(); perbarui(true); }

/** Pindahkan barang ke tempat pakai lain. @returns letak awalnya di sana */
async function pindahTempat(b, t) {
    b.tempat = t.id; b.data.slot = t.id; b.data.elytra = BELAKANG.slice(0, 3).includes(t.id); b.tulang = "";
    const cocok = b.telaah.jangkar.includes(t.tulang) || t.id === "kaki" && b.telaah.jangkar.some((j) => j.endsWith("Leg"));
    b.mode = b.telaah.kerangka && cocok ? "sesuai" : "satu";
    return b.mode === "sesuai" ? [0, 0, 0] : kerja("letak", { geo: b.geo[b.pilihGeo], tempat: t.id });
}
function langkahTempat(b) {
    const ganti = (v) => { b.skala = 1; b.dasar = v; b.geser = [0, 0, 0]; b.putar = [0, 0, 0]; ubah(b); gambar(); perbarui(true); };
    /** Slider yang berhenti di kelipatan kunci saat digeser. Tombol, panah keyboard, dan Shift memakai langkah halus; angka yang diketik dipakai apa adanya. */
    const luncur = (nama, [min, max, kunci, halus, tanda, awal], baca, tulis) => {
        const r = el("input", { type: "range", min, max, step: halus, value: baca(), "aria-label": nama }), n = el("input", { type: "number", min, max, step: halus, value: baca(), "aria-label": `${nama}, angka` });
        const set = (v, dari) => { if (!Number.isFinite(v)) return; v = Math.min(max, Math.max(min, Math.round(v * 100) / 100)); r.value = v; if (dari !== n) n.value = v; if (v === baca()) return; tulis(v); ubah(b); geserkan(b); };
        let digeser = false;
        r.onpointerdown = (e) => { digeser = true; r.dataset.halus = e.shiftKey ? "1" : ""; }; r.onpointermove = (e) => { r.dataset.halus = e.shiftKey ? "1" : ""; }; r.onchange = r.onpointerup = r.onpointercancel = r.onkeydown = () => { digeser = false; };
        r.oninput = () => set(digeser && !r.dataset.halus ? Math.round(r.valueAsNumber / kunci) * kunci : r.valueAsNumber);
        n.oninput = () => set(n.valueAsNumber, n); n.onblur = () => { n.value = baca(); };
        const langkah = (arah, ikon, teks) => {
            let jam, sudah = false; const maju = () => set(baca() + arah * halus), lepas = () => clearTimeout(jam);
            const ulang = () => { if (!t.isConnected) return; sudah = true; maju(); jam = setTimeout(ulang, 70); };
            const t = el("button", { type: "button", "aria-label": `${nama}, ${teks} ${String(halus).replace(".", ",")}`, onpointerdown: () => { sudah = false; lepas(); jam = setTimeout(ulang, 400); }, onpointerup: lepas, onpointerleave: lepas, onpointercancel: lepas, onclick: () => { if (!sudah) maju(); sudah = false; } }, ik(ikon));
            return t;
        };
        const skala = el("div", { className: "skala", "aria-hidden": "true" }, tanda.map((x) => { const e = el("span", { className: x === awal ? "awal" : "" }, String(x).replace("-", "\u2212")); e.style.setProperty("--di", (x - min) / (max - min)); return e; }));
        return el("div", { className: "geser" }, el("span", { className: "nama" }, nama), el("div", { className: "angka" }, langkah(-1, "minus", "kurangi"), n, langkah(1, "plus", "tambah")), el("div", { className: "jalur" }, r, skala));
    };
    const JARAK = [-16, 16, 1, 0.25, [-16, -8, 0, 8, 16], 0], PERSEN = [10, 400, 10, 1, [10, 100, 200, 300, 400], 100], DERAJAT = [-180, 180, 15, 1, [-180, -90, 0, 90, 180], 0];
    const slot = S.addon?.slot, tempat = TEMPAT.filter((t) => !slot || slot.includes(t.id));
    return [
        el("div", { className: "pilihan", role: "group", "aria-label": "Tempat pakai" }, tempat.map((t) => el("button", { type: "button", "aria-pressed": String(t.id === b.tempat), onclick: () => aman(async () => { const v = await pindahTempat(b, t); hadap(BELAKANG.includes(t.id)); ganti(v); }) }, el("b", {}, t.nama), el("span", {}, t.ket)))),
        el("div", { className: "isian" }, el("p", { className: "sub" }, "Geser sampai pas"), el("p", { className: "ket" }, "Slider berhenti di angka bulat. Untuk geseran halus tekan \u2212 dan +, atau ketik angkanya."),
            luncur("Naik turun", JARAK, () => b.geser[1], (v) => { b.geser[1] = v; }), luncur("Maju mundur", JARAK, () => b.geser[2], (v) => { b.geser[2] = v; }), luncur("Samping", JARAK, () => b.geser[0], (v) => { b.geser[0] = v; }),
            luncur("Ukuran %", PERSEN, () => Math.round(b.skala * 1000) / 10, (v) => { b.skala = v / 100; }),
            el("div", { className: "lanjut", style: "margin-top:4px" }, tombol("Pas otomatis", () => aman(async () => ganti(await kerja("letak", { geo: b.geo[b.pilihGeo], tempat: b.tempat, paksa: true })))), tombol("Posisi asli", () => ganti([0, 0, 0])))),
        el("details", { open: b.rinci, ontoggle: (e) => { b.rinci = e.target.open; } }, el("summary", {}, ik("chevron-down"), "Pengaturan lain"), el("div", {},
            el("div", { className: "isian" }, luncur("Miring depan", DERAJAT, () => b.putar[0], (v) => { b.putar[0] = v; }), luncur("Putar", DERAJAT, () => b.putar[1], (v) => { b.putar[1] = v; }), luncur("Miring samping", DERAJAT, () => b.putar[2], (v) => { b.putar[2] = v; })),
            isian("Menempel ke", pilihan([["", b.mode === "sesuai" ? "Mengikuti tulang di model" : `Otomatis (${NAMA_TULANG[TEMPAT.find((t) => t.id === b.tempat).tulang].toLowerCase()})`], ...JANGKAR.filter((j) => BADAN[j]).map((j) => [j, NAMA_TULANG[j]])], b.tulang, (v) => { b.tulang = v; if (v) b.mode = "satu"; else if (b.telaah.kerangka) b.mode = "sesuai"; ubah(b); perbarui(true); }), "Barang ikut bergerak bersama bagian badan ini"),
            isian("Bahan", pilihan(BAHAN.map((x) => [x.id, `${x.nama}: ${x.ket.toLowerCase()}`]), b.bahan, (v) => { b.bahan = v; b.bahanDipilih = true; ubah(b); perbarui(true); })))),
        lanjut(3),
    ];
}

function langkahGerak(b) {
    const asli = dariPaket(b)?.asli;
    return [
        asli && isian("Yang tampil di manekin", pilihan([["asli", "Seperti di game"], ["hasil", "Hasil pasangan dari halaman ini"]], lihatAsli(b) ? "asli" : "hasil", (v) => { b.lihatAsli = v === "asli"; gambar(); perbarui(true); }), lihatAsli(b) ? "Gerakan, gambar bergerak, dan partikelnya diambil dari resource pack yang kamu masukkan. Pengaturan di bawah hanya untuk hasil pasangan." : "Ini yang akan masuk ke addon, menurut pengaturan di bawah."),
        b.anim.length ? el("div", { className: "isian" }, el("p", { className: "sub" }, "Kapan animasinya main"), b.anim.map((a) => { const id = `a${++nomor}`; const s = pilihan(KAPAN.map((k) => [k.id, k.nama]), b.kapan[a.nama], (v) => { b.lihatAsli = false; b.kapan[a.nama] = v; (b.kapanDipilih ??= new Set()).add(a.nama); ubah(b); perbarui(true).then(() => { if (NAMA_COBA[v]) { coba = v; panggung?.main(v); tulisGerakan(); } }); }); s.id = id; return el("div", { className: "anim" }, el("span", { title: a.nama }, el("label", { htmlFor: id }, a.nama.replace(/^animation\./, ""))), s); }))
            : el("p", {}, "Model ini belum punya animasi. Tidak apa-apa, barangnya tetap ikut gerak badan player. Kalau sudah ada, tarik file .animation.json ke halaman ini."),
        isian("Gerakan tambahan", pilihan(BAWAAN.map((x) => [x.id, x.nama]), b.bawaan, (v) => { b.bawaan = v; b.lihatAsli = false; ubah(b); perbarui(true); }), b.anim.length ? "Digabung dengan animasimu" : "Siap pakai, tidak perlu membuat animasi"),
        b.anim.some((a) => b.kapan[a.nama] === "tidak") && el("p", { className: "ket" }, `${b.anim.filter((a) => b.kapan[a.nama] === "tidak").length} animasi tidak dipakai, supaya tidak saling tumpuk. Ganti di daftar kalau perlu.`),
        el("ul", { className: "catatan", id: "catatan" }, daftarCatatan(b).filter((x) => /nimasi|erakan|artikel/.test(x.textContent))),
        el("p", { className: "ket" }, "Coba lewat tombol di bawah manekin"),
        lanjut(4),
    ];
}

let url = [];
const kotakLabel = (b) => {
    const d = b.data, t = tierAda().find((x) => x.id === d.tier), g = el("img", { alt: "", width: 64, height: 64 });
    if (b.ikon) { const u = URL.createObjectURL(new Blob([b.ikon], { type: "image/png" })); url.push(u); g.src = u; }
    return el("div", { className: "label" }, g, el("div", {}, el("b", { style: `color:${t ? WARNA[t.warna] ?? "#fff" : WARNA["§c"]}` }, d.nama || "Tanpa nama"), el("span", {}, `${t ? t.nama : d.koleksi || "Event"}, ${d.mata === "gratis" ? "gratis" : `${ribu(d.harga || 0)} ${d.mata}`}`)));
};
async function tulisLabel(b) {
    if (b !== kini() || S.langkah !== 4) return;
    for (const u of url.splice(0)) URL.revokeObjectURL(u);
    $("#label")?.replaceChildren(kotakLabel(b)); $("#kepala h1").textContent = b.data.nama || "Barang baru";
    const m = await cekLabel(b); const k = $(".langkah .badan"); if (k && S.langkah === 4 && b === kini()) tandai(k, m, b.paksaTampil);
}
const cekLabel = async (b) => { const m = await kerja("cek", { data: b.data, ganti: b.terpasang }); if (!S.addon && !b.data.nama.trim()) m.push({ bidang: "nama", teks: "Isi nama barangnya" }); if (!b.data.id && b.data.nama.trim()) { m.splice(0, m.length, ...m.filter((x) => x.bidang !== "id"), { bidang: "nama", teks: "Nama perlu memuat huruf biasa atau angka" }); } return m; };

function langkahLabel(b) {
    setTimeout(() => tulisLabel(b));
    return [
        el("div", { className: "isian" }, el("div", { id: "label" }, kotakLabel(b)),
            el("div", { className: "lanjut" }, tombol("Potret ulang ikon", () => aman(async () => { b.ikonSendiri = false; await potret(b); ubahLabel(b); })), el("label", { className: "tombol" }, "Ikon sendiri", el("input", { type: "file", accept: "image/png", onchange: (e) => aman(async () => {
                const f = e.target.files[0]; if (!f) return;
                const h = await kerja("kenali", { file: [{ nama: "ikon.png", blob: f }] }); if (!h.tekstur[0]) throw new Error(h.lewat[0]?.sebab ?? "Ikon tidak bisa dibaca");
                b.ikon = h.tekstur[0].png; b.ikonSendiri = true; ubahLabel(b);
            }) })))),
        formLabel(b.data, b.labelDisentuh, () => ubahLabel(b), true),
        el("div", { className: "lanjut" }, tombol("Lanjut", () => aman(async () => { b.paksaTampil = true; const m = await cekLabel(b); if (m.length) { tandai($(".langkah .badan"), m, true); $(`.langkah [data-bidang="${m[0].bidang}"]`)?.focus(); return; } keLangkah(5); }), "utama")),
    ];
}
const ubahLabel = (b) => { b.berubah = true; S.hasil = null; tulisLabel(b); };

function langkahSelesai(b) {
    if (!S.addon) return [el("p", {}, "Barangnya siap. Sekarang masukkan addon Cosmetic Laughtale yang mau diisi."), el("div", { className: "lanjut" }, tombol("Pilih file addon", () => $("#pilih").click(), "utama", "upload"), S.lalu && tombol("Lanjutkan yang terakhir", lanjutkan, "kedua")), el("p", { className: "ket" }, "Pakai cosmetic_laughtale.mcaddon yang terbaru, supaya barang orang lain tidak hilang")];
    const sisa = S.barang.filter((x) => x !== b && (!x.terpasang || x.berubah));
    if (S.hasil) {
        const h = S.hasil, gagal = h.cek.filter((c) => !c.ok), nama = `cosmetic_laughtale_${versiTeks(h.versi.bp)}.mcaddon`;
        const daftar = JSON.stringify({ BP: { pack_id: h.id.bp, version: h.versi.bp }, RP: { pack_id: h.id.rp, version: h.versi.rp } }, null, 1).replace(/\n\s*(\d+|\])/g, " $1").replace(/\[ /g, "[");
        return [
            gagal.length ? el("ul", { className: "catatan" }, gagal.map((c) => el("li", { className: "awas" }, ik("triangle-alert"), el("span", {}, `Belum aman: ${c.nama.toLowerCase()}${c.ket ? ` (${c.ket})` : ""}`))))
                : el("ul", { className: "catatan" }, el("li", { className: "lolos" }, ik("check"), el("span", {}, `${b.data.nama} sudah terpasang. ${h.cek.length} dari ${h.cek.length} pemeriksaan lolos`))),
            !gagal.length && el("div", { className: "lanjut" }, el("a", { className: "tombol utama", href: h.url, download: nama, onclick: () => { S.belumUnduh = false; } }, ik("download"), "Unduh addon"), sisa.length ? tombol(`Barang berikutnya (${sisa.length})`, () => { S.aktif = S.barang.indexOf(sisa[0]); S.hasil = null; hadap(BELAKANG.includes(kini().tempat)); keLangkah(siapFile(kini()) ? 2 : 1); perbarui(true); }, "kedua") : tombol("Tambah barang", () => { S.barang = []; S.tekstur = []; S.anim = []; S.aktif = 0; S.hasil = null; S.langkah = 1; gambar(); perbarui(true); }, "kedua")),
            !gagal.length && el("ol", { className: "ket", style: "padding-left:16px;display:grid;gap:4px" }, el("li", {}, "Tutup Minecraft, lalu buka file yang diunduh"), el("li", {}, "Aktifkan BP dan RP versi baru di dunia-mu"), el("li", {}, "Di game, ketik /cosmetic. Admin bisa memakai tanpa membeli")),
            el("details", {}, el("summary", {}, ik("chevron-down"), "Rincian dan pemasangan di server"), el("div", {}, el("ul", { className: "catatan" }, h.cek.map((c) => el("li", { className: c.ok ? "lolos" : "awas" }, ik(c.ok ? "check" : "triangle-alert"), el("span", {}, c.nama)))), el("p", { className: "ket" }, "Nomor versi untuk world_behavior_packs.json dan world_resource_packs.json"), el("pre", {}, daftar), el("a", { className: "taut ket", href: SATU ? "#server" : "panduan.html#server" }, "Cara memasang di server"))),
            S.addon.mundur && el("button", { type: "button", className: "taut ket", style: "justify-self:start", onclick: batal }, `Batalkan ${S.addon.mundur}`),
        ];
    }
    return [
        kotakLabel(b),
        el("ul", { className: "catatan" }, daftarCatatan(b)),
        el("label", { className: "centang" }, el("input", { type: "checkbox", checked: S.naik, onchange: (e) => { S.naik = e.target.checked; } }), el("span", {}, "Naikkan nomor versi", el("br"), el("span", { className: "ket" }, "Perlu supaya Minecraft mau memperbarui pack yang lama"))),
        el("div", { className: "lanjut" }, tombol(b.terpasang ? "Simpan perubahan" : "Pasang ke addon", pasang, "utama")),
    ];
}

async function pasang() {
    const b = kini(); if (S.sibuk) return; S.sibuk = true;
    for (const t of document.querySelectorAll(".badan .utama")) t.disabled = true;
    try {
        b.paksaTampil = true;
        const m = await cekLabel(b); if (m.length) { S.sibuk = false; keLangkah(4); return; }
        proses("Memasang barang", 0, 1);
        coba = "diam"; panggung?.main("diam");
        await susunUlang(); if (b.galat) throw new Error(b.galat);
        if (!b.ikon) await potret(b);
        if (!b.ikon) throw new Error("Ikon belum bisa dibuat. Masukkan ikon sendiri di langkah 4");
        const h = await kerja("pasang", { barang: { data: b.data, opsi: opsi(b), geo: b.geo[b.pilihGeo], anim: b.anim, tekstur: b.tekstur.png, ikon: b.ikon, bahan: b.bahan }, ganti: b.terpasang });
        S.addon = h.addon; b.terpasang = b.data.id; b.berubah = false;
        await kemas();
        for (const c of h.catatan.filter((x) => x.teks.includes("variable."))) kabar(c.teks);
    } catch (e) { console.error(e); kabar(e.message, e.saran ?? ""); } finally { S.sibuk = false; if (!tunggu.size) proses(); gambar(); }
}
async function kemas() {
    if (S.hasil?.url) URL.revokeObjectURL(S.hasil.url);
    const h = await kerja("simpan", { naik: S.naik });
    S.addon = h.addon; S.hasil = { ...h, url: URL.createObjectURL(new Blob([h.blob], { type: "application/octet-stream" })) }; S.belumUnduh = true;
    if (h.cek.every((c) => c.ok)) simpanLokal({ nama: `cosmetic_laughtale_${versiTeks(h.versi.bp)}.mcaddon`, blob: h.blob }).catch(() => {});
}
const batal = () => aman(async () => { S.addon = await kerja("batal"); for (const b of S.barang) if (b.terpasang && !S.addon.barang.some((x) => x.id === b.terpasang)) b.terpasang = null; await kemas(); S.hasil = null; gambar(); if ($("#isi").open) bukaIsi(); kabar("Perubahan terakhir dibatalkan", "", true); });
const lanjutkan = () => { const l = S.lalu; S.lalu = null; return terima([{ nama: l.nama, blob: l.blob }]); };
const contoh = () => aman(async () => terima(await Promise.all(["contoh.geo.json", "contoh.png", "contoh.animation.json"].map(async (n) => ({ nama: n.replace("contoh", "topi_penjahit"), blob: await berkas(n) })))));

// ---------- isi addon ----------
let lihatIkon, urlIkon = [];
function bukaIsi() {
    const d = $("#isi"), a = S.addon;
    lihatIkon?.disconnect(); for (const u of urlIkon.splice(0)) URL.revokeObjectURL(u);
    lihatIkon = new IntersectionObserver((x) => { for (const { isIntersecting, target: g } of x) if (isIntersecting) { lihatIkon.unobserve(g); kerja("ikon", { id: g.dataset.id }).then((b) => { if (!b) return; const u = URL.createObjectURL(new Blob([b], { type: "image/png" })); urlIkon.push(u); g.src = u; }, () => {}); } }, { rootMargin: "200px" });
    const isi = el("div", { className: "isi" });
    const tulis = (cari = "") => {
        const c = cari.toLowerCase().trim(), pas = a.barang.filter((x) => !c || `${x.nama} ${x.id} ${x.tier ?? x.koleksi} ${x.slot}`.toLowerCase().includes(c)).reverse();
        isi.replaceChildren(...(pas.length ? pas.map(baris) : [el("p", { className: "kosong" }, "Tidak ada barang dengan nama itu")]));
    };
    const baris = (x) => {
        const g = el("img", { alt: "", width: 40, height: 40, "data-id": x.id }); lihatIkon.observe(g);
        const t = a.tier.find((y) => y.id === x.tier), b = el("div", { className: "barang" }, g, el("div", {}, el("b", {}, x.nama), el("span", {}, `${TEMPAT.find((y) => y.id === x.slot)?.nama ?? x.slot.replace(/^./, (c) => c.toUpperCase())}, ${t?.nama ?? x.koleksi}, ${x.mata === "gratis" ? "gratis" : `${ribu(x.harga)} ${x.mata}`}${x.dijual ? "" : ", tidak dijual"}`)), el("div", { className: "aksi" },
            x.milikku && tombol("Sunting", () => aman(() => suntingLagi(x.id)), "sepi"), !x.milikku && tombol("Ubah label", () => bukaForm(), "sepi"),
            x.milikku && el("button", { type: "button", className: "tombol sepi kotak", "aria-label": `Hapus ${x.nama}`, onclick: () => aman(async () => { if (!confirm(`Hapus ${x.nama} dari addon?`)) return; S.addon = await kerja("hapus", { id: x.id }); for (const y of S.barang) if (y.terpasang === x.id) y.terpasang = null; await selesai(`${x.nama} dihapus`); }) }, ik("trash-2"))));
        const bukaForm = () => {
            const data = { ...x, tier: x.tier ?? "" }, f = el("div", { className: "sunting" }, formLabel(data, { harga: true }, () => {}, false), el("div", { className: "lanjut" }, tombol("Simpan label", () => aman(async () => {
                const m = await kerja("cek", { data, ganti: x.id }); if (m.length) return tandai(f, m, true);
                S.addon = await kerja("label", { id: x.id, data }); await selesai(`Label ${data.nama} disimpan`);
            }), "utama"), tombol("Batal", () => f.replaceWith(b), "kedua")));
            b.replaceWith(f); f.querySelector("input").focus();
        };
        return b;
    };
    const selesai = async (teks) => { await kemas(); gambar(); bukaIsi(); kabar(teks, "", true); };
    const unduh = S.hasil?.url && S.belumUnduh ? el("a", { className: "tombol", href: S.hasil.url, download: `cosmetic_laughtale_${versiTeks(S.hasil.versi.bp)}.mcaddon`, onclick: () => { S.belumUnduh = false; } }, ik("download"), "Unduh addon") : null;
    d.replaceChildren(el("div", { className: "laci" }, el("header", {}, el("div", { className: "judul-laci" }, el("h2", {}, `Isi addon, versi ${versiTeks(a.versi.bp)}`), el("button", { type: "button", className: "tombol sepi kotak", "aria-label": "Tutup", onclick: () => d.close() }, ik("x"))),
        el("input", { type: "search", placeholder: "Cari barang", "aria-label": "Cari barang", oninput: (e) => tulis(e.target.value) }),
        el("div", { className: "baris" }, unduh, el("label", { className: "tombol" }, ik("refresh-cw"), "Ambil barang dari addon lama", el("input", { type: "file", accept: ".mcaddon,.zip", onchange: (e) => aman(async () => {
            const f = e.target.files[0]; if (!f) return; const h = await kerja("pindahkan", { file: [{ nama: f.name, blob: f }] }); S.addon = h.addon;
            if (h.masuk.length) await selesai(`${h.masuk.length} barang dipindahkan`); if (h.lewat.length) { d.close(); kabar(`${h.lewat.length} barang tidak dipindahkan`, h.lewat.map((x) => `${x.nama}: ${x.sebab}`).join(", ")); }
        }) })), a.mundur && tombol(`Batalkan ${a.mundur}`, batal, "", "undo-2"))), isi));
    tulis(); if (!d.open) d.showModal();
}
async function suntingLagi(id) {
    const r = await kerja("rekaman", { id }), sudah = S.barang.findIndex((b) => b.terpasang === id), o = r.opsi, byt = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    if (sudah >= 0) S.aktif = sudah;
    else {
        const h = await kerja("kenali", { file: [{ nama: `${id}.png`, blob: new Blob([byt(r.tekstur)]) }] });
        const b = { berkas: `${id}.geo.json`, geo: [r.geo], pilihGeo: 0, tekstur: h.tekstur[0], anim: r.anim, kapan: o.kapan, kapanDipilih: new Set(Object.keys(o.kapan ?? {})), bahanDipilih: true, catatanAwal: [], bawaan: o.bawaan, bahan: r.bahan, tulang: o.tulang ?? "", tempat: o.tempat, mode: o.mode, dasar: o.geser, geser: [0, 0, 0], skala: o.skala, putar: o.putar, ikon: byt(r.ikon), ikonSendiri: true, terpasang: id, labelDisentuh: { harga: true, id: true }, data: { ...r.data, tier: r.data.tier ?? "" }, sampai: 5 };
        b.telaah = await kerja("telaah", { geo: r.geo, nama: b.berkas });
        S.tekstur.push(b.tekstur); S.aktif = S.barang.push(b) - 1;
    }
    S.hasil = null; $("#isi").close(); hadap(BELAKANG.includes(kini().tempat)); keLangkah(2); perbarui(true);
}
$("#buka-isi").onclick = () => bukaIsi();
$("#isi").addEventListener("click", (e) => { if (e.target === $("#isi")) $("#isi").close(); });

// ---------- tarik dan lepas ----------
const dariInput = (e, folder) => { const f = [...e.target.files].map((x) => ({ nama: folder ? x.webkitRelativePath || x.name : x.name, blob: x })); e.target.value = ""; terima(f); };
$("#pilih").onchange = (e) => dariInput(e, false);
$("#pilih-folder").onchange = (e) => dariInput(e, true);
async function telusuri(e, jalur, out) {
    if (e.isFile) { out.push({ nama: jalur + e.name, blob: await new Promise((y, t) => e.file(y, t)) }); if (out.length % 200 === 0) proses(`Membaca folder, ${ribu(out.length)} file`, 0, 1); return; }
    if (/^(\.git|node_modules|__pycache__)$/.test(e.name)) return;
    const r = e.createReader();
    for (;;) { const isi = await new Promise((y, t) => r.readEntries(y, t)); if (!isi.length) break; for (const x of isi) await telusuri(x, `${jalur}${e.name}/`, out); }
}
let dalam = 0;
const adaFile = (e) => e.dataTransfer?.types.includes("Files");
addEventListener("dragenter", (e) => { if (adaFile(e)) { e.preventDefault(); dalam++; $("#lepas").hidden = false; } });
addEventListener("dragleave", (e) => { if (adaFile(e) && --dalam <= 0) { dalam = 0; $("#lepas").hidden = true; } });
addEventListener("dragover", (e) => { if (adaFile(e)) e.preventDefault(); });
addEventListener("drop", (e) => {
    if (!adaFile(e)) return; e.preventDefault(); dalam = 0; $("#lepas").hidden = true;
    const butir = [...e.dataTransfer.items].map((x) => x.webkitGetAsEntry?.()).filter(Boolean), biasa = [...e.dataTransfer.files].map((x) => ({ nama: x.name, blob: x }));
    aman(async () => { if (!butir.length) return terima(biasa); const out = []; for (const x of butir) await telusuri(x, "", out); return terima(out); });
});
addEventListener("beforeunload", (e) => { if (S.belumUnduh || !S.pesanan && S.barang.some((b) => !b.terpasang && (b.sampai ?? 1) > 2)) e.preventDefault(); });

if (typeof DecompressionStream === "undefined" || typeof OffscreenCanvas === "undefined" || !HTMLDialogElement) kabar("Browser ini terlalu lama untuk Sematin", "Perbarui browsernya, atau pakai Chrome, Edge, atau Firefox terbaru.");
nyalakan();
// ---------- lihat pesanan ----------
const pesanan = buatPesanan({ pakaiTekstur, S, $, el, ik, tombol, kerja, kabar, ribu, dariPaket, isian, cariPartikel, lapisan: isiLapisan, rakit, isiPx, pilihan, hadap: (t) => hadap(BELAKANG.includes(t)), pilihanTexture, jalurTexture, susunUlang, gambar, panggung: () => panggung, segar: () => { coba = "diam"; panggung?.main("diam"); S.tampil = null; S.pinjam = false; $("#pesan").replaceChildren(); gambar(); tulisGerakan(); perbarui(true); } });
const ikutAlamat = () => { if (location.hash === "#lihat") pesanan.buka(); else if (location.hash !== "#panduan") pesanan.tutup(); };
addEventListener("hashchange", ikutAlamat);
gambar(); tulisGerakan(); ikutAlamat();
/** Pasang satu barang tanpa menekan tombol. Urutannya sama dengan langkah 1 sampai 5 di layar, termasuk pemeriksaan hasilnya. */
async function pasangDariLuar(o) {
    const gagal = (t) => { throw new Error(t); }, a = S.addon ?? gagal("Addon Cosmetic Laughtale tidak terbaca"), nama = (x) => x.berkas.toLowerCase();
    const b = o.model ? S.barang.find((x) => nama(x).includes(o.model.toLowerCase())) : S.barang.length === 1 ? S.barang[0] : null;
    if (!b) gagal(S.barang.length ? `Pilih satu model: ${S.barang.map((x) => x.berkas).join(", ")}` : "Tidak ada model di file itu");
    S.aktif = S.barang.indexOf(b);
    if (o.tekstur) { const t = S.tekstur.find((x) => x.nama.toLowerCase().includes(o.tekstur.toLowerCase())) ?? gagal(`Gambar ${o.tekstur} tidak ada. Yang ada: ${S.tekstur.map((x) => x.nama).join(", ")}`); pakaiTekstur(b, t); b.teksturDipilih = true; }
    if (!b.tekstur) gagal(`Gambarnya belum terpasang. Yang ada: ${S.tekstur.map((x) => x.nama).join(", ") || "tidak ada PNG"}`);
    if (o.tempat) { const t = TEMPAT.find((x) => x.id === o.tempat); if (!a.slot.includes(t.id)) gagal(`Addon ini tidak punya tempat ${t.id}. Yang ada: ${a.slot.join(", ")}`); b.dasar = await pindahTempat(b, t); }
    if (o.geser) b.geser = o.geser; if (o.putar) b.putar = o.putar; if (o.ukuran) b.skala = o.ukuran / 100; if (o.bahan) { b.bahan = o.bahan; b.bahanDipilih = true; } if (o.bawaan) b.bawaan = o.bawaan;
    for (const [n, k] of Object.entries(o.kapan ?? {})) { const x = b.anim.find((y) => y.nama.toLowerCase() === n.toLowerCase() || y.nama.toLowerCase().split(".").pop() === n.toLowerCase()) ?? gagal(`Animasi ${n} tidak ada. Yang ada: ${b.anim.map((y) => y.nama).join(", ") || "tidak ada animasi"}`); b.kapan[x.nama] = k; }
    const d = b.data; d.nama = o.nama; d.id = jadiId(o.nama); d.info = o.keterangan ?? ""; d.dijual = o.dijual ?? true;
    if (o.tier) { if (!tierAda().some((t) => t.id === o.tier)) gagal(`Tier ${o.tier} tidak ada. Yang ada: ${tierAda().map((t) => t.id).join(", ")}`); d.tier = o.tier; } [d.harga, d.mata] = hargaTier(d.tier); if (o.mata) d.mata = o.mata; if (o.harga) d.harga = o.harga;
    const salah = await kerja("cek", { data: d, ganti: null }); if (salah.length) gagal(salah.map((x) => x.teks).join(". "));
    gambar(); await perbarui(true); if (b.galat) gagal(b.galat); await potret(b); hadap(BELAKANG.includes(b.tempat));
    const h = await kerja("pasang", { barang: { data: d, opsi: opsi(b), geo: b.geo[b.pilihGeo], anim: b.anim, tekstur: b.tekstur.png, ikon: b.ikon, bahan: b.bahan }, ganti: null }), s = await kerja("simpan", { naik: true });
    S.addon = s.addon; const isi = new Uint8Array(await s.blob.arrayBuffer()); let biner = ""; for (let i = 0; i < isi.length; i += 32768) biner += String.fromCharCode(...isi.subarray(i, i + 32768));
    return { isi: btoa(biner), id: d.id, label: { ...d }, tempat: b.tempat, kapan: b.kapan, versi: s.versi, cek: s.cek, catatan: [...daftarCatatan(b).map((x) => x.textContent), ...h.catatan.map((x) => x.teks)] };
}
// pintu untuk program yang membuka halaman ini sendiri, misalnya mcp/sematin-mcp.mjs
window.sematin = { siap: gambarSiap, terima, pasang: pasangDariLuar, addon: () => S.addon && { ...S.addon, harga: Object.fromEntries(tierAda().map((t) => [t.id, hargaTier(t.id)])) }, laporan: pesanan.laporan, atur: pesanan.aturDariLuar, efek: pesanan.efekDariLuar, gerak: (k) => { coba = k; panggung?.main(k); tulisGerakan(); }, pesan: () => [...document.querySelectorAll("#pesan .kabar p")].map((x) => x.textContent) };
ambil().then((l) => { if (l?.blob) { S.lalu = l; if (!S.addon) gambar(); } });

// ---------- tanpa internet ----------
if (!SATU && "serviceWorker" in navigator && isSecureContext) {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch((e) => console.warn("Simpanan tanpa internet belum bisa dibuat", e));
    navigator.serviceWorker.ready.then(() => { $("#teks-luring").textContent = "Sudah tersimpan di browser ini, bisa dibuka tanpa internet."; });
}
