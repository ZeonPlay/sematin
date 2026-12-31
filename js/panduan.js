// Panduan yang bisa dicoba. Isinya tetap ada di panduan.html dan terbaca tanpa script; di sini hanya dihidupkan: langkah dibuka satu per satu, dan manekin memperagakan.
import { BADAN, KAPAN, NAMA_TULANG, TEMPAT } from "./inti/tetapan.js?v=920cbe04";
import { bacaJson } from "./inti/json.js?v=920cbe04";
import { letakOtomatis, mirip, muatAnim, muatGeo, susun, tebakKapan } from "./inti/model.js?v=920cbe04";
import { bacaPng } from "./inti/png.js?v=920cbe04";
import { bacaInteraksi, jangkauan } from "./inti/pameran.js?v=920cbe04";
import { Suara } from "./inti/suara.js?v=920cbe04";
import { adaTiruan } from "./inti/tiruan.js?v=920cbe04";

const akar = document.querySelector("main.panduan"), $ = (s) => akar.querySelector(s), $$ = (s) => [...akar.querySelectorAll(s)];
const SATU = globalThis.SEMATIN_SATU;
/** @param {string} t @param {Record<string,any>} p @param {...any} isi */
function el(t, p = {}, ...isi) { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k in e && !k.includes("-")) e[k] = v; else e.setAttribute(k, v); e.append(...isi); return e; }
function ik(n) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), u = document.createElementNS("http://www.w3.org/2000/svg", "use"); s.setAttribute("class", "ik"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", SATU ? `#ik-${n}` : `ikon.svg?v=920cbe04#${n}`); s.append(u); return s; }
async function berkas(n) {
    if (SATU) return Uint8Array.from(atob(SATU.berkas[n]), (c) => c.charCodeAt(0));
    const r = await fetch(`berkas/${n}`); if (!r.ok) throw new Error(n); return new Uint8Array(await r.arrayBuffer());
}
const tekan = (wadah, cocok) => { for (const b of wadah.querySelectorAll("button")) b.setAttribute("aria-pressed", String(cocok(b))); };

// ---------- catatan kemajuan ----------
const KUNCI = "sematin-panduan";
const ingatan = (() => { try { const x = JSON.parse(localStorage.getItem(KUNCI)); return { sudah: x?.sudah ?? {}, centang: x?.centang ?? {} }; } catch { return { sudah: {}, centang: {} }; } })();
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(ingatan)); } catch { /* mode pribadi */ } };

// ---------- manekin ----------
let panggung = null, contoh = null, suara = null, terang = [], belakang = false, urutan = 0;
/** Keadaan peragaan. Semua contoh membaca dan mengubah ini, lalu memanggil pasang(). */
const C = { tempat: "kepala", naik: 0, besar: 100, kapan: {}, gerak: "diam", tulang: "head", lapis: "model" };
let dibuka = "";
const cerita = (t) => { const c = $("#cerita"); c.textContent = t; c.hidden = !t || !panggung; };
function hadap(b) { belakang = b; panggung?.hadap(b); $("#balik-panduan span").textContent = b ? "Lihat depan" : "Lihat belakang"; }
$("#balik-panduan").onclick = () => hadap(!belakang);

const opsi = (tempat = C.tempat, naik = C.naik, besar = C.besar) => { const d = letakOtomatis(contoh.geo, tempat, true); return { id: "contoh", tempat, mode: "satu", tulang: "", geser: [d[0], d[1] + naik, d[2]], skala: besar / 100, putar: [0, 0, 0], bawaan: "", kapan: C.kapan }; };
/** @param {{polos?:boolean, diam?:boolean, asal?:boolean}} [o] polos: tanpa texture, diam: tanpa animasi, asal: di kepala dengan ukuran asli */
function pasang({ polos = false, diam = false, asal = true } = {}) {
    if (!panggung) return null;
    redupkan(); const o = asal ? opsi("kepala", 0, 100) : opsi(), h = susun(contoh.geo, contoh.anim, diam ? { ...o, kapan: Object.fromEntries(contoh.anim.map((a) => [a.nama, "tidak"])), gerakkan: ["bulu", "ujung_bulu"] } : o);
    panggung.pasang(h, polos ? null : contoh.gambar, "biasa", false); panggung.letakkan(o); return h;
}
const main = (k) => { C.gerak = k; panggung?.main(k); };

/** Menyalakan satu bagian: badan player, atau tulang di model contohnya. */
function redupkan() { for (const f of terang.splice(0)) f(); }
function nyalakan(nama) {
    redupkan(); if (!panggung) return;
    const jala = BADAN[nama] ? panggung.kulit.filter((m) => m.parent === panggung.tulang[nama]) : (panggung.item?.h.asal[nama] ?? []).flatMap((n) => panggung.item.peta[n]?.children.filter((m) => m.isMesh) ?? []);
    for (const m of jala) {
        const asli = m.material, baru = [asli].flat().map((x) => { const y = x.clone(); y.userData = {}; y.emissive.set("#a6321f"); y.emissiveIntensity = 0.75; return y; });
        m.material = Array.isArray(asli) ? baru : baru[0]; terang.push(() => { m.material = asli; for (const x of baru) x.dispose(); });
    }
}

/** Dimuat waktu manekinnya terlihat, supaya halaman tampil dulu. */
async function siapkan() {
    try {
        const [g, a, p] = await Promise.all(["contoh.geo.json", "contoh.animation.json", "contoh.png"].map(berkas)), teks = (b) => new TextDecoder().decode(b), gambar = await bacaPng(p);
        contoh = { geo: muatGeo(JSON.parse(teks(g)))[0], anim: muatAnim(JSON.parse(teks(a))), gambar }; C.kapan = tebakKapan(contoh.anim); tulisSiaran();
        await document.fonts.load("600 32px Bricolage").catch(() => {});
        const { Panggung } = await import("./panggung.js?v=920cbe04"); panggung = new Panggung($("#kanvas-panduan"));
        panggung.cari = (j) => j === ES.serpih.jalur ? ES.serpih.gambar : null; panggung.partikel.daftar = () => null; panggung.onSuara = (n, s) => suara?.putar(n, s);
        $("#kanvas-panduan").classList.add("ada"); $("#siap-panduan").hidden = true; akar.dataset.siap = "1"; peragakan();
    } catch (e) { console.error(e); $("#siap-panduan").textContent = "Manekin 3D tidak bisa tampil di browser ini. Panduannya tetap bisa dibaca"; }
}

// ---------- langkah ----------
const LAJUR = $$("[data-lajur]"), AWAL = { pasang: "buat", server: "srv-mati", pesanan: "zip-isi" };
const lajurIni = () => LAJUR.find((x) => !x.hidden);
function tulisMaju() {
    for (const l of LAJUR) {
        const r = [...l.querySelectorAll(".ruas")], n = r.filter((x) => ingatan.sudah[x.id]).length, p = l.querySelector("[data-maju]"); if (!p) continue;
        for (const x of r) {
            const buka = x.id === dibuka, beres = Boolean(ingatan.sudah[x.id]); x.classList.toggle("buka", buka); x.classList.toggle("beres", beres);
            x.querySelector(".ruas-isi").hidden = !buka; x.querySelector(".judul").setAttribute("aria-expanded", String(buka)); x.querySelector(".judul span").textContent = beres && !buka ? "Sudah dibaca" : "";
            x.querySelector(".kancing").replaceChildren(beres && !buka ? ik("check") : String(r.indexOf(x) + 1));
        }
        p.replaceChildren(n ? `${n} dari ${r.length} langkah sudah dibaca` : `${r.length} langkah`);
        if (n) p.append(" ", el("button", { type: "button", className: "taut", onclick: () => { for (const x of r) delete ingatan.sudah[x.id]; simpan(); buka(r[0].id, true); } }, "Ulangi dari awal"));
    }
}
function buka(id, gulung) {
    dibuka = id; tulisMaju(); peragakan();
    const r = document.getElementById(id); if (!r || !gulung) return;
    r.querySelector(".judul")?.focus({ preventScroll: true }); r.scrollIntoView({ block: "start" });
    try { history.replaceState(null, "", `#${id}`); } catch { /* sebagian browser melarangnya untuk file lokal */ }
}
for (const b of $$("[data-buka]")) b.onclick = () => buka(b.dataset.buka, true);
for (const b of $$("[data-ke]")) b.onclick = () => { ingatan.sudah[b.closest(".ruas").id] = 1; simpan(); buka(b.dataset.ke, true); };

/** Buka lajur menurut alamatnya: #server, atau langsung ke langkahnya, misalnya #ekspor. */
function ikutAlamat() {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1))), kena = t && akar.contains(t) ? t : null, l = kena?.closest("[data-lajur]") ?? LAJUR[0];
    for (const x of LAJUR) x.hidden = x !== l;
    for (const a of $$(".lajur a")) a.setAttribute("aria-current", a.hash === `#${l.id}` ? "true" : "false");
    const r = [...l.querySelectorAll(".ruas")], langkah = kena?.closest(".ruas") ?? r.find((x) => !ingatan.sudah[x.id]) ?? r[0];
    buka(langkah?.id ?? "", false); letakkan();
}
/** Langkah digulung ke atas layar. Lajur dimulai dari paling atas, supaya peragaannya ikut terlihat. */
function letakkan() {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1))), r = t && akar.contains(t) && t.closest(".ruas");
    if (r) r.scrollIntoView({ block: "start" }); else if (t && akar.contains(t)) scrollTo(0, 0);
}
addEventListener("hashchange", ikutAlamat);
// browser menggulung sendiri ke alamatnya setelah halaman selesai dimuat
addEventListener("load", () => requestAnimationFrame(letakkan));

const POHON = {
    "srv-mati": ["pack dunia", "Tiga folder ini yang dicadangkan"], "srv-ekstrak": ["unduhan ekstrak", "Hasil ekstraknya dua folder"], "srv-ganti": ["pack ekstrak", "Isi BP dan RP masuk ke folder masing-masing"],
    "srv-versi": ["versi", "Dua file ini mencatat nomor versi"], "srv-nyala": ["nyala", "Jalankan lagi programnya"],
};
/** Samakan manekin dengan langkah yang sedang dibuka. */
function peragakan() {
    const l = lajurIni()?.id, server = l === "server"; $("#pohon").hidden = !server; $("#kanvas-panduan").hidden = $("#peraga .alat").hidden = server; $("#siap-panduan").hidden = server || Boolean(panggung);
    if (server) { const [bagian, ket] = POHON[dibuka] ?? ["", ""], s = bagian.split(" "); for (const x of $$("[data-bagian]")) x.classList.toggle("sorot", s.includes(x.dataset.bagian)); $("#ket-pohon").textContent = ket; }
    if (!panggung) return cerita("");
    urutan++; henti(); const pamer = dibuka === "zip-efek"; if (Boolean(panggung.dipamerkan) !== pamer) panggung.pameran(pamer);
    if (server) return cerita("");
    main("diam"); hadap(false);
    (PERAGAAN[dibuka] ?? (() => { pasang(); cerita(""); }))();
}
const PERAGAAN = {
    buat: () => { C.goyang = null; pilihTulang(C.tulang); },
    ekspor: () => pilihLapis(C.lapis),
    tempat: () => pilihTempat(C.tempat, false),
    gerak: () => { pasang(); pilihGerak("diam"); },
    toko: () => { pasang(); cerita("Ikonnya dipotret dari sini"); potret(); },
    "zip-efek": () => { pasang(); bacaMeja(); cerita(""); },
};

// 1. tulang
const POHON_TULANG = [["head", 0], ["topi", 1], ["bulu", 2], ["ujung_bulu", 3], ["body", 0], ["leftArm", 0], ["rightArm", 0], ["leftLeg", 0], ["rightLeg", 0]];
const KET_TULANG = { topi: "Kubus topinya ada di sini, di dalam head", bulu: "Tulang sendiri, supaya bulunya bisa bergoyang tanpa menggerakkan topi", ujung_bulu: "Di dalam bulu. Ikut bergerak bersama bulu, lalu bisa menekuk sendiri" };
$("#kerangka").append(...POHON_TULANG.map(([n, d]) => { const b = el("button", { type: "button", onclick: () => pilihTulang(n) }, ik(d ? "square" : "folder-open"), n); b.dataset.tulang = n; b.style.setProperty("--dalam", d); return b; }));
function pilihTulang(n) {
    C.tulang = n; tekan($("#kerangka"), (b) => b.dataset.tulang === n);
    const cocok = TEMPAT.filter((t) => t.tulang === n).map((t) => t.nama.toLowerCase()), badan = NAMA_TULANG[n];
    $("#ket-tulang").textContent = badan ? `${badan}, titik putar ${BADAN[n].pivot.map((x) => String(x).replace(".", ",").replace("-", "\u2212")).join("; ")}${cocok.length ? `. Untuk barang di ${cocok.join(", ")}` : ". Barang di sini ikut terayun"}` : KET_TULANG[n];
    // bagian yang punya tulang sendiri diperlihatkan bergoyang
    const goyang = n === "bulu" || n === "ujung_bulu"; if (panggung && goyang !== C.goyang) pasang({ diam: !goyang }); C.goyang = goyang;
    nyalakan(n); cerita(badan ? `${badan}: ${n}` : n);
}

// 2. ekspor
const LAPIS = { model: [{ polos: true, diam: true }, "Baru bentuknya"], texture: [{ diam: true }, "Bentuk dan gambar"], animasi: [{}, "Bentuk, gambar, dan gerakan"] };
function pilihLapis(n) { C.lapis = n; tekan($("#lapis"), (b) => b.dataset.lapis === n); for (const x of $$("[data-lapis-isi]")) x.hidden = x.dataset.lapisIsi !== n; const [o, t] = LAPIS[n]; pasang(o); main(n === "animasi" ? "jalan" : "diam"); cerita(t); }
for (const b of $$("#lapis button")) b.onclick = () => pilihLapis(b.dataset.lapis);
function cekNama() {
    const m = $("#nama-model").value.trim();
    for (const [n, akhir] of [["texture", /\.(png|jpe?g|webp|tga)$/i], ["animasi", /\.json$/i]]) {
        const v = $(`#nama-${n}`).value.trim(), h = $(`[data-hasil=${n}]`), x = m && v ? mirip(m, v) : 0;
        const [baik, t] = !v ? [n === "animasi", n === "animasi" ? "Boleh kosong" : "Isi nama filenya"] : !akhir.test(v) ? [false, n === "texture" ? "Akhirannya harus .png" : "Akhirannya harus .animation.json"] : x === 3 ? [true, "Cocok, langsung terpasang"] : x === 2 ? [true, "Mirip, akan dipasangkan. Cek lagi hasilnya"] : [false, "Namanya beda, jadi bisa tertukar. Samakan dengan nama modelnya"];
        h.className = `cocok ${baik ? "ya" : "tidak"}`; h.replaceChildren(ik(baik ? "check" : "triangle-alert"), t);
    }
}
for (const i of $$("#cek-nama input")) i.oninput = cekNama;

// 3. tempat
const BELAKANG = ["punggung", "sayap", "pita", "ekor"];
$("#tempat-pakai").append(...TEMPAT.map((t) => { const b = el("button", { type: "button", onclick: () => { C.naik = 0; C.besar = 100; pilihTempat(t.id); } }, t.nama); b.dataset.tempat = t.id; return b; }));
const angka = (x) => String(x).replace(".", ",").replace("-", "\u2212");
function tulisGeser() { $("#naik").value = C.naik; $("#besar").value = C.besar; $("#nilai-naik").textContent = angka(C.naik); $("#nilai-besar").textContent = `${C.besar}%`; }
function pilihTempat(id) {
    C.tempat = id; const t = TEMPAT.find((x) => x.id === id); tekan($("#tempat-pakai"), (b) => b.dataset.tempat === id); tulisGeser();
    $("#ket-tempat").textContent = `Biasanya untuk ${t.ket.toLowerCase()}. Ikut bergerak bersama ${NAMA_TULANG[t.tulang].toLowerCase()}`; pasang({ asal: false }); hadap(BELAKANG.includes(id)); cerita(t.nama);
}
const geser = () => { tulisGeser(); if (panggung) panggung.letakkan(opsi(), true); };
$("#naik").oninput = (e) => { C.naik = e.target.valueAsNumber; geser(); }; $("#besar").oninput = (e) => { C.besar = e.target.valueAsNumber; geser(); };
$("#pas").onclick = () => { C.naik = 0; C.besar = 100; geser(); };

// 4. gerakan
const GERAK = [["diam", "Diam"], ["jalan", "Jalan"], ["lari", "Lari"], ["jongkok", "Jongkok"], ["udara", "Lompat"], ["pukul", "Memukul"], ["kena", "Kena pukul"]];
$("#keadaan").append(...GERAK.map(([k, n]) => { const b = el("button", { type: "button", onclick: () => pilihGerak(k) }, n); b.dataset.k = k; return b; }));
/** Animasi yang main pada satu keadaan, sama dengan aturan di addon: yang tidak punya kembali ke diam, lari meminjam jalan. */
function yangMain(k) {
    const ada = (x) => Object.values(C.kapan).includes(x), lapis = ["pukul", "kena"].includes(k) ? [k, "diam"] : [ada(k) ? k : k === "lari" && ada("jalan") ? "jalan" : "diam"];
    return new Set(Object.entries(C.kapan).filter(([, v]) => v === "selalu" || lapis.includes(v)).map(([n]) => n));
}
function tulisSiaran() {
    $("#siaran").replaceChildren(...contoh.anim.map(({ nama }, i) => {
        const s = el("select", { id: `kapan-${i}`, onchange: (e) => { C.kapan = { ...C.kapan, [nama]: e.target.value }; pasang(); pilihGerak(GERAK.some(([k]) => k === e.target.value) ? e.target.value : C.gerak); } }, ...KAPAN.map((k) => el("option", { value: k.id }, k.nama))); s.value = C.kapan[nama];
        const d = el("div", {}, el("label", { htmlFor: s.id }, el("code", {}, nama.split(".").pop()), el("span", {})), s); d.dataset.nama = nama; return d;
    }));
}
function pilihGerak(k) {
    tekan($("#keadaan"), (b) => b.dataset.k === k); main(k); const m = yangMain(k);
    for (const d of $$("#siaran > div")) { const ya = m.has(d.dataset.nama); d.classList.toggle("main", ya); d.querySelector("label span").textContent = ya ? "sedang main" : ""; }
    cerita(`${GERAK.find((x) => x[0] === k)[1]}: ${[...m].map((n) => n.split(".").pop()).join(" dan ") || "tidak ada animasi"}`);
}

// 5. label toko
const TIER = [["Common", "#fff", 2500, "koin"], ["Uncommon", "#55ff55", 5000, "koin"], ["Rare", "#8c8cff", 10000, "koin"], ["Epic", "#e06be0", 20, "gem"], ["Legendary", "#ffaa00", 40, "gem"], ["Mythic", "#ff7bff", 80, "gem"]];
$("#tier-barang").append(...TIER.map(([n]) => el("option", {}, n))); $("#tier-barang").value = "Rare";
const ikon = el("img", { alt: "", width: 64, height: 64 }), judul = el("b"), harga = el("span"); $("#label-coba").append(el("div", { className: "label" }, ikon, el("div", {}, judul, harga)));
function tulisLabel() { const [n, w, h, m] = TIER.find((t) => t[0] === $("#tier-barang").value); judul.textContent = $("#nama-barang").value.trim() || "Tanpa nama"; judul.style.color = w; harga.textContent = `${n}, ${h.toLocaleString("id-ID")} ${m}`; }
$("#nama-barang").oninput = $("#tier-barang").onchange = tulisLabel;
async function potret() { if (ikon.dataset.ada) return; const n = urutan; try { const b = await panggung.ikon(false); if (n !== urutan) return; ikon.src = URL.createObjectURL(new Blob([b], { type: "image/png" })); ikon.dataset.ada = "1"; } catch (e) { console.error(e); } }

// 6. daftar periksa
const kotak = $$("[data-centang]"), tulisTamat = () => { $("#tamat").hidden = !kotak.every((k) => k.checked); };
for (const k of kotak) { k.checked = Boolean(ingatan.centang[k.dataset.centang]); k.onchange = () => { ingatan.centang[k.dataset.centang] = k.checked; if (kotak.every((x) => x.checked)) ingatan.sudah.minecraft = 1; simpan(); tulisTamat(); }; }

// server: nomor versi
function tulisVersi() {
    const baris = ["bp", "rp"].map((n) => { const i = $(`#versi-${n}`), m = /^\s*(\d+)[.,\s]+(\d+)[.,\s]+(\d+)\s*$/.exec(i.value); i.setAttribute("aria-invalid", String(!m)); return `${n.toUpperCase()}  ${m ? `"version": [${m.slice(1).map(Number).join(", ")}]` : "tulis tiga angka, misalnya 1.1.105"}`; });
    $("#hasil-versi").textContent = baris.join("\n");
}
$("#versi-bp").oninput = $("#versi-rp").oninput = tulisVersi;

// ---------- meja interaksi.json ----------
/** Es contoh, dibuat di sini supaya tidak menambah file. */
const ES = (() => {
    const w = 16, px = new Uint8Array(w * w * 4), titik = new Uint8Array(8 * 8 * 4), warna = [[143, 200, 226], [168, 216, 236], [196, 231, 244], [226, 245, 250]];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const n = (x + y * 2) % 11 === 0 ? 3 : (x * 7 + y * 13 + (x * y) % 5) % 3; px.set([...warna[n], 205], (y * w + x) * 4); }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const a = Math.abs(x - 3.5) + Math.abs(y - 3.5); if (a < 4) titik.set([...warna[a < 2 ? 3 : 1], 255], (y * 8 + x) * 4); }
    const kubus = (origin, size, rotation) => ({ origin, size, ...(rotation ? { rotation, pivot: [origin[0] + size[0] / 2, 0, origin[2] + size[2] / 2] } : {}), uv: Object.fromEntries(["north", "south", "east", "west", "up", "down"].map((s) => [s, { uv: [0, 0], uv_size: [16, 16] }])) });
    const geo = muatGeo({ "minecraft:geometry": [{ description: { identifier: "geometry.toko.bongkah_es", texture_width: 16, texture_height: 16 }, bones: [{ name: "es", pivot: [0, 0, 0], cubes: [kubus([-6, 0, -6], [12, 22, 12]), kubus([-10, 0, -4], [6, 13, 6], [0, 0, -12]), kubus([4, 0, -2], [6, 16, 6], [0, 20, 10]), kubus([-3, 0, -10], [7, 9, 6], [-14, 0, 0])] }] }] })[0];
    const lapisan = [{ syarat: () => 1, bahan: [], tampak: [], uv: null, kilau: null, terang: false, gambar: [{ w, h: w, px }], nomor: null, paksa: "bening", tanda: false }], jalur = "textures/particle/serpih_es", M = "minecraft:";
    const serpih = { jalur, gambar: { w: 8, h: 8, px: titik }, isi: { description: { identifier: "toko:serpih_es", basic_render_parameters: { material: "particles_alpha", texture: jalur } }, components: {
        [`${M}emitter_rate_instant`]: { num_particles: 36 }, [`${M}emitter_lifetime_once`]: { active_time: 0.1 }, [`${M}emitter_shape_sphere`]: { radius: 0.4, direction: "outwards" },
        [`${M}particle_lifetime_expression`]: { max_lifetime: "0.6 + variable.particle_random_1 * 0.6" }, [`${M}particle_initial_speed`]: 3.5, [`${M}particle_motion_dynamic`]: { linear_acceleration: [0, -7, 0], linear_drag_coefficient: 0.8 },
        [`${M}particle_appearance_billboard`]: { size: ["0.05 + variable.particle_random_2 * 0.07", "0.05 + variable.particle_random_2 * 0.07"], facing_camera_mode: "rotate_xyz", uv: { texture_width: 8, texture_height: 8, uv: [0, 0], uv_size: [8, 8] } } } } };
    return { bongkah: { geo, pemain: null, lapisan }, serpih };
})();
const ENTITY = { "toko:bongkah_es": ES.bongkah }, PARTIKEL = { "toko:serpih_es": ES.serpih.isi };
const meja = $("#isi-interaksi"), CONTOH_JSON = meja.value; let efek = [], jalan = -1;
const kabarMeja = (baik, t) => { const k = $("#kabar-json"); k.className = `cocok ${baik ? "ya" : "tidak"}`; k.replaceChildren(ik(baik ? "check" : "triangle-alert"), t); };
/** Yang tidak punya isi di contoh ini, supaya tidak dikira rusak. */
const asing = (s) => s.entity ? !ENTITY[s.entity] && s.entity : s.partikel ? !PARTIKEL[s.partikel] && s.partikel : s.suara ? !adaTiruan(s.suara) && s.suara : s.animasi || s.blok || s.atur && s.atur[0]?.[0];
const detik = (n) => `${(Math.round(n * 10) / 10).toLocaleString("id-ID")} detik`;
function bacaMeja() {
    henti();
    try {
        const h = bacaInteraksi(bacaJson(meja.value, "Tulisannya")), hilang = [...new Set(h.interaksi.flatMap((x) => x.langkah.map(asing)).filter(Boolean))]; efek = h.interaksi; meja.removeAttribute("aria-invalid");
        if (!efek.length) kabarMeja(false, h.salah.length ? `Belum terbaca: ${h.salah.join("; ")}` : "Belum ada isi di dalam \"interaksi\"");
        else if (h.salah.length) kabarMeja(false, `Tidak terbaca: ${h.salah.join("; ")}`);
        else if (hilang.length) kabarMeja(true, `Terbaca. Di zip-mu nanti harus ada ${hilang.join(", ")}, di contoh ini dilewati`);
        else kabarMeja(true, `Terbaca, ${efek.length} efek dan ${efek.reduce((n, x) => n + x.langkah.length, 0)} langkah`);
    } catch (e) { efek = []; meja.setAttribute("aria-invalid", "true"); kabarMeja(false, e.message.replace("rusak", "belum benar") + ". Cek koma dan kurungnya"); }
    $("#efek-coba").replaceChildren(...efek.map((x, n) => el("button", { type: "button", className: "efek", "aria-pressed": "false", onclick: () => mainkan(n) }, ik("play"), el("span", {}, el("b", {}, x.nama), el("span", {}, x.keterangan || detik(x.lama))), el("i"))));
    tulisWaktu(efek[0]);
}
const isiLangkah = (s) => { const k = ["sasaran", "gerakan", "entity", "partikel", "suara", "animasi", "blok", "atur"].find((n) => s[n]); return [k, ["gerakan", "entity", "partikel", "suara", "animasi", "blok"].includes(k) ? s[k].split(":").pop() : ""]; };
function tulisWaktu(x) {
    const g = $("#garis-waktu"); g.hidden = !x; if (!x) return;
    g.replaceChildren(...x.langkah.slice(0, 12).map((s) => { const [k, n] = isiLangkah(s), b = el("i"), t = Math.min(1, s.detik / x.lama), l = ["sasaran", "entity", "blok"].includes(k) ? Math.min(1 - t, (s.lama ?? x.lama - s.detik) / x.lama) : 0; b.style.cssText = `left:${t * 100}%;width:max(8px, ${l * 100}%)`; return el("div", {}, el("span", {}, n || k), el("span", { className: "rel" }, b)); }),
        el("div", { className: "skala-waktu" }, el("span"), el("span", { className: "rel" }, el("span", {}, "0"), el("span", {}, detik(x.lama)))), el("div", { className: "jarum" }, el("i")));
}
const jarum = (u) => { const j = $("#garis-waktu .jarum i"); if (j) { j.style.transform = `translateX(${u * 100}%)`; j.style.opacity = u > 0 && u < 1 ? 1 : 0; } };
function henti() { if (jalan < 0) return; jalan = -1; panggung?.berhenti(); suara?.diam(); selesai(); }
function selesai() { jalan = -1; jarum(0); for (const b of $$("#efek-coba .efek")) { b.setAttribute("aria-pressed", "false"); b.querySelector("i").style.transform = ""; } }
function mainkan(n) {
    if (!panggung) return; const lagi = jalan === n; henti(); if (lagi) return;
    suara ??= new Suara({ berkas: [], daftar: {} }); suara.bangunkan(); const x = efek[n], b = $$("#efek-coba .efek")[n], bilah = b.querySelector("i"); tulisWaktu(x);
    panggung.mainkan(x, { entity: (id) => ENTITY[id], partikel: (id) => PARTIKEL[id], pemain: [], jangkau: jangkauan(x), maju: (u) => { bilah.style.transform = `scaleX(${u})`; jarum(u); }, selesai });
    jalan = n; b.setAttribute("aria-pressed", "true");
}
let jeda; meja.oninput = () => { clearTimeout(jeda); jeda = setTimeout(bacaMeja, 250); };
$("#ulang-json").onclick = () => { meja.value = CONTOH_JSON; bacaMeja(); };
/** Selipkan satu langkah tanpa mengubah tulisan lainnya. */
for (const b of $$("[data-tambah]")) b.onclick = () => {
    const m = /"langkah"\s*:\s*\[/.exec(meja.value); let akhir = -1;
    if (m && efek.length) for (let i = m.index + m[0].length, d = 1, s = false; i < meja.value.length; i++) { const c = meja.value[i]; if (s) { if (c === "\\") i++; else if (c === '"') s = false; } else if (c === '"') s = true; else if ("[{".includes(c)) d++; else if ("]}".includes(c) && !--d) { akhir = i; break; } }
    if (akhir < 0) { kabarMeja(false, "Betulkan dulu tulisannya, atau tekan Kembalikan contoh"); $("#meja").scrollIntoView({ block: "start" }); return; }
    const awal = meja.value.slice(0, akhir).trimEnd(), sisa = meja.value.slice(akhir); meja.value = `${awal}${/[[,]$/.test(awal) ? "" : ","}\n        ${b.dataset.tambah}\n      ${sisa}`;
    bacaMeja(); $("#meja").scrollIntoView({ block: "start" }); mainkan(0);
};
function salin(tombol, isi, cadangan) {
    tombol.onclick = async () => {
        const t = tombol.querySelector("span"); let ya = true;
        try { await navigator.clipboard.writeText(isi()); } catch { ya = false; if (cadangan.select) cadangan.select(); else getSelection().selectAllChildren(cadangan); }
        t.textContent = ya ? "Tersalin" : "Tekan Ctrl+C"; setTimeout(() => { t.textContent = "Salin"; }, 2000);
    };
}
salin($("#salin-json"), () => meja.value, meja); salin($("#salin-alamat"), () => $("#alamat-lihat").textContent, $("#alamat-lihat"));

// ---------- tanya jawab ----------
$("#cari-tanya").oninput = (e) => {
    const kata = e.target.value.toLowerCase().split(/\s+/).filter(Boolean), l = $("#tanya"); let n = 0;
    for (const d of l.querySelectorAll("details")) { const t = d.textContent.toLowerCase(), ya = kata.every((k) => t.includes(k)); d.hidden = !ya; if (ya) n++; }
    for (const k of l.querySelectorAll(".sekelompok")) k.hidden = !k.querySelector("details:not([hidden])");
    const tampil = [...l.querySelectorAll("details:not([hidden])")]; if (kata.length) for (const d of l.querySelectorAll("details")) d.open = tampil.length <= 2 && !d.hidden; $("#tak-ketemu").hidden = n > 0;
};

akar.classList.add("hidup"); cekNama(); tulisLabel(); tulisTamat(); ikutAlamat();
// di versi satu file panduan ini tersembunyi dulu, jadi manekinnya baru dibuat waktu dibuka
new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); siapkan(); } }).observe($("#peraga"));
