// Buat sendiri: orang yang cuma punya model, gambar, animasi, partikel, dan suara terpisah menyusunnya di sini sampai jadi item.
import { KAPAN_RACIK, RUANG, SIAP, SUARA_GAME, TEMPAT_RACIK, aturBaru, denganBunyi, efekBaru, gambarSiap, kemasRacikan, letakAwal, lukis, olah, reaksi, saluranLetak, saluranMata } from "./inti/racik.js?v=5c53c8ec";
import { batang, muatGeo, tebakKapan } from "./inti/model.js?v=5c53c8ec";
import { BAHAN, BAWAAN } from "./inti/tetapan.js?v=5c53c8ec";
import { Paket } from "./inti/asli.js?v=5c53c8ec";
import { Suara } from "./inti/suara.js?v=5c53c8ec";
import { jadiId } from "./inti/json.js?v=5c53c8ec";
import { tulisPng } from "./inti/png.js?v=5c53c8ec";

const SENJATA = /sword|pedang|katana|blade|bilah|tongkat|staff|wand|\baxe|kapak|palu|hammer|\bbow\b|busur|tombak|spear|\bgun|pistol|sabit|scythe|tool|weapon|senjata|perisai|shield|pick|dagger|belati|pisau|knife|trident|payung/;
const JARAK = [-16, 16, 1, 0.25, [-16, -8, 0, 8, 16], 0], PERSEN = [10, 400, 10, 1, [10, 100, 200, 300, 400], 100], DERAJAT = [-180, 180, 15, 1, [-180, -90, 0, 90, 180], 0], CEPAT = [10, 300, 10, 1, [10, 100, 200, 300], 100], KUAT = [0, 300, 10, 1, [0, 100, 200, 300], 100], TUNDA = [0, 3, 0.1, 0.05, [0, 1, 2, 3], 0], ULANG = [0, 10, 0.5, 0.1, [0, 2, 4, 6, 8, 10], 0], NADA = [0.5, 2, 0.1, 0.01, [0.5, 1, 1.5, 2], 1];

/** @param {any} a alat dari app.js */
export function buatRacik(a) {
    const { S, $, el, ik, tombol, kerja, kabar, aman, pilihan, isian, luncur, pilihanTexture, daftarCatatan, cariPartikel, jalurTexture, isiPx, coba, ubahJenis } = a;
    const R = { berkas: [], atur: new Map(), langkah: 1, hasil: null, h: null, buka: new Set(), url: "", berubah: false, mata: false, asalAnim: new Map(), partikel: {} };
    const kini = () => S.barang[S.aktif], atur = (b = kini()) => b && R.atur.get(kunci(b)), kunci = (b) => b.geo[b.pilihGeo].id.toLowerCase();
    const rapi = (s) => String(s).split(/[:.]/).pop().replace(/[_-]+/g, " ").trim().replace(/^./, (c) => c.toUpperCase());

    /** Beberapa animasi memukul boleh dipakai semua, karena dimainkan bergantian. */
    const tebak = (anim) => { const h = tebakKapan(anim); for (const x of anim) if (h[x.nama] === "tidak") { const k = tebakKapan([x])[x.nama]; if (k === "pukul") h[x.nama] = k; } return h; };
    /** File baru ditambahkan ke yang sudah ada. Nama yang sama diganti. */
    async function kumpul(file) {
        const h = await kerja("bongkar", { file }), ujung = (n) => n.split("/").pop().toLowerCase();
        if (h.racikan) { R.berkas = h.asal; R.atur = new Map([[h.racikan.geometry, h.racikan.atur]]); R.langkah = 2; }
        else { const baru = new Set(h.file.map((f) => ujung(f.nama))); R.berkas = [...R.berkas.filter((f) => !baru.has(ujung(f.nama))), ...h.file]; }
        return R.berkas;
    }
    function susun(h) {
        const p = S.pesanan; p.suara?.tutup(); p.suara = new Suara(h.paket.suara); p.suara.senyap = a.senyap(); R.partikel = { ...S.sumber.partikel };
        if (h.paket.deskripsi.length) kabar("File attachable di situ tidak dipakai", "Halaman ini menulis yang baru dari pengaturanmu. Untuk melihat yang asli, buka lewat Lihat pesanan.");
        for (const b of S.barang) {
            const nama = `${b.berkas} ${b.geo[0].id}`.toLowerCase(), tempat = b.geo[0].bones.some((x) => x.ikat) || !b.telaah.kerangka && SENJATA.test(nama) ? "tangan" : b.tempat, kapan = tebak(b.anim), lama = R.atur.get(kunci(b));
            if (!lama) R.atur.set(kunci(b), { ...aturBaru(b.data.nama || rapi(b.geo[0].id), tempat, kapan), geometry: kunci(b) }); else for (const x of b.anim) lama.anim[x.nama] ??= { kapan: kapan[x.nama], cepat: 100, kuat: 100, ulang: true };
        }
        S.aktif = Math.min(S.aktif, Math.max(0, S.barang.length - 1)); if (S.barang.length && h.lewat?.length === 0 && R.langkah === 1 && kini().tekstur) R.langkah = 2; rakit();
    }
    /** Susun ulang attachable-nya, lalu serahkan ke manekin. */
    function rakit() {
        const b = kini(), p = S.pesanan; R.hasil = null; R.h = null; if (!b) return;
        const at = atur(b), daftar = p.suara?.isi.daftar ?? {}, bahan = at.bahan || b.bahan;
        const h = R.h = olah({ geo: b.geo[b.pilihGeo], anim: b.anim, atur: { ...at, bahan }, kerangka: b.telaah.kerangka, partikel: Object.keys(R.partikel), suara: Object.keys(daftar) }), t = denganBunyi(h.d, h.animasi, h.kontrol, h.bunyi);
        S.sumber.partikel = { ...R.partikel, ...Object.fromEntries(Object.entries(h.buatan).map(([k, x]) => [k, x.particle_effect])) };
        for (const x of SIAP) { const k = gambarSiap(x.id); if (S.petaPartikel.get(k)?.w !== 8) S.petaPartikel.set(k, { w: 8, h: 8, px: lukis(x.id) }); }
        S.paket = new Paket({ deskripsi: [{ ...t.d, jenis: "pegang", slotPakai: h.slot.split(".").pop() || undefined }], rc: h.rc, kontrol: t.kontrol, partikel: S.sumber.partikel }, new Map(Object.entries(t.animasi)));
        p.alias = t.alias; p.suara.pakai = [...new Set(h.bunyi.map((x) => x.isi))].filter((n) => p.suara.periksa(n) === "tiruan"); p.bunyi = h.bunyi.map((x) => x.isi); p.tangan = "kanan";
        const geo = muatGeo(h.geo)[0]; geo.utuh = true; b.susunan = { keadaan: h.keadaan, catatan: [] };
        R.hasil = { ...b, geo: [geo], pilihGeo: 0, anim: [], jenis: h.tangan ? "pegang" : "pakai", idPaket: h.identitas, bahan, bahanDipilih: true, teksturDipilih: true, bawaan: "", tulang: "", mode: "sesuai", dasar: [0, 0, 0], geser: [0, 0, 0], skala: 1, putar: [0, 0, 0], paket: null, paketDari: null, lapisan: null, lihatAsli: true, tempat: h.tangan ? "kepala" : at.tempat, data: { ...b.data, slot: h.tangan ? "kepala" : at.tempat, id: h.id } };
    }
    function ubah(k, tulis = true) { R.berubah = true; buangUrl(); rakit(); if (tulis) gambar(); a.susunUlang().then(() => { if (k) coba(k); }); }
    const buangUrl = () => { if (R.url) URL.revokeObjectURL(R.url); R.url = ""; };
    /** Slider letak: cukup mengubah angka di animasi letaknya, tidak perlu menyusun ulang. */
    function geserkan() { const at = atur(); R.berubah = true; buangUrl(); for (const [isi, x, f] of [[R.h.isiLuar, at.letak.luar, saluranLetak], [R.h.isiMata, at.letak.mata, saluranMata]]) for (const n of R.h.bungkus) Object.assign(isi.bones[n], f(x)); }
    let jam; const nanti = (k) => { R.berubah = true; clearTimeout(jam); jam = setTimeout(() => ubah(k, false), 140); };

    // ---------- langkah ----------
    const terlipat = (kode, judul, ...isi) => el("details", { open: R.buka.has(kode), ontoggle: (e) => { if (e.target.open) R.buka.add(kode); else R.buka.delete(kode); } }, el("summary", {}, ik("chevron-down"), judul), el("div", {}, ...isi));
    const lanjut = (n, teks = "Lanjut") => el("div", { className: "lanjut" }, tombol(teks, () => ke(n), "utama"));
    const ke = (n) => { R.langkah = n; const b = kini(); if (b) R.sampai = Math.max(R.sampai ?? 1, n); gambar(); const x = $(`#langkah > li:nth-child(${n})`); x?.querySelector(".judul")?.focus({ preventScroll: true }); x?.scrollIntoView({ block: "nearest" }); };
    const pilihFile = (teks, kelas) => tombol(teks, () => $("#pilih").click(), kelas, "upload");

    function langkahFile(b) {
        const s = Object.keys(S.pesanan.suara?.isi.daftar ?? {}), q = Object.keys(R.partikel), baris = (nama, ada, isi, ket) => el("li", { className: ada ? "ada" : "" }, ik(ada ? "check" : "plus"), el("b", {}, nama), el("span", { title: ada ? isi : ket }, ada ? isi : ket));
        const sebut = (x) => `${x.slice(0, 2).map(rapi).join(", ")}${x.length > 2 ? `, dan ${x.length - 2} lagi` : ""}`;
        return [b && pilihanTexture(b),
            el("div", { className: "wadah" }, el("p", {}, b ? "Ada yang kurang? Tarik ke sini, yang sudah kamu atur tidak hilang" : "Tarik semua file-mu ke halaman ini. Terpisah tidak apa-apa, namanya juga bebas"), el("div", { className: "baris" }, pilihFile(b ? "Tambah file" : "Pilih file", b ? "kedua" : "utama"), !b && tombol("Coba contoh", a.contoh, "kedua"))),
            el("ul", { className: "berkas" }, baris("Model", b, b?.berkas, ".geo.json atau .bbmodel"), baris("Gambar", b?.tekstur, b?.tekstur?.nama, ".png"), baris("Animasi", b?.anim.length, sebut((b?.anim ?? []).map((x) => x.nama)), "Boleh kosong, .json"), baris("Partikel", q.length, sebut(q), "Boleh kosong, .json dan gambarnya"), baris("Suara", s.length, sebut(s), "Boleh kosong, .ogg atau .wav")),
            b && el("ul", { className: "catatan" }, daftarCatatan(b)), b?.tekstur && lanjut(2)];
    }
    function langkahTempat(b) {
        const at = atur(b), tangan = at.tempat === "tangan", x = at.letak[tangan && R.mata ? "mata" : "luar"], g = (nama, spek, baca, tulis) => luncur(nama, spek, baca, tulis, geserkan), kali = 1000;
        const pandang = (m) => { R.mata = m; a.mata(m); gambar(); };
        return [
            el("div", { className: "pilihan", role: "group", "aria-label": "Tempat pakai" }, TEMPAT_RACIK.map((t) => el("button", { type: "button", "aria-pressed": String(t.id === at.tempat), onclick: () => { if (t.id === at.tempat) return; at.tempat = t.id; at.letak = letakAwal(t.id); if (R.mata) { R.mata = false; a.mata(false); } a.hadap(t.id); ubah(); } }, el("b", {}, t.nama), el("span", {}, t.ket)))),
            el("div", { className: "isian" }, el("p", { className: "sub" }, "Geser sampai pas"),
                tangan && el("div", { className: "belah", role: "group", "aria-label": "Yang sedang diatur" }, [[false, "Dilihat orang lain"], [true, "Dari matamu sendiri"]].map(([m, n]) => el("button", { type: "button", "aria-pressed": String(R.mata === m), onclick: () => pandang(m) }, n))),
                g("Naik turun", JARAK, () => x.p[1], (v) => { x.p[1] = v; }), g("Maju mundur", JARAK, () => x.p[2], (v) => { x.p[2] = v; }), g("Samping", JARAK, () => x.p[0], (v) => { x.p[0] = v; }), g("Ukuran %", PERSEN, () => Math.round(x.s * kali) / 10, (v) => { x.s = v / 100; })),
            el("div", { className: "isian" }, el("p", { className: "sub" }, "Arahnya"), g("Miring depan", DERAJAT, () => x.r[0], (v) => { x.r[0] = v; }), g("Putar", DERAJAT, () => x.r[1], (v) => { x.r[1] = v; }), g("Miring samping", DERAJAT, () => x.r[2], (v) => { x.r[2] = v; })),
            el("div", { className: "lanjut" }, tombol("Kembalikan ke awal", () => { Object.assign(x, letakAwal(at.tempat)[tangan && R.mata ? "mata" : "luar"]); geserkan(); gambar(); }, "kedua")),
            isian("Bahan", pilihan([["", `Otomatis (${BAHAN.find((y) => y.id === b.bahan).nama.toLowerCase()})`], ...BAHAN.map((y) => [y.id, `${y.nama}: ${y.ket.toLowerCase()}`])], at.bahan, (v) => { at.bahan = v; ubah(null, false); })), lanjut(3)];
    }
    const contohGerak = (k) => k === "selalu" || k === "tidak" ? "diam" : k;
    function langkahGerak(b) {
        const at = atur(b), pukul = b.anim.filter((x) => at.anim[x.nama]?.kapan === "pukul").length;
        return [
            b.anim.length ? el("div", { className: "kartu-daftar" }, b.anim.map((x) => {
                const o = at.anim[x.nama], nama = rapi(x.nama), mati = o.kapan === "tidak", lagi = () => nanti(null);
                return el("div", { className: "kartu" }, el("div", { className: "anim" }, el("span", { title: x.nama }, nama), pilihan([...KAPAN_RACIK.map((k) => [k.id, k.nama]), ["tidak", "Jangan dipakai"]], o.kapan, (v) => { o.kapan = v; ubah(contohGerak(v)); })),
                    !mati && terlipat(`a${x.nama}`, [o.cepat !== 100 && `Kecepatan ${o.cepat}%`, o.kuat !== 100 && `ayunan ${o.kuat}%`].filter(Boolean).join(", ") || "Atur kecepatan dan ayunannya", x.isi.anim_time_update === undefined ? luncur("Kecepatan %", CEPAT, () => o.cepat, (v) => { o.cepat = v; }, lagi) : el("p", { className: "ket" }, "Kecepatannya diatur rumus di file animasinya sendiri"), luncur("Besar ayunan %", KUAT, () => o.kuat, (v) => { o.kuat = v; }, lagi),
                        !reaksi(o.kapan) && el("label", { className: "centang" }, el("input", { type: "checkbox", checked: o.ulang, onchange: (e) => { o.ulang = e.target.checked; ubah(contohGerak(o.kapan), false); } }), el("span", {}, "Ulangi terus", el("br"), el("span", { className: "ket" }, "Dimatikan: main sekali, lalu berhenti di pose terakhir")))));
            })) : el("p", {}, "Belum ada animasi. Tidak apa-apa, barangnya tetap ikut gerak badan. Kalau punya file animasinya, tarik ke halaman ini."),
            pukul > 1 && el("p", { className: "ket" }, `${pukul} animasi memukul dimainkan bergantian, seperti kombo`),
            isian("Gerakan tambahan", pilihan(BAWAAN.map((x) => [x.id, x.nama]), at.tambahan, (v) => { at.tambahan = v; ubah(v === "goyang" ? "jalan" : "diam", false); }), "Siap pakai, digabung dengan animasimu"),
            R.h?.catatan.length > 0 && el("ul", { className: "catatan" }, R.h.catatan.map((t) => el("li", { className: "awas" }, ik("triangle-alert"), el("span", {}, t)))), lanjut(4)];
    }
    function langkahEfek(b) {
        const at = atur(b), daftar = Object.keys(S.pesanan.suara?.isi.daftar ?? {}), kapan = KAPAN_RACIK.map((k) => [k.id, k.nama]);
        const kartu = (e, n) => {
            const partikel = e.jenis === "partikel", siap = e.isi.startsWith("siap:"), lagi = () => nanti(null), kode = `e${n}`;
            const isi = partikel ? [...Object.keys(R.partikel).map((x) => [x, `${rapi(x)} (file-mu)`]), ...SIAP.map((x) => [`siap:${x.id}`, x.nama])] : [...daftar.map((x) => [x, `${rapi(x)} (file-mu)`]), ...SUARA_GAME.map(([x, t]) => [x, t])];
            return el("div", { className: "kartu" }, el("div", { className: "kepala-kartu" }, el("b", {}, partikel ? "Partikel" : "Suara"), tombol("Coba", () => { S.pesanan.suara?.bangunkan(); coba(contohGerak(e.kapan)); if (!partikel) S.pesanan.suara?.putar(e.isi, e); }, "sepi", "play"), el("button", { type: "button", className: "tombol sepi kotak", "aria-label": `Hapus ${partikel ? "partikel" : "suara"} ${n + 1}`, onclick: () => { at.efek.splice(n, 1); R.buka.delete(kode); ubah(); } }, ik("trash-2"))),
                el("div", { className: "dua" }, isian("Yang mana", pilihan(isi, e.isi, (v) => { e.isi = v; if (partikel) e.warna = SIAP.find((x) => `siap:${x.id}` === v)?.warna ?? ""; ubah(contohGerak(e.kapan)); if (!partikel) S.pesanan.suara?.putar(v, e); })), isian("Kapan", pilihan(kapan, e.kapan, (v) => { e.kapan = v; ubah(contohGerak(v)); }))),
                terlipat(kode, partikel ? "Atur letak dan bentuknya" : "Atur nada dan waktunya",
                    partikel && siap && isian("Warna", el("input", { type: "color", value: e.warna, oninput: (x) => { e.warna = x.target.value; lagi(); } })),
                    partikel && siap && luncur("Jumlah %", PERSEN, () => e.jumlah, (v) => { e.jumlah = v; }, lagi), partikel && siap && luncur("Ukuran %", PERSEN, () => e.ukuran, (v) => { e.ukuran = v; }, lagi),
                    partikel && isian("Menempel di", pilihan([["", "Otomatis"], ...b.geo[b.pilihGeo].bones.filter((x) => x.cubes.length || x.poly_mesh).map((x) => [x.name, x.name])], e.tulang, (v) => { e.tulang = v; ubah(null, false); })),
                    partikel && luncur("Naik turun", JARAK, () => e.geser[1], (v) => { e.geser[1] = v; }, lagi), partikel && luncur("Maju mundur", JARAK, () => e.geser[2], (v) => { e.geser[2] = v; }, lagi), partikel && luncur("Samping", JARAK, () => e.geser[0], (v) => { e.geser[0] = v; }, lagi),
                    !partikel && luncur("Tinggi nada", NADA, () => e.pitch, (v) => { e.pitch = v; }, lagi), !partikel && luncur("Keras %", [0, 100, 10, 1, [0, 50, 100], 100], () => Math.round(e.volume * 100), (v) => { e.volume = v / 100; }, lagi),
                    (reaksi(e.kapan) || !partikel) && luncur("Tunda (detik)", TUNDA, () => e.tunda, (v) => { e.tunda = v; }, lagi), !reaksi(e.kapan) && luncur("Ulangi tiap (detik)", ULANG, () => e.ulang, (v) => { e.ulang = v; }, lagi),
                    !reaksi(e.kapan) && el("p", { className: "ket" }, partikel ? "Angka 0 berarti mengalir terus" : "Angka 0 berarti berbunyi sekali tiap kali mulai")));
        };
        const tambah = (jenis) => { at.efek.push(jenis === "partikel" ? efekBaru("partikel", Object.keys(R.partikel).find((x) => !at.efek.some((e) => e.isi === x)) ?? "siap:kilau") : efekBaru("suara", daftar.find((x) => !at.efek.some((e) => e.isi === x)) ?? SUARA_GAME[0][0])); ubah(contohGerak(at.efek.at(-1).kapan)); };
        return [at.efek.length ? el("div", { className: "kartu-daftar" }, at.efek.map(kartu)) : el("p", {}, "Beri kilau, api, atau bunyi. Pakai file-mu sendiri, atau yang sudah disediakan."),
            el("div", { className: "lanjut" }, tombol("Tambah partikel", () => tambah("partikel"), "kedua", "plus"), tombol("Tambah suara", () => tambah("suara"), "kedua", "plus")), lanjut(5, at.efek.length ? "Lanjut" : "Lewati")];
    }
    function langkahBawa(b) {
        const at = atur(b), h = R.h, nama = el("input", { type: "text", value: at.nama, maxLength: 32, autocomplete: "off", oninput: (e) => { at.nama = e.target.value; nanti(null); const k = $("#kepala h1"); if (k) k.textContent = at.nama || "Barang baru"; if (R.url) gambar(); } });
        if (!R.url) return [isian("Nama barang", nama, "Tampil di inventory"), el("div", { className: "lanjut" }, tombol("Jadikan addon", () => aman(buat), "utama")), el("p", { className: "ket" }, "Hasilnya satu file .mcaddon berisi item baru. Semua file teknisnya, termasuk attachable, sudah ditulis di dalamnya")];
        return [el("ul", { className: "catatan" }, el("li", { className: "lolos" }, ik("check"), el("span", {}, `${at.nama} sudah jadi`))),
            el("div", { className: "lanjut" }, el("a", { className: "tombol utama", href: R.url, download: `${h.id}.mcaddon`, onclick: () => { R.berubah = false; } }, ik("download"), "Unduh addon")),
            el("ol", { className: "ket urut" }, el("li", {}, "Buka file yang diunduh, Minecraft memasangnya sendiri"), el("li", {}, "Di pengaturan dunia, aktifkan di Behavior Packs dan Resource Packs"), el("li", {}, "Aktifkan cheat, lalu ketik ", el("code", {}, `/give @s ${h.identitas}`)), el("li", {}, h.tangan ? "Pegang barangnya" : "Pakai barangnya di slot armor")),
            el("p", { className: "ket" }, "Mau dipasang di server orang lain? Kirim file yang sama ke pemiliknya. Bisa dilihat di Lihat pesanan, dan bisa dibuka lagi di sini untuk diubah"), el("button", { type: "button", className: "taut ket kiri", onclick: () => { buangUrl(); gambar(); } }, "Ganti nama")];
    }
    async function keWav(blob) {
        const s = S.pesanan.suara; s.bangunkan(); const b = await s.alat.decodeAudioData(await blob.arrayBuffer()), n = b.numberOfChannels, out = new DataView(new ArrayBuffer(44 + b.length * n * 2)), tulis = (o, t) => [...t].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
        tulis(0, "RIFF"); out.setUint32(4, 36 + b.length * n * 2, true); tulis(8, "WAVEfmt "); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, n, true); out.setUint32(24, b.sampleRate, true); out.setUint32(28, b.sampleRate * n * 2, true); out.setUint16(32, n * 2, true); out.setUint16(34, 16, true); tulis(36, "data"); out.setUint32(40, b.length * n * 2, true);
        for (let c = 0; c < n; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) out.setInt16(44 + (i * n + c) * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true); } return new Uint8Array(out.buffer);
    }
    async function buat() {
        clearTimeout(jam); const b = kini(), at = atur(b); if (!at.nama.trim() || !jadiId(at.nama)) throw Object.assign(new Error("Beri nama barangnya dulu"), { saran: "Pakai huruf biasa atau angka." });
        if (!b.tekstur) throw Object.assign(new Error("Gambarnya belum ada"), { saran: "Tarik file PNG-nya ke halaman ini." });
        if (R.mata) { R.mata = false; a.mata(false); } coba("diam"); rakit(); await a.susunUlang(); const h = R.h, byt = async (x) => new Uint8Array(await x.arrayBuffer()); at.versi++;
        const pakai = Object.fromEntries(Object.values(h.d.particle_effects ?? {}).filter((p) => R.partikel[p]).map((p) => [p, { format_version: "1.10.0", particle_effect: R.partikel[p] }])), gambarP = new Map();
        for (const x of Object.values(pakai)) { const j = x.particle_effect.description?.basic_render_parameters?.texture, t = j && cariPartikel(j); if (t?.png) gambarP.set(j, t.png); }
        for (const e of at.efek) if (e.isi.startsWith("siap:")) { const s = e.isi.slice(5); gambarP.set(gambarSiap(s), await tulisPng(8, 8, lukis(s))); }
        const suara = [], sd = S.pesanan.suara; for (const n of new Set(h.bunyi.map((x) => x.isi))) { const f = sd.berkasDari(n); if (!f) continue; const cocok = /^(ogg|wav)$/.test(f.jenis); suara.push({ id: n, nama: `${jadiId(f.jalur.split("/").pop())}.${cocok ? f.jenis : "wav"}`, isi: cocok ? await byt(f.blob) : await keWav(f.blob) }); }
        const ikon = await a.ikon(h.tangan, at.tempat), asal = []; for (const f of R.berkas) asal.push([f.nama.split("/").pop(), await byt(f.blob)]);
        const { blob } = await kerja("bungkus", { isi: kemasRacikan({ h, atur: at, tekstur: b.tekstur.png, ikon, partikel: pakai, gambarPartikel: [...gambarP], suara, asal }) });
        buangUrl(); R.url = URL.createObjectURL(new Blob([blob], { type: "application/octet-stream" })); gambar();
    }

    const LANGKAH = [
        { judul: "File-mu", ringkas: (b) => b.berkas, isi: langkahFile }, { judul: "Dipakai di mana", ringkas: (b) => TEMPAT_RACIK.find((t) => t.id === atur(b).tempat).nama, isi: langkahTempat },
        { judul: "Gerakan", ringkas: (b) => { const n = b.anim.filter((x) => atur(b).anim[x.nama]?.kapan !== "tidak").length; return n ? `${n} animasi` : ""; }, isi: langkahGerak },
        { judul: "Efek dan suara", ringkas: (b) => atur(b).efek.length ? `${atur(b).efek.length} efek` : "", isi: langkahEfek }, { judul: "Bawa ke Minecraft", ringkas: () => R.url ? "Selesai" : "", isi: langkahBawa },
    ];
    function gambar() {
        const b = kini(), gulung = scrollY; if (!b) R.langkah = 1; $("#bunyi").hidden = !(S.pesanan.bunyi.length > 0); a.tulisBunyi();
        $("#kepala").replaceChildren(el("div", {}, el("h1", {}, b ? atur(b).nama || "Barang baru" : "Jadikan modelmu item Minecraft"), !b && el("p", {}, "Atur letak, gerakan, dan efeknya langsung di manekin. Tidak perlu menulis attachable atau kode apa pun"),
            S.barang.length > 1 && el("div", { className: "antre", role: "group", "aria-label": "Pilih model" }, S.barang.map((x, i) => el("button", { type: "button", "aria-current": String(i === S.aktif), onclick: () => { S.aktif = i; buangUrl(); rakit(); gambar(); a.hadap(atur().tempat); a.susunUlang(); } }, atur(x).nama)))));
        $("#langkah").replaceChildren(...LANGKAH.map((l, i) => { const n = i + 1, buka = R.langkah === n, boleh = n === 1 || Boolean(b?.tekstur), beres = n === 5 ? Boolean(R.url) : boleh && b && (n === 1 ? Boolean(b.tekstur) : (R.sampai ?? 1) > n);
            return el("li", { className: `${buka ? "buka" : ""} ${beres ? "beres" : ""}` }, el("span", { className: "kancing", "aria-hidden": "true" }, beres && !buka ? ik("check") : String(n)), el("button", { type: "button", className: "judul", disabled: !boleh, "aria-expanded": String(buka), onclick: () => ke(n) }, el("b", {}, l.judul), el("span", {}, !buka && beres ? l.ringkas(b) : "")), buka && el("div", { className: "badan" }, l.isi(b))); }));
        if (R.gambarLangkah === R.langkah) scrollTo({ top: gulung }); R.gambarLangkah = R.langkah;
    }
    return { R, kumpul, susun, gambar, rakit, mulai: () => R.berkas, bawa: (file, at) => { R.berkas = file; R.langkah = 2; if (at) R.atur = at; }, keluar: () => { R.mata = false; } };
}
