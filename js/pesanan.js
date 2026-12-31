// Tampilan "Lihat pesanan": pembeli membuka zip model buatannya, lalu mencoba efeknya di manekin.
import { TULANG_BADAN, Paket } from "./inti/asli.js?v=4852b49a";
import { geoDariBlok, jalurBlok, rupaBlok } from "./inti/blok.js?v=4852b49a";
import { periksaKemampuan, suaraDipakai } from "./inti/kemampuan.js?v=4852b49a";
import { gayaOtomatis, interaksiOtomatis, jangkauan, jariJari } from "./inti/pameran.js?v=4852b49a";
import { Suara } from "./inti/suara.js?v=4852b49a";
import { TEMPAT_PAKAI, pakaikan, poseSendiri } from "./inti/pakaikan.js?v=4852b49a";
import { batas, muatGeo, tebakKapan, uvKeluar } from "./inti/model.js?v=4852b49a";
import { KAPAN } from "./inti/tetapan.js?v=4852b49a";

const rapi = (s) => String(s).split(":").pop().split(".").pop().replace(/[_-]+/g, " ").trim().replace(/^./, (c) => c.toUpperCase());
const SIMPAN = ["barang", "aktif", "langkah", "tekstur", "anim", "peta", "sumber", "semuaAnim", "paket", "petaPartikel", "rumus", "hasil"];

/** Pengganti gambar partikel bawaan Minecraft, yang tidak ikut di zip: titik kecil di tiap petak 8 piksel. */
export const TITIK = (() => { const w = 128, px = new Uint8Array(w * w * 4); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const a = Math.abs((x % 8) - 3.5) + Math.abs((y % 8) - 3.5); if (a < 4) px.set([255, 255, 255, 255], (y * w + x) * 4); } return { w, h: w, px, pengganti: true }; })();

/** Block yang gambarnya tidak ada di zip: abu-abu polos. */
const KOSONG = { w: 1, h: 1, px: new Uint8Array([150, 150, 150, 255]) };

const kecilkan = (x) => String(x ?? "").toLowerCase().replace(/[_\s-]+/g, " ");
const SENJATA = /sword|pedang|katana|blade|bilah|tongkat|staff|wand|\baxe|kapak|palu|hammer|\bbow\b|busur|tombak|spear|\bgun|pistol|sabit|scythe|tool|weapon|senjata|perisai|shield|pick|dagger|belati|pisau|knife|trident|payung/;
/** @param {any} a alat dari app.js */
export function buatPesanan(a) {
    const { S, $, el, ik, tombol, kerja, kabar, lapisan, dariPaket, cariPartikel, rakit, isiPx, pilihan, isian, pilihanTexture, jalurTexture } = a, P = () => S.pesanan;
    let simpanan = null, jalan = -1, bilah = null, giliran = 0, senyap = false;
    const baru = (x = {}) => ({ entity: new Map(), blok: new Map(), interaksi: [], partikel: [], gaya: [], bunyi: [], catatan: [], bersama: false, pakai: new Set(), tangan: "kanan", suara: null, ...x });
    const panggung = () => a.panggung();
    const kosong = () => ({ barang: [], aktif: 0, langkah: 1, tekstur: [], anim: [], peta: {}, sumber: { deskripsi: [], rc: {}, kontrol: {}, partikel: {} }, semuaAnim: new Map(), paket: null, petaPartikel: new Map(), rumus: null, hasil: null });

    function buka() {
        if (P()) return; simpanan = Object.fromEntries(SIMPAN.map((k) => [k, S[k]]));
        Object.assign(S, kosong()); S.pesanan = baru();
        document.title = "Lihat pesanan, Sematin"; document.body.classList.add("pesanan"); panggung()?.pameran(true); a.segar();
    }
    function tutup() {
        if (!P()) return; P().suara?.tutup(); const pg = panggung(); if (pg) { pg.pameran(false); pg.onSuara = null; } $("#mata").hidden = $("#bunyi").hidden = true; $("#balik").hidden = false; Object.assign(S, simpanan); S.pesanan = null; simpanan = null; jalan = -1;
        document.body.classList.remove("pesanan"); document.title = "Sematin: pasang model Blockbench ke player"; a.segar();
    }
    /** Mulai dari kosong tiap ada zip baru. @returns file di dalamnya */
    async function bongkar(file) {
        const h = await kerja("bongkar", { file }); jalan = -1; P().suara?.tutup(); { const pg = panggung(); if (pg) { pg.berhenti(); pg.tetapkan([]); pg.tambahan([]); pg.orangPertama(false); } }
        Object.assign(S, kosong()); S.pesanan = baru({ zip: h.interaksi, skrip: h.skrip, namaZip: file.length === 1 ? file[0].nama.split("/").pop().replace(/\.\w+$/, "") : "" });
        return h.file;
    }
    /** Pisahkan yang dipakai di badan, yang dipegang, dan entity lepas yang hanya muncul lewat efek. */
    async function susun(h) {
        const p = P(), z = p.zip, { entitas, suara, blok, blokRp, gambarBlok, bergilir } = h.paket, desk = S.sumber.deskripsi, kecil = (x) => String(x).toLowerCase(), id = (d) => kecil(d.identifier), geo = (d) => Object.values(d.geometry ?? {}).map(kecil);
        S.paket ??= new Paket(S.sumber, S.semuaAnim); p.suara = new Suara(suara); p.suara.senyap = senyap; p.blokRp = blokRp;
        const cari = (g) => S.barang.find((b) => b.geo[0].id.toLowerCase() === g), dipegang = new Set(desk.filter((d) => d.jenis === "pegang").flatMap(geo)), badan = new Set([...dipegang, ...desk.filter((d) => d.jenis === "player").flatMap(geo)]), milikEntity = new Set(desk.filter((d) => d.jenis === "entity").flatMap(geo));
        // beberapa item atau entity boleh memakai bentuk yang sama dengan gambar berbeda, jadi masing-masing dapat barangnya sendiri
        const punya = (d) => {
            const asal = geo(d).map(cari).find(Boolean); if (!asal) return null; const bawaan = asal.geo[0].bawaan, b = asal.idPaket ? { ...asal, data: { ...asal.data }, paket: null, paketDari: null, lapisan: null } : asal; if (b !== asal) S.barang.push(b);
            b.idPaket = id(d); if (b !== asal || bawaan) { b.data.nama = rapi(b.idPaket); const t = Object.values(d.textures ?? {}).map((j) => S.tekstur.find((x) => jalurTexture(x).endsWith(`/${kecil(j)}`))).find(Boolean); if (t) { b.tekstur = t; b.bahan = t.nyala ? "nyala" : t.bening > 0.02 ? "bening" : "biasa"; } } return b;
        };
        for (const d of desk) if (d.jenis === "pegang") punya(d);
        const lepas = desk.filter((d) => d.jenis === "entity").map((d) => ({ id: id(d), b: punya(d) })).filter((x) => x.b);
        for (const x of lepas) p.entity.set(x.id, { b: x.b, nama: rapi(x.id), ...(entitas[x.id] ?? {}) });
        // attachable yang bertumpu pada tulang badan adalah armor, sisanya barang di tangan
        const diTangan = (b) => { const t = b.geo[0].bones; return t.some((x) => /item_slot|(right|left)item/i.test(x.ikat ?? "")) || dipegang.has(b.geo[0].id.toLowerCase()) && !t.some((x) => TULANG_BADAN.has(kecil(x.name)) || TULANG_BADAN.has(kecil(x.parent))); };
        for (const b of S.barang) { const g = b.geo[0].id.toLowerCase(); b.jenis = diTangan(b) ? "pegang" : milikEntity.has(g) && !badan.has(g) ? "entity" : "pakai"; }
        // tidak ada yang memberi tahu cara pakainya: ditebak dari namanya dan animasinya, lalu bisa diganti sendiri
        const disebut = new Set(desk.flatMap(geo));
        for (const b of S.barang) if ((b.jenis === "pakai" || b.jenis === "pegang") && !b.idPaket && !disebut.has(b.geo[0].id.toLowerCase())) {
            const kapan = tebakKapan(b.anim); for (const x of b.anim) if (kapan[x.nama] === "tidak" && tebakKapan([x])[x.nama] === "pukul") kapan[x.nama] = "pukul";
            const senjata = SENJATA.test([b.berkas, b.geo[0].id, ...b.geo[0].bones.map((x) => x.name)].join(" ").toLowerCase().replace(/_/g, " ")); b.mentah = { pose: Object.values(poseSendiri(b.geo[0], b.anim) ?? {}), tempat: b.jenis === "pegang" || senjata && !b.telaah?.kerangka ? "tangan" : b.tempat, kapan };
        }
        // block: satu tombol tiap block, bentuknya mengikuti state yang dipilih
        const bentukBlok = new Set(blok.flatMap(geoDariBlok)), jadiBlok = [];
        const gambarDari = (n) => { const j = jalurBlok(n, gambarBlok).toLowerCase().replace(/\.\w+$/, ""), t = S.tekstur.find((x) => jalurTexture(x).endsWith(`/${j}`)), f = bergilir.find((x) => kecil(x?.flipbook_texture) === j || x?.atlas_tile === n); return { t, f }; };
        for (const x of blok) {
            const state = Object.fromEntries(Object.entries(x.state).map(([n, v]) => [n, v.includes("north") ? "north" : v[0]])), r = rupaBlok(x, state, blokRp[x.id]), b = cari(r.geo); if (!b) { p.catatan.push(`Bentuk block ${rapi(x.id)} tidak ada di zip`); continue; }
            const isi = [x.komponen, ...x.permutasi.map((y) => y.components ?? {})].flatMap((c) => Object.values(c["minecraft:material_instances"] ?? {})).map((y) => y?.texture).concat(Object.values(r.isi).map((y) => y.tekstur)).filter(Boolean); x.gambar = new Map();
            for (const n of new Set(isi)) { const y = gambarDari(n); if (y.t) x.gambar.set(n, { t: await isiPx(y.t), f: y.f }); else p.catatan.push(`Gambar block ${n} tidak ada di zip`); }
            const y = { ...b, jenis: "blok", blok: x, state, data: { ...b.data, nama: rapi(x.id) }, tekstur: x.gambar.values().next().value?.t ?? b.tekstur }; jadiBlok.push(y); p.blok.set(x.id, y);
        }
        const lain = S.barang.filter((b) => !bentukBlok.has(b.geo[0].id.toLowerCase()) || badan.has(b.geo[0].id.toLowerCase()));
        let daftar = [...lain.filter((b) => b.jenis !== "entity"), ...jadiBlok]; if (!daftar.length) daftar = lain;
        if (z?.model.length) { const m = z.model.map((x) => { const b = p.blok.get(x.geometry) ?? cari(x.geometry); if (b && x.nama) b.data.nama = x.nama; if (b && x.tangan) b.tangan = x.tangan; return b; }).filter(Boolean); if (m.length) daftar = [...new Set(m)]; }
        p.semua = S.barang; S.barang = daftar; S.aktif = 0; p.tangan = z?.tangan || "";
        // dipakai bersamaan: satu barang per tempat dulu, sisanya tinggal ditambah sendiri
        const penuh = new Set(); let tangan = 0; for (const b of daftar) { const k = b.jenis === "pegang" ? `tangan${tangan++}` : b.jenis === "pakai" ? b.tempat : b; if (z?.model.length ? tangan < 3 : !penuh.has(k) && tangan < 3) p.pakai.add(b); penuh.add(k); }
        p.bersama = Boolean(z?.bersama) && daftar.length > 1;
        const utama = new Set(daftar.filter((b) => b.jenis === "entity")), semuaAnim = [...S.semuaAnim], bunyi = Object.keys(suara.daftar);
        // animasi yang isinya hanya tulang badan player, dan tidak dimiliki model lain: emote, yang di game dijalankan script
        const punyaLain = new Set(desk.filter((d) => d.jenis !== "player").flatMap((d) => Object.values(d.animations ?? {}))), dariPlayer = new Set(S.paket.badan()?.daftar.map((x) => x.a) ?? []);
        p.gaya = gayaOtomatis(semuaAnim.filter(([n, x]) => { const t = Object.keys(x?.bones ?? {}).map(kecil); return t.length && t.every((y) => TULANG_BADAN.has(y) || /^(left|right)item$/.test(y)) && !punyaLain.has(n) && !dariPlayer.has(x) && !S.paket.bawaan.has(x); }));
        p.interaksi = z?.interaksi.length ? z.interaksi : [...interaksiOtomatis([...p.entity].filter(([, x]) => !utama.has(x.b)).map(([k, x]) => ({ id: k, nama: x.nama, lama: x.lama, ukuran: x.ukuran }))), ...p.gaya];
        p.suara.pakai = suaraDipakai(h.paket, semuaAnim, p.interaksi).filter((n) => p.suara.periksa(n) === "tiruan"); p.bunyi = [...bunyi.filter((n) => !p.suara.periksa(n)), ...p.suara.pakai];
        // semua gambar dibaca sekarang, supaya efeknya langsung muncul waktu ditekan
        for (const [k, x] of p.entity) { x.pemain = S.paket?.lahir(x.b.geo[0].id, k) ?? null; x.lapisan = await lapisan(x.pemain, x.b); }
        p.partikel = Object.keys(S.sumber.partikel); p.pengganti = p.partikel.filter((k) => cariPartikel(S.sumber.partikel[k].description?.basic_render_parameters?.texture)?.pengganti).length;
        const ada = (s) => s.entity ? p.entity.has(s.entity) : s.partikel ? S.sumber.partikel[s.partikel] : s.animasi ? S.semuaAnim.has(s.animasi) : s.blok ? p.blok.has(s.blok) : true, hilang = [...new Set(p.interaksi.flatMap((x) => x.langkah.filter((s) => !ada(s)).map((s) => s.entity ?? s.partikel ?? s.animasi ?? s.blok)))];
        if (z?.salah.length) kabar(`Ada langkah efek yang tidak terbaca: ${z.salah.slice(0, 3).join("; ")}`, "Efek lainnya tetap bisa dicoba.");
        if (hilang.length) kabar(`Tidak ada di dalam zip: ${hilang.slice(0, 3).join(", ")}${hilang.length > 3 ? `, dan ${hilang.length - 3} lagi` : ""}`, "Bagian efek itu tidak akan tampil.");
        const dalamZip = (j) => S.tekstur.some((t) => jalurTexture(t).endsWith(`/${kecil(j).replace(/\.\w+$/, "")}`));
        p.catatan.push(...periksaKemampuan({ paket: h.paket, anim: semuaAnim, geo: p.semua.map((b) => b.geo[0]), ada: dalamZip, interaksi: p.interaksi, skrip: p.skrip, bertulis: Boolean(z?.interaksi.length), lewat: h.lewat, periksaSuara: (n) => p.suara.periksa(!suara.daftar[n] && S.barang.some((b) => b.mentah) && bunyi.find((x) => x.split(".").pop() === kecil(n).split(".").pop()) || n) }));
    }
    /** Zip tanpa model tetap berguna kalau ada partikel, suara, atau gerakan badan di dalamnya. */
    const adaIsi = (h) => Object.keys(h.paket.partikel).length > 0 || Object.keys(h.paket.suara.daftar).length > 0 || h.anim.some((a) => a.anim.some((x) => Object.keys(x.isi?.bones ?? {}).some((n) => TULANG_BADAN.has(n.toLowerCase()))));
    /** Bagian panggung yang tidak bergantung pada barangnya: suara dan gerak badan. */
    function siapkan() {
        const pg = panggung(), p = P(); if (!pg) return; pg.onSuara = (n, o) => P()?.suara?.putar(n, o);
        if (S.paket && p.gayaDari !== S.paket) { p.gayaDari = S.paket; pg.gaya({ pemain: S.paket.badan() ?? S.paket.polos(), anim: S.semuaAnim }); } else if (!S.paket) pg.gaya(null);
    }
    const terpakai = () => (P().bersama ? S.barang.filter((b) => P().pakai.has(b)) : [S.barang[S.aktif]].filter(Boolean)).map((b) => b.mentah ? siapPakai(b) : b);
    /** Model tanpa attachable dibuatkan pemasangannya. Hasilnya disimpan sampai pengaturan atau gambarnya berganti. */
    function siapPakai(b) {
        const m = b.mentah, kunci = JSON.stringify([m.tempat, m.kapan, b.bahan, S.tekstur.indexOf(b.tekstur)]); if (m.kunci === kunci) return m.hasil;
        const h = pakaikan({ geo: b.geo[0], anim: b.anim, atur: { tempat: m.tempat, kapan: m.kapan, bahan: b.bahan }, kerangka: b.telaah?.kerangka, partikel: Object.keys(S.sumber.partikel), suara: Object.keys(P().suara?.isi.daftar ?? {}) }), g = muatGeo(h.geo)[0]; g.utuh = true;
        const paket = new Paket({ deskripsi: [h.d], rc: h.rc, kontrol: h.kontrol, partikel: S.sumber.partikel }, new Map(Object.entries(h.animasi))), pemain = paket.lahir(g.id, h.d.identifier); g.id = b.geo[0].id; m.kunci = kunci; m.catatan = h.catatan; b.susunan = { keadaan: h.keadaan, catatan: [] };
        return m.hasil = { ...b, mentah: null, asal: b, geo: [g], pilihGeo: 0, anim: [], jenis: h.tangan ? "pegang" : "pakai", pemainku: pemain, paket: { pemain, asli: true, gerakkan: pemain.tulang() }, paketDari: S.paket, paketGeo: 0, paketSlot: b.data.slot, lapisan: null, lihatAsli: true, tempat: h.tangan ? "kepala" : m.tempat, mode: "sesuai", tulang: "", bawaan: "", dasar: [0, 0, 0], geser: [0, 0, 0], skala: 1, putar: [0, 0, 0] };
    }
    /** Bagi barang ke tangan. Barang pertama di kanan, kedua di kiri, kecuali tangannya sudah ditentukan. */
    function keTangan(daftar) {
        const p = P(), bebas = ["kanan", "kiri"], h = [];
        for (const b of daftar) { const mau = daftar.length > 1 ? b.tangan : p.tangan || b.tangan, t = mau === "dua" && daftar.length === 1 ? [...bebas] : [bebas.includes(mau) ? mau : bebas[0]]; for (const x of t) if (bebas.includes(x)) { bebas.splice(bebas.indexOf(x), 1); h.push([b, x]); } }
        return h;
    }
    /** Block menurut state-nya, siap diberikan ke panggung. Block bertumpuk menjadi beberapa bagian. */
    function rupa(b, state, letak, putar = 0) {
        const x = b.blok, p = P(), h = [];
        for (let i = 0; i < (x.susun?.jumlah ?? 1); i++) {
            const r = rupaBlok(x, { ...state, ...(x.susun ? { "minecraft:multi_block_part": i } : {}) }, p.blokRp[x.id]), g = p.semua.find((y) => y.geo[0].id.toLowerCase() === r.geo)?.geo[0]; if (!g) continue;
            const lapis = Object.entries(r.isi).map(([wajah, y]) => {
                const { t, f } = x.gambar.get(y.tekstur) ?? {}, n = f && t ? Math.max(1, Math.round(t.h / (t.w * (Number(f.replicate) || 1)))) : 1, urut = Array.isArray(f?.frames) && f.frames.length ? f.frames : null, detik = (Number(f?.ticks_per_frame) || 1) / 20;
                return { wajah, syarat: () => 1, bahan: [], tampak: [], kilau: null, terang: false, nomor: null, gambar: [t ?? KOSONG], paksa: y.cara === "blend" ? "bening" : "biasa", tanda: false, uv: n > 1 ? { geser: [() => 0, (k) => { const m = Math.floor((k.q.life_time ?? 0) / detik), a = urut ? urut[m % urut.length] : m % n; return (a % n) / n; }], skala: [() => 1, () => 1 / n] } : null };
            });
            h.push({ geo: g, pemain: null, lapisan: lapis, letak: [letak[0], letak[1] + i * (x.susun?.arah ?? 1), letak[2]], putar, blok: r });
        }
        return h;
    }
    const lahir = (id) => { const x = P().entity.get(id); if (!x) return null; const pemain = S.paket?.lahir(x.b.geo[0].id, id) ?? null; if (pemain) pemain.sekali = 0; return { geo: x.b.geo[0], lapisan: x.lapisan, ukuran: x.ukuran, lama: x.lama, pemain }; };
    /** Tampilkan yang dipilih, sendiri atau bersamaan. @returns barang di badan yang masih perlu dipasang app.js, atau null kalau sudah selesai di sini */
    async function tampil() {
        const pg = panggung(), g = ++giliran; if (!pg) return null; henti();
        const p = P(), semua = terpakai(), badan = semua.filter((b) => b.jenis === "pakai"), tetap = []; let samping = 0;
        for (const [b, pegang] of keTangan(semua.filter((b) => b.jenis === "pegang"))) { const pemain = b.pemainku ?? S.paket?.lahir(b.geo[0].id, b.idPaket) ?? null; b.pemain = pemain; tetap.push({ geo: b.geo[0], pemain, lapisan: await lapisan(pemain, b), pegang }); }
        for (const b of semua) {
            const letak = [[1.4, -1.4, 3, -3][samping % 4], 0, 0.2 - Math.floor(samping / 4) * 1.8];
            if (b.jenis === "blok") { tetap.push(...rupa(b, b.state, letak)); samping++; }
            if (b.jenis === "entity") { const pemain = b.pemain = S.paket?.lahir(b.geo[0].id, b.idPaket) ?? null; tetap.push({ geo: b.geo[0], pemain, lapisan: await lapisan(pemain, b), letak, ukuran: [...p.entity.values()].find((x) => x.b === b)?.ukuran }); samping++; }
        }
        // barang dari file player yang sama saling tahu apa saja yang sedang dipakai
        const pemain = badan.map((b) => dariPaket(b)?.pemain).filter(Boolean); for (const x of pemain) x.sendiri ??= x.prop; for (const x of pemain) x.prop = Object.assign({}, ...pemain.map((y) => y.sendiri), x.sendiri);
        const ikut = []; for (const b of badan.slice(1)) try { ikut.push(await rakit(b)); } catch (e) { kabar(e.message, e.saran); }
        if (g !== giliran || P() !== p) return null;
        if (!badan.length) pg.pasang(null); pg.tambahan(ikut); pg.tetapkan(tetap);
        const ada = tetap.some((x) => x.pegang); if (!ada && pg.pertama) mata(false); $("#mata").hidden = !ada; return badan[0] ?? null;
    }
    function mata(ya) { panggung()?.orangPertama(ya); $("#mata").setAttribute("aria-pressed", String(ya)); $("#balik").hidden = ya; }
    $("#mata").onclick = () => mata(!panggung()?.pertama);
    function tulisBunyi() { const t = $("#bunyi"); t.querySelector("span").textContent = senyap ? "Suara mati" : "Suara nyala"; t.querySelector("use").setAttribute("href", ik(senyap ? "volume-x" : "volume-2").firstChild.getAttribute("href")); t.setAttribute("aria-pressed", String(!senyap)); t.title = senyap ? "Suara mati" : "Suara nyala"; }
    $("#bunyi").onclick = () => { senyap = !senyap; P()?.suara?.atur(senyap); tulisBunyi(); };
    // browser baru mengizinkan suara sesudah halaman disentuh
    for (const n of ["pointerup", "keydown"]) addEventListener(n, () => { const s = P()?.suara; if (s && !s.alat && s.isi.berkas.length + s.pakai.length) s.siapkan().then(() => { if (s.gagal.length) kabar(`Suara yang tidak bisa dibaca browser ini: ${s.gagal.slice(0, 3).join(", ")}`, "Simpan ulang sebagai .ogg Vorbis atau .wav."); }); else if (s?.alat) s.bangunkan(); }, { capture: true });
    function henti() { if (jalan < 0) return; panggung()?.berhenti(); selesai(); }
    function selesai() { jalan = -1; bilah = null; tandai(); }
    function tandai() { for (const t of document.querySelectorAll(".efek")) { const ya = Number(t.dataset.n) === jalan; t.setAttribute("aria-pressed", String(ya)); t.querySelector("use").setAttribute("href", ik(ya ? "square" : "play").firstChild.getAttribute("href")); t.querySelector("i").style.transform = "scaleX(0)"; } }
    async function mainkan(x, n) {
        if (n === jalan) return henti(); henti();
        const i = x.model ? S.barang.findIndex((b) => b.geo[0].id.toLowerCase() === x.model) : -1;
        if (i >= 0 && !terpakai().some((b) => (b.asal ?? b) === S.barang[i])) { P().bersama = false; S.aktif = i; a.gambar(); await a.susunUlang(); }
        const pg = panggung(), pemain = terpakai().map((b) => b.jenis === "pakai" ? dariPaket(b)?.pemain : b.pemain).filter(Boolean); if (!pg) return; P().suara?.bangunkan();
        jalan = n; tandai(); bilah = document.querySelector(`.efek[data-n="${n}"] i`);
        pg.mainkan(x, { entity: lahir, partikel: (k) => S.sumber.partikel[k], pemain, blok: (s) => { const b = P().blok.get(s.blok); return b ? rupa(b, { ...b.state, ...s.state }, s.letak, s.putar) : []; }, jangkau: jangkauan(x, (id) => { const y = P().entity.get(id); return y ? jariJari(y.b.geo[0]) * (y.ukuran ?? 1) * 1.15 : 0; }), maju: (u) => { if (bilah) bilah.style.transform = `scaleX(${u})`; }, selesai });
        if (matchMedia("(max-width: 960px)").matches) $(".panggung").scrollIntoView({ block: "nearest" });
    }
    /** Tombol gerakan yang di game memicu efek, misalnya memukul dengan katana. @returns true kalau efeknya dimainkan */
    function saat(k) { const x = P()?.interaksi ?? [], n = x.findIndex((y) => y.saat === k && (!y.model || terpakai().some((b) => b.geo[0].id.toLowerCase() === y.model))); if (n < 0) { henti(); return false; } if (n === jalan) henti(); mainkan(x[n], n); return true; }
    const tombolEfek = (x, n) => el("button", { type: "button", className: "efek", "data-n": n, "aria-pressed": String(n === jalan), onclick: () => mainkan(x, n) }, ik("play"), el("span", {}, el("b", {}, x.nama), x.keterangan && el("span", {}, x.keterangan)), el("i"));

    const pilihBarang = (x, i) => {
        const p = P(), ya = p.bersama ? p.pakai.has(x) : i === S.aktif;
        return el("button", { type: "button", ...(p.bersama ? { "aria-pressed": String(ya) } : { "aria-current": String(ya) }), onclick: () => {
            if (!p.bersama) S.aktif = i;
            else if (ya) p.pakai.delete(x);
            else { const penuh = S.barang.filter((b) => p.pakai.has(b) && b.jenis === "pegang"); if (x.jenis === "pegang" && penuh.length > 1) p.pakai.delete(penuh[1]); p.pakai.add(x); }
            gambar(); a.susunUlang();
        } }, x.data.nama || rapi(x.geo[0].id));
    };
    const TANGAN = [["kanan", "Tangan kanan"], ["kiri", "Tangan kiri"], ["dua", "Dua-duanya"]];
    function gambar() {
        const p = P(), b = S.barang[S.aktif], z = p.zip, isi = Boolean(b) || p.interaksi.length + p.partikel.length + p.bunyi.length > 0, banyak = S.barang.length > 1;
        $("#bunyi").hidden = !(p.bunyi.length > 0); tulisBunyi();
        $("#kepala").replaceChildren(el("div", {}, el("h1", {}, isi ? z?.nama || (S.barang.length === 1 ? b.data.nama : p.namaZip) || "Pesananmu" : "Lihat model pesananmu"),
            el("p", {}, isi ? z?.keterangan ?? "" : "Buka zip yang kamu terima. Modelnya langsung dipakai manekin, dan semua efeknya bisa dicoba tanpa membuka Minecraft"),
            banyak && el("div", { className: "antre", role: "group", "aria-label": p.bersama ? "Barang yang dipakai" : "Pilih model" }, S.barang.map(pilihBarang)),
            banyak && el("button", { type: "button", className: "taut bareng", onclick: () => { p.bersama = !p.bersama; gambar(); a.susunUlang(); } }, p.bersama ? "Lihat satu per satu" : S.barang.some((x) => x.jenis === "pakai" || x.jenis === "pegang") ? "Pakai semuanya bersamaan" : "Lihat semuanya bersamaan")));
        const pilih = (teks, kelas) => tombol(teks, () => $("#pilih").click(), kelas, "upload");
        if (!isi) return $("#langkah").replaceChildren(el("li", { className: "polos" }, el("div", { className: "badan" }, el("div", { className: "wadah" }, el("p", {}, "Tarik zip, folder, atau file-nya ke halaman ini. Susunan dan namanya bebas"), el("div", { className: "baris" }, pilih("Pilih file", "utama")), el("button", { type: "button", className: "taut ket", onclick: () => $("#pilih-folder").click() }, "Pilih satu folder")), el("p", { className: "ket" }, "Pakai skin-mu lewat tombol di atas manekin, supaya kelihatan cocok atau tidak"))));
        const dilihat = terpakai(), jumlah = (f) => dilihat.reduce((n, x) => n + x.geo[0].bones.reduce((m, t) => m + f(t), 0), 0), kubus = jumlah((t) => t.cubes.length), muka = jumlah((t) => t.poly_mesh ? Array.isArray(t.poly_mesh.polys) ? t.poly_mesh.polys.length : Math.floor(t.poly_mesh.positions.length / (t.poly_mesh.polys === "tri_list" ? 3 : 4)) : 0), anim = S.semuaAnim.size;
        const gbr = [...new Set(dilihat.flatMap((x) => x.blok ? [...x.blok.gambar.values()].map((y) => y.t) : x.tekstur ? [x.tekstur] : []))], ukuran = gbr.length > 1 ? `${gbr.length} gambar` : gbr[0] ? `${gbr[0].w}×${gbr[0].h} piksel` : "Tidak ada di zip";
        const baris = (nama, isi) => el("div", {}, el("dt", {}, nama), el("dd", {}, isi)), n0 = p.interaksi.length, n1 = n0 + Math.min(40, p.partikel.length);
        const mentah = !p.bersama && b?.mentah, animasinya = mentah ? b.anim.filter((x) => mentah.tempat !== "tangan" || !mentah.pose.includes(x.nama)) : [], pegang = !p.bersama && dilihat[0]?.jenis === "pegang", tangan = p.tangan || b?.tangan || "kanan", state = !p.bersama && b?.jenis === "blok" ? Object.entries(b.blok.state).filter(([n, v]) => v.length > 1 && n !== "minecraft:multi_block_part") : [];
        const nilai = (v) => v === true ? "Ya" : v === false ? "Tidak" : rapi(v), lipat = (judul, ...isi) => el("details", {}, el("summary", {}, ik("chevron-down"), judul), el("div", {}, ...isi));
        // nama gambarnya tidak nyambung dengan modelnya: dipilih sendiri di sini
        const gambarnya = b && b.jenis !== "blok" && !p.bersama ? pilihanTexture(b) : null;
        $("#langkah").replaceChildren(el("li", { className: "polos" },
            (pegang || state.length > 0) && el("div", { className: "badan" },
                pegang && el("div", { className: "antre", role: "group", "aria-label": "Tangan yang memegang" }, TANGAN.map(([k, n]) => el("button", { type: "button", "aria-pressed": String(k === tangan), onclick: () => { p.tangan = k; gambar(); a.susunUlang(); } }, n))),
                ...state.map(([n, v]) => el("div", { className: "isian" }, el("label", {}, el("span", {}, rapi(n)), pilihan(v.map((x) => [String(x), nilai(x)]), String(b.state[n]), (x) => { b.state = { ...b.state, [n]: v.find((y) => String(y) === x) }; a.susunUlang(); }))))),
            mentah && el("div", { className: "badan" }, isian("Dipakai di mana", pilihan(TEMPAT_PAKAI.map((t) => [t.id, t.nama]), mentah.tempat, (v) => { mentah.tempat = v; a.hadap(v); gambar(); a.susunUlang(); })),
                animasinya.length > 0 && lipat("Atur kapan animasinya main", el("div", { className: "daftar-anim" }, animasinya.map((x) => el("div", { className: "anim" }, el("span", { title: x.nama }, rapi(x.nama)), pilihan(KAPAN.map((k) => [k.id, k.id === "tidak" ? "Jangan dipakai" : k.nama]), mentah.kapan[x.nama], (v) => { mentah.kapan[x.nama] = v; siapPakai(b); a.susunUlang(); })))), mentah.catatan?.length > 0 && el("ul", { className: "beda" }, mentah.catatan.map((x) => el("li", {}, x))))),
            gambarnya && el("div", { className: "badan" }, gambarnya),
            n0 > 0 && el("div", { className: "badan" }, el("h2", {}, "Coba efeknya"), el("div", { className: "daftar-efek" }, p.interaksi.map(tombolEfek))),
            el("div", { className: "badan" }, el("h2", {}, b ? "Isi modelnya" : "Isi zip-nya"), el("dl", { className: "rincian" }, b && baris("Bentuk", [kubus > 0 || !muka ? `${a.ribu(kubus)} kubus` : "", muka > 0 ? `${a.ribu(muka)} muka mesh` : ""].filter(Boolean).join(", ")), b && baris("Texture", ukuran), anim > 0 && baris("Animasi", String(anim)), p.partikel.length > 0 && baris("Partikel", String(p.partikel.length)), p.bunyi.length > 0 && baris("Suara", String(p.bunyi.length))),
                p.partikel.length > 0 && lipat("Lihat partikelnya satu per satu", el("div", { className: "daftar-efek" }, p.partikel.slice(0, 40).map((k, i) => tombolEfek({ nama: rapi(k), keterangan: "", model: "", lama: 2, langkah: [{ detik: 0, partikel: k, letak: [0, 1, 1.5], putar: 0 }] }, n0 + i)))),
                p.bunyi.length > 0 && lipat("Dengarkan suaranya satu per satu", el("div", { className: "daftar-efek" }, p.bunyi.slice(0, 60).map((k, i) => tombolEfek({ nama: p.suara.pakai.includes(k) ? k : rapi(k), keterangan: p.suara.pakai.includes(k) ? "Tiruan suara bawaan Minecraft" : "", model: "", lama: 1.5, langkah: [{ detik: 0, suara: k }] }, n1 + i)))),
                p.pengganti > 0 && el("p", { className: "ket" }, `${p.pengganti} partikel memakai gambar bawaan Minecraft. Di sini diganti titik kecil`),
                p.catatan.length > 0 && lipat(`Yang belum sama dengan di game (${p.catatan.length})`, el("ul", { className: "beda" }, p.catatan.map((x) => el("li", {}, x))))),
            el("div", { className: "lanjut" }, pilih("Buka file lain", "kedua"))));
    }
    /** Isi halaman ini dalam bentuk data, untuk program yang membukanya sendiri (lihat mcp/sematin-mcp.mjs). */
    function laporan() {
        const p = P(); if (!p) return null; const b0 = S.barang[S.aktif]; terpakai();
        return {
            nama: p.zip?.nama || p.namaZip || b0?.data.nama || "", dipilih: b0 ? b0.data.nama || rapi(b0.geo[0].id) : "", catatan: p.catatan, efek: p.interaksi.map((x) => x.nama), suara: p.bunyi,
            partikel: p.partikel.map((k) => { const j = S.sumber.partikel[k].description?.basic_render_parameters?.texture ?? ""; return { nama: k, gambar: j, ada: !cariPartikel(j)?.pengganti }; }),
            model: S.barang.map((b) => {
                const g = b.geo[0], ada = new Set(g.bones.map((t) => t.name.toLowerCase())), k = batas(g.bones);
                return { nama: b.data.nama || rapi(g.id), geometry: g.id, berkas: b.berkas, jenis: b.jenis, mentah: Boolean(b.mentah), tempat: b.mentah?.tempat ?? (b.jenis === "pegang" ? "tangan" : b.jenis === "pakai" ? b.tempat : ""), kubus: g.bones.reduce((n, t) => n + t.cubes.length, 0), tulang: g.bones.map((t) => t.name), kotak: k && { min: k.min, max: k.max }, ukuranUv: [g.tw, g.th], uvKeluar: uvKeluar(g), tekstur: b.tekstur ? { nama: b.tekstur.nama, w: b.tekstur.w, h: b.tekstur.h } : null, calon: (b.calon ?? []).map((t) => t.nama), catatan: b.mentah?.catatan ?? [],
                    animasi: b.anim.map((x) => ({ nama: x.nama, panjang: x.isi.animation_length ?? null, ulang: x.isi.loop ?? false, kapan: b.mentah?.pose.includes(x.nama) ? "pose pegang" : b.mentah?.kapan[x.nama] ?? "", tulangHilang: Object.keys(x.isi.bones ?? {}).filter((n) => !ada.has(n.toLowerCase())) })) };
            }),
        };
    }
    /** @param {{model?:string, tempat?:string, tangan?:string, tekstur?:string, kapan?:Record<string,string>}} o */
    async function aturDariLuar(o) {
        const p = P(), sama = (x, y) => kecilkan(x).includes(kecilkan(y)), salah = (apa, ada) => { throw new Error(`${apa}. Yang ada: ${ada.join(", ") || "tidak ada"}`); };
        if (o.model) { const i = S.barang.findIndex((b) => [b.data.nama, b.geo[0].id, b.berkas].some((x) => sama(x, o.model))); if (i < 0) salah(`Model "${o.model}" tidak ada`, S.barang.map((b) => b.data.nama)); S.aktif = i; p.bersama = false; }
        const b = S.barang[S.aktif]; if (!b) return;
        if (o.tekstur) { const t = S.tekstur.find((x) => sama(x.nama, o.tekstur)); if (!t) salah(`Gambar "${o.tekstur}" tidak ada`, S.tekstur.map((x) => x.nama)); a.pakaiTekstur(b, t); b.teksturDipilih = true; }
        if (o.tangan) p.tangan = o.tangan;
        if (o.tempat || o.kapan) {
            if (!b.mentah) throw new Error("Model ini sudah punya attachable sendiri, jadi tempat dan waktu animasinya mengikuti file itu");
            if (o.tempat) { if (!TEMPAT_PAKAI.some((t) => t.id === o.tempat)) salah(`Tempat "${o.tempat}" tidak ada`, TEMPAT_PAKAI.map((t) => t.id)); b.mentah.tempat = o.tempat; }
            for (const [n, k] of Object.entries(o.kapan ?? {})) { const x = b.anim.find((y) => sama(y.nama, n)); if (!x) salah(`Animasi "${n}" tidak ada`, b.anim.map((y) => y.nama)); if (!KAPAN.some((y) => y.id === k)) salah(`Waktu "${k}" tidak ada`, KAPAN.map((y) => y.id)); b.mentah.kapan[x.nama] = k; }
        }
        gambar(); await a.susunUlang();
    }
    /** @returns lama efeknya dalam detik */
    async function efekDariLuar(nama) {
        const p = P(), daftar = [...p.interaksi, ...p.partikel.map((k) => ({ nama: k, model: "", lama: 2, langkah: [{ detik: 0, partikel: k, letak: [0, 1, 1.5], putar: 0 }] }))], n = daftar.findIndex((x) => kecilkan(x.nama).includes(kecilkan(nama)));
        if (n < 0) throw new Error(`Efek "${nama}" tidak ada. Yang ada: ${daftar.map((x) => x.nama).join(", ") || "tidak ada"}`); henti(); await mainkan(daftar[n], 9000 + n); return daftar[n].lama || 2;
    }
    return { laporan, aturDariLuar, efekDariLuar, saat, buka, tutup, bongkar, susun, adaIsi, siapkan, tampil, gambar };
}
