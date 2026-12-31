// Tampilan "Lihat pesanan": pembeli membuka zip model buatannya, lalu mencoba efeknya di manekin.
import { interaksiOtomatis, jangkauan, jariJari } from "./inti/pameran.js?v=013e3011";

const rapi = (s) => String(s).split(":").pop().split(".").pop().replace(/[_-]+/g, " ").trim().replace(/^./, (c) => c.toUpperCase());
const SIMPAN = ["barang", "aktif", "langkah", "tekstur", "anim", "peta", "sumber", "semuaAnim", "paket", "petaPartikel", "rumus", "hasil"];

/** Pengganti gambar partikel bawaan Minecraft, yang tidak ikut di zip: titik kecil di tiap petak 8 piksel. */
export const TITIK = (() => { const w = 128, px = new Uint8Array(w * w * 4); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const a = Math.abs((x % 8) - 3.5) + Math.abs((y % 8) - 3.5); if (a < 4) px.set([255, 255, 255, 255], (y * w + x) * 4); } return { w, h: w, px, pengganti: true }; })();

/** @param {any} a alat dari app.js */
export function buatPesanan(a) {
    const { S, $, el, ik, tombol, kerja, kabar, lapisan, dariPaket, cariPartikel } = a, P = () => S.pesanan;
    let simpanan = null, jalan = -1, bilah = null;
    const panggung = () => a.panggung();
    const kosong = () => ({ barang: [], aktif: 0, langkah: 1, tekstur: [], anim: [], peta: {}, sumber: { deskripsi: [], rc: {}, kontrol: {}, partikel: {} }, semuaAnim: new Map(), paket: null, petaPartikel: new Map(), rumus: null, hasil: null });

    function buka() {
        if (P()) return; simpanan = Object.fromEntries(SIMPAN.map((k) => [k, S[k]]));
        Object.assign(S, kosong()); S.pesanan = { entity: new Map(), interaksi: [], partikel: [] };
        document.title = "Lihat pesanan, Sematin"; document.body.classList.add("pesanan"); panggung()?.pameran(true); a.segar();
    }
    function tutup() {
        if (!P()) return; panggung()?.pameran(false); Object.assign(S, simpanan); S.pesanan = null; simpanan = null; jalan = -1;
        document.body.classList.remove("pesanan"); document.title = "Sematin: pasang model Blockbench ke player"; a.segar();
    }
    /** Mulai dari kosong tiap ada zip baru. @returns file di dalamnya */
    async function bongkar(file) {
        const h = await kerja("bongkar", { file }); jalan = -1; panggung()?.berhenti(); panggung()?.tetapkan([]);
        Object.assign(S, kosong()); S.pesanan = { zip: h.interaksi, namaZip: file.length === 1 ? file[0].nama.split("/").pop().replace(/\.\w+$/, "") : "", entity: new Map(), interaksi: [], partikel: [] };
        return h.file;
    }
    /** Pisahkan yang dipakai di badan, yang dipegang, dan entity lepas yang hanya muncul lewat efek. */
    async function susun(entitas) {
        const p = P(), z = p.zip, desk = S.sumber.deskripsi, id = (d) => String(d.identifier).toLowerCase(), geo = (d) => Object.values(d.geometry ?? {}).map((x) => String(x).toLowerCase());
        const badan = new Set(desk.filter((d) => d.jenis !== "entity").flatMap(geo)), cari = (g) => S.barang.find((b) => b.geo[0].id.toLowerCase() === g);
        const lepas = desk.filter((d) => d.jenis === "entity").map((d) => ({ id: id(d), b: geo(d).map(cari).find(Boolean) })).filter((x) => x.b);
        for (const x of lepas) p.entity.set(x.id, { b: x.b, nama: rapi(x.id), ...(entitas[x.id] ?? {}) });
        for (const b of S.barang) b.jenis = b.geo[0].bones.some((t) => /item_slot|(right|left)item/i.test(t.ikat ?? "")) ? "pegang" : lepas.some((x) => x.b === b) && !badan.has(b.geo[0].id.toLowerCase()) ? "entity" : "pakai";
        let daftar = S.barang.filter((b) => b.jenis !== "entity"); if (!daftar.length) daftar = S.barang.filter((b) => b.jenis === "entity");
        if (z?.model.length) { const m = z.model.map((x) => { const b = cari(x.geometry); if (b && x.nama) b.data.nama = x.nama; return b; }).filter(Boolean); if (m.length) daftar = m; }
        p.semua = S.barang; S.barang = daftar; S.aktif = 0;
        const utama = new Set(daftar.filter((b) => b.jenis === "entity"));
        p.interaksi = z?.interaksi.length ? z.interaksi : interaksiOtomatis([...p.entity].filter(([, x]) => !utama.has(x.b)).map(([k, x]) => ({ id: k, nama: x.nama, lama: x.lama, ukuran: x.ukuran })));
        // semua gambar dibaca sekarang, supaya efeknya langsung muncul waktu ditekan
        for (const [k, x] of p.entity) { x.pemain = S.paket?.lahir(x.b.geo[0].id, k) ?? null; x.lapisan = await lapisan(x.pemain, x.b); }
        p.partikel = Object.keys(S.sumber.partikel); p.pengganti = p.partikel.filter((k) => cariPartikel(S.sumber.partikel[k].description?.basic_render_parameters?.texture)?.pengganti).length;
        const hilang = [...new Set(p.interaksi.flatMap((x) => x.langkah.flatMap((s) => s.entity && !p.entity.has(s.entity) ? [s.entity] : s.partikel && !S.sumber.partikel[s.partikel] ? [s.partikel] : [])))];
        if (z?.salah.length) kabar(`Ada langkah efek yang tidak terbaca: ${z.salah.slice(0, 3).join("; ")}`, "Efek lainnya tetap bisa dicoba.");
        if (hilang.length) kabar(`Tidak ada di dalam zip: ${hilang.slice(0, 3).join(", ")}${hilang.length > 3 ? `, dan ${hilang.length - 3} lagi` : ""}`, "Bagian efek itu tidak akan tampil.");
    }
    const lahir = (id) => { const x = P().entity.get(id); if (!x) return null; const pemain = S.paket?.lahir(x.b.geo[0].id, id) ?? null; if (pemain) pemain.sekali = 0; return { geo: x.b.geo[0], lapisan: x.lapisan, ukuran: x.ukuran, lama: x.lama, pemain }; };
    /** Tampilkan model yang dipilih. @returns true kalau modelnya bukan barang di badan, jadi sudah selesai di sini */
    async function tampil(b) {
        const pg = panggung(); if (!pg) return false; henti(); pg.tetapkan([]);
        if (b.jenis === "pakai") return false;
        const pemain = S.paket?.lahir(b.geo[0].id) ?? null, l = await lapisan(pemain, b); if (S.barang[S.aktif] !== b) return true;
        pg.pasang(null); b.pemain = pemain; pg.tetapkan([{ geo: b.geo[0], pemain, lapisan: l, ...(b.jenis === "pegang" ? { pegang: "kanan" } : { letak: [1.4, 0, 0.2], ukuran: [...P().entity.values()].find((x) => x.b === b)?.ukuran }) }]);
        return true;
    }
    function henti() { if (jalan < 0) return; panggung()?.berhenti(); selesai(); }
    function selesai() { jalan = -1; bilah = null; tandai(); }
    function tandai() { for (const t of document.querySelectorAll(".efek")) { const ya = Number(t.dataset.n) === jalan; t.setAttribute("aria-pressed", String(ya)); t.querySelector("use").setAttribute("href", ik(ya ? "square" : "play").firstChild.getAttribute("href")); t.querySelector("i").style.transform = "scaleX(0)"; } }
    async function mainkan(x, n) {
        if (n === jalan) return henti(); henti();
        const i = x.model ? S.barang.findIndex((b) => b.geo[0].id.toLowerCase() === x.model) : -1;
        if (i >= 0 && i !== S.aktif) { S.aktif = i; a.gambar(); await a.susunUlang(); }
        const b = S.barang[S.aktif], pg = panggung(); if (!pg) return;
        const pemain = b?.jenis === "pakai" ? dariPaket(b)?.pemain : b?.pemain;
        jalan = n; tandai(); bilah = document.querySelector(`.efek[data-n="${n}"] i`);
        pg.mainkan(x, { entity: lahir, partikel: (k) => S.sumber.partikel[k], pemain: pemain ? [pemain] : [], jangkau: jangkauan(x, (id) => { const y = P().entity.get(id); return y ? jariJari(y.b.geo[0]) * (y.ukuran ?? 1) * 1.15 : 0; }), maju: (u) => { if (bilah) bilah.style.transform = `scaleX(${u})`; }, selesai });
        if (matchMedia("(max-width: 960px)").matches) $(".panggung").scrollIntoView({ block: "nearest" });
    }
    const tombolEfek = (x, n) => el("button", { type: "button", className: "efek", "data-n": n, "aria-pressed": String(n === jalan), onclick: () => mainkan(x, n) }, ik("play"), el("span", {}, el("b", {}, x.nama), x.keterangan && el("span", {}, x.keterangan)), el("i"));

    function gambar() {
        const p = P(), b = S.barang[S.aktif], z = p.zip;
        $("#kepala").replaceChildren(el("div", {}, el("h1", {}, b ? z?.nama || (S.barang.length === 1 ? b.data.nama : p.namaZip) || "Pesananmu" : "Lihat model pesananmu"),
            el("p", {}, b ? z?.keterangan ?? "" : "Buka zip yang kamu terima. Modelnya langsung dipakai manekin, dan semua efeknya bisa dicoba tanpa membuka Minecraft"),
            S.barang.length > 1 && el("div", { className: "antre", role: "group", "aria-label": "Pilih model" }, S.barang.map((x, i) => el("button", { type: "button", "aria-current": String(i === S.aktif), onclick: () => { S.aktif = i; gambar(); a.susunUlang(); } }, x.data.nama || x.berkas)))));
        const pilih = (teks, kelas) => tombol(teks, () => $("#pilih").click(), kelas, "upload");
        if (!b) return $("#langkah").replaceChildren(el("li", { className: "polos" }, el("div", { className: "badan" }, el("div", { className: "wadah" }, el("p", {}, "Tarik zip-nya ke halaman ini, tidak perlu diekstrak"), el("div", { className: "baris" }, pilih("Pilih zip", "utama"))), el("p", { className: "ket" }, "Pakai skin-mu lewat tombol di atas manekin, supaya kelihatan cocok atau tidak"))));
        const kubus = b.geo[0].bones.reduce((n, t) => n + t.cubes.length, 0), ukuran = b.tekstur ? `${b.tekstur.w}×${b.tekstur.h} piksel` : "Tidak ada di zip", anim = S.semuaAnim.size;
        const baris = (nama, isi) => el("div", {}, el("dt", {}, nama), el("dd", {}, isi)), n0 = p.interaksi.length;
        $("#langkah").replaceChildren(el("li", { className: "polos" },
            n0 > 0 && el("div", { className: "badan" }, el("h2", {}, "Coba efeknya"), el("div", { className: "daftar-efek" }, p.interaksi.map(tombolEfek))),
            el("div", { className: "badan" }, el("h2", {}, "Isi modelnya"), el("dl", { className: "rincian" }, baris("Bentuk", `${a.ribu(kubus)} kubus`), baris("Texture", ukuran), anim > 0 && baris("Animasi", String(anim)), p.partikel.length > 0 && baris("Partikel", String(p.partikel.length))),
                p.partikel.length > 0 && el("details", {}, el("summary", {}, ik("chevron-down"), "Lihat partikelnya satu per satu"), el("div", {}, el("div", { className: "daftar-efek" }, p.partikel.slice(0, 40).map((k, i) => tombolEfek({ nama: rapi(k), keterangan: "", model: "", lama: 2, langkah: [{ detik: 0, partikel: k, letak: [0, 1, 1.5], putar: 0 }] }, n0 + i))))),
                p.pengganti > 0 && el("p", { className: "ket" }, `${p.pengganti} partikel memakai gambar bawaan Minecraft. Di sini diganti titik kecil`),
                el("p", { className: "ket" }, "Suara efeknya hanya terdengar di dalam game")),
            el("div", { className: "lanjut" }, pilih("Buka zip lain", "kedua"))));
    }
    return { buka, tutup, bongkar, susun, tampil, gambar };
}
