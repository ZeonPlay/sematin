// Manekin 3D. Dimuat belakangan karena pustakanya paling berat.
import * as T from "../pustaka/three.min.js?v=5c53c8ec";
import { BADAN, KOTAK } from "./inti/tetapan.js?v=5c53c8ec";
import { BLOK, KECEPATAN, LAMA_KENA, LAMA_PUKUL, Langkah, SIKLUS, lompat, pose } from "./inti/gerak.js?v=5c53c8ec";
import { nilai } from "./inti/molang.js?v=5c53c8ec";
import { mukaMesh } from "./inti/model.js?v=5c53c8ec";
import { Partikel } from "./inti/partikel.js?v=5c53c8ec";

const R = Math.PI / 180;
/** Sudut tiap sisi dilihat dari luar: kiri atas, kanan atas, kiri bawah, kanan bawah. 0 = from, 1 = to. */
const SUDUT = {
    north: [[1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]], south: [[0, 1, 1], [1, 1, 1], [0, 0, 1], [1, 0, 1]],
    east: [[1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0]], west: [[0, 1, 0], [0, 1, 1], [0, 0, 0], [0, 0, 1]],
    up: [[0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 1]], down: [[0, 0, 1], [1, 0, 1], [0, 0, 0], [1, 0, 0]],
};
const NORMAL = { north: [0, 0, -1], south: [0, 0, 1], east: [1, 0, 0], west: [-1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] };

/** Gabungkan semua kubus satu tulang menjadi satu bentuk. */
function bentuk(kubus, pivot, tw, th, mesh = null) {
    const pos = [], nor = [], uv = [], idx = [];
    const p = new T.Vector3(), m = new T.Matrix4(), e = new T.Euler(0, 0, 0, "ZYX"), nn = new T.Vector3();
    for (const c of kubus) {
        const f = c.inflate ?? 0;
        const a = [-(c.origin[0] + c.size[0]) - f, c.origin[1] - f, c.origin[2] - f], b = [-c.origin[0] + f, c.origin[1] + c.size[1] + f, c.origin[2] + c.size[2] + f];
        const o = c.rotation ? [-c.pivot[0], c.pivot[1], c.pivot[2]] : null;
        if (o) m.makeRotationFromEuler(e.set(-c.rotation[0] * R, -c.rotation[1] * R, c.rotation[2] * R, "ZYX"));
        for (const [s, t] of Object.entries(c.uv)) {
            let [u0, v0] = t.uv, u1 = u0 + t.uv_size[0], v1 = v0 + t.uv_size[1];
            if (s === "up" || s === "down") [u0, v0, u1, v1] = [u1, v1, u0, v0];
            let q = [[u0, v0], [u1, v0], [u0, v1], [u1, v1]];
            for (let r = (t.uv_rotation ?? 0) / 90; r > 0; r--) q = [q[2], q[0], q[3], q[1]];
            const n = pos.length / 3;
            nn.set(...NORMAL[s]); if (o) nn.transformDirection(m);
            SUDUT[s].forEach((w, i) => {
                p.set(...w.map((x, k) => x ? b[k] : a[k]));
                if (o) { p.x -= o[0]; p.y -= o[1]; p.z -= o[2]; p.applyMatrix4(m); p.x += o[0]; p.y += o[1]; p.z += o[2]; }
                pos.push(p.x + pivot[0], p.y - pivot[1], p.z - pivot[2]); nor.push(nn.x, nn.y, nn.z); uv.push(q[i][0] / tw, q[i][1] / th);
            });
            idx.push(n, n + 2, n + 1, n + 2, n + 3, n + 1);
        }
    }
    for (const f of mesh ? mukaMesh(mesh, tw, th) : []) {
        const n = pos.length / 3; for (const [a, b, c] of f) { pos.push(-a[0] + pivot[0], a[1] - pivot[1], a[2] - pivot[2]); nor.push(-b[0], b[1], b[2]); uv.push(...c); }
        const d = (i, j) => pos[(n + i) * 3 + j] - pos[n * 3 + j], x = [d(1, 1) * d(2, 2) - d(1, 2) * d(2, 1), d(1, 2) * d(2, 0) - d(1, 0) * d(2, 2), d(1, 0) * d(2, 1) - d(1, 1) * d(2, 0)], luar = x[0] * nor[n * 3] + x[1] * nor[n * 3 + 1] + x[2] * nor[n * 3 + 2] >= 0;
        for (let i = 2; i < f.length; i++) idx.push(n, ...(luar ? [n + i - 1, n + i] : [n + i, n + i - 1]));
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
}

/** Kain manekin: linen dengan jahitan di tepinya. */
function kain(w, h, kepala, depan) {
    const c = document.createElement("canvas"), s = 16;
    c.width = w * s; c.height = h * s;
    const x = c.getContext("2d");
    x.fillStyle = "#ead9bf"; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "rgba(120,86,52,.07)";
    for (let i = 0; i < c.width; i += 4) x.fillRect(i, 0, 1, c.height);
    for (let i = 0; i < c.height; i += 4) x.fillRect(0, i, c.width, 1);
    x.strokeStyle = "#b08a5e"; x.lineWidth = 2.5; x.setLineDash([9, 7]);
    x.strokeRect(8, 8, c.width - 16, c.height - 16);
    if (kepala && !depan) { x.beginPath(); x.moveTo(c.width / 2, 8); x.lineTo(c.width / 2, c.height - 8); x.stroke(); }
    // kancing hanya ada di sisi depan: dua mata di kepala, sebaris di dada
    x.setLineDash([]);
    const kancing = (a, b, r) => { x.fillStyle = "#4a2a18"; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = "#ead9bf"; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { x.beginPath(); x.arc(a + i * r * 0.32, b + j * r * 0.32, r * 0.15, 0, 7); x.fill(); } };
    if (depan && kepala) {
        for (const a of [0.28, 0.72]) kancing(c.width * a, c.height * 0.52, 13);
        x.strokeStyle = "#a6321f"; x.lineWidth = 4; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(c.width * 0.36, c.height * 0.76); x.quadraticCurveTo(c.width / 2, c.height * 0.86, c.width * 0.64, c.height * 0.76); x.stroke();
    } else if (depan) for (const b of [0.2, 0.4, 0.6, 0.8]) kancing(c.width / 2, c.height * b, 7);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
}

/** Sisi alas kayu yang bertulisan arah. */
function papanNama(teks, w, h) {
    const c = document.createElement("canvas"), s = 32, x = c.getContext("2d");
    c.width = w * s; c.height = h * s;
    x.fillStyle = "#935a32"; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "#fcf1df"; x.font = `600 ${h * s * 0.62}px Bricolage, Figtree, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(teks, c.width / 2, c.height * 0.54);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    return new T.MeshStandardMaterial({ map: t, roughness: 0.7 });
}

/** Pandangan orang pertama, sama dengan pratinjau attachable di Blockbench. */
const MATA = { fov: 70.25, tangan: 27.41, tinggi: 1.62 }, GAYA_TANGAN = { r: [95, -45, 115], p: [13.5, -10, 12] };
const kosongPose = () => ({ r: [0, 0, 0], p: [0, 0, 0], s: [1, 1, 1] });
/** Dari blok (kanan, atas, depan player) ke koordinat panggung. */
const dariBlok = ([x, y, z]) => [x * BLOK, y * BLOK, -z * BLOK];

export class Panggung {
    /** @param {HTMLCanvasElement} kanvas */
    constructor(kanvas) {
        this.kanvas = kanvas;
        this.r = new T.WebGLRenderer({ canvas: kanvas, antialias: true, preserveDrawingBuffer: false });
        this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap;
        this.r.setPixelRatio(Math.min(devicePixelRatio, 2));
        this.layar = new T.Scene(); this.layar.background = new T.Color("#d79a45");
        this.kamera = new T.PerspectiveCamera(28, 1, 1, 800);
        this.cahaya = [new T.HemisphereLight("#fff3df", "#a0692f", 2.1), new T.DirectionalLight("#fff0d6", 2.6)];
        const l = this.cahaya[1]; l.position.set(-34, 62, -46); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 5; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.4;
        Object.assign(l.shadow.camera, { left: -44, right: 44, top: 52, bottom: -30, near: 1, far: 200 });
        this.layar.add(...this.cahaya);
        const dinding = new T.MeshStandardMaterial({ color: "#c08a42", roughness: 1 });
        const lantai = new T.Mesh(new T.CircleGeometry(400, 48), dinding); lantai.rotation.x = -Math.PI / 2; lantai.position.y = -5; lantai.receiveShadow = true;
        const kayu = new T.MeshStandardMaterial({ color: "#7d4a28", roughness: 0.75 }), papan = new T.MeshStandardMaterial({ color: "#935a32", roughness: 0.7 });
        this.alas = []; this.benda = new Set();
        for (const [w, h, y, m] of [[22, 2.6, -3.7, kayu], [19, 2.4, -1.2, [papan, papan, papan, papan, papanNama("Belakang", 19, 2.4), papanNama("Depan", 19, 2.4)]]]) { const b = new T.Mesh(new T.BoxGeometry(w, h, w * 0.8), m); b.position.y = y; b.castShadow = b.receiveShadow = true; this.layar.add(b); this.alas.push(b); }
        this.lantai = lantai; this.layar.add(lantai);
        this.layar.fog = new T.Fog("#d79a45", 150, 330);
        this.badan = new T.Group(); this.layar.add(this.badan);
        this.tulang = {};
        for (const [n, b] of Object.entries(BADAN)) {
            const g = new T.Group(), a = b.parent ? BADAN[b.parent].pivot : [0, 0, 0];
            g.rotation.order = "ZYX"; g.position.set(-(b.pivot[0] - a[0]), b.pivot[1] - a[1], b.pivot[2] - a[2]); g.userData.awal = g.position.clone();
            (b.parent ? this.tulang[b.parent] : this.badan).add(g); this.tulang[n] = g;
        }
        this.manekin();
        this.partikel = new Partikel(); this.partikel.onSuara = (n) => this.onSuara?.(n); this.kelompok = new Map(); this.item = null; this.ikutan = []; this.kotakTetap = null; this.pertama = false; this.pandang = { x: 0, y: 0 }; this.mata = new T.PerspectiveCamera(MATA.fov, 1, 0.5, 800); this.keadaan = "diam"; this.waktu = 0; this.coba = 0; this.naik = 0; this.mundur = 1; this.langkah = new Langkah(); this.jam = {}; this.sudut = { x: 0.42, y: 0.1, jauh: 106 }; this.pusat = new T.Vector3(0, 15, 0);
        this.#geser();
        new ResizeObserver(() => this.#ukur()).observe(kanvas.parentElement);
        this.#ukur();
        this.kurangi = matchMedia("(prefers-reduced-motion: reduce)");
        this.lihat = true; new IntersectionObserver(([e]) => { this.lihat = e.isIntersecting; }).observe(kanvas);
        let lalu = 0;
        this.r.setAnimationLoop((t) => { const asli = (t - lalu) / 1000, d = Math.min(asli, 0.1); lalu = t; if (this.lihat && !document.hidden) { this.maju(d); this.#ringankan(asli); } });
    }

    /** Di komputer yang berat, ketajaman manekin diturunkan bertahap, terakhir bayangannya. Yang tidak membantu, misalnya karena layarnya memang 30 Hz, dikembalikan. */
    #ringankan(d) {
        const u = this.beban ??= { lewati: 20, n: 0, jumlah: 0, batal: null, dulu: 0, tahap: 0 }; if (u.tahap > 4 || d > 1) return;
        if (u.lewati-- > 0) return;
        u.n++; u.jumlah += d; if (u.n < 40 && (u.jumlah < 1 || u.n < 6)) return;
        const rata = u.jumlah / u.n, rasio = this.r.getPixelRatio(), bayang = this.cahaya[1]; u.lewati = 4; u.n = u.jumlah = 0;
        if (u.batal && rata > u.dulu * 0.9) { u.batal(); u.batal = null; u.tahap = 9; return; }
        u.batal = null; if (rata < 0.024) return;
        const pasang = (x) => { this.r.setPixelRatio(x); this.#ukur(); };
        u.dulu = rata; u.tahap++;
        if (rasio > 0.75) { pasang(Math.max(0.75, rasio > 1 ? Math.max(1, rasio - 0.5) : 0.75)); u.batal = () => pasang(rasio); }
        else if (bayang.castShadow) { bayang.castShadow = false; u.batal = () => { bayang.castShadow = true; }; } else u.tahap = 9;
    }
    /** Panggung pesanan: lantainya setinggi kaki player, seperti di game, supaya efek di sekitarnya menapak. */
    pameran(ya) {
        this.lantai.position.y = ya ? 0 : -5; for (const a of this.alas) a.visible = !ya; this.partikel.lantai = ya ? 0 : undefined; this.dipamerkan = ya; this.orangPertama(false); this.tambahan([]); this.gaya(null);
        const l = this.cahaya[1], c = l.shadow.camera, n = ya ? 96 : 44; Object.assign(c, { left: -n, right: n, top: ya ? 96 : 52, bottom: ya ? -80 : -30, far: ya ? 260 : 200 }); c.updateProjectionMatrix();
        this.berhenti(); this.tetapkan([]);
    }
    /** Lihat dari mata player. */
    orangPertama(ya) { this.pertama = ya; if (ya) this.#tutup(); this.pandang = { x: 0, y: 0 }; this.partikel.kosongkan(); for (const b of this.benda) if (b.pegang) this.#genggam(b); }
    /** @param {{pemain:any, anim:Map<string,any>}|null} g pemain gerak badan dari resource pack-nya, dan animasi yang mungkin menimpa bawaan */
    gaya(g) { this.pemainBadan = g?.pemain ?? null; this.timpaan = g?.anim ?? null; }
    #ukur() {
        const { clientWidth: w, clientHeight: h } = this.kanvas.parentElement;
        if (!w || !h) return;
        this.r.setSize(w, h, false); this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix(); this.#tutup();
    }
    /** Bagian bawah panggung tertutup tombol, jadi pandangan orang pertama dinaikkan setinggi itu. */
    #tutup() { const { clientWidth: w, clientHeight: h } = this.kanvas.parentElement, a = this.kanvas.parentElement.querySelector(".alat:not(.atas-kanan)"); if (w && h) this.mata.setViewOffset(w, h, 0, a ? a.offsetHeight + 8 : 0, w, h); }
    #geser() {
        const k = this.kanvas, titik = new Map();
        let lalu = 0;
        k.addEventListener("pointerdown", (e) => { k.setPointerCapture(e.pointerId); titik.set(e.pointerId, [e.clientX, e.clientY]); lalu = 0; });
        const lepas = (e) => { titik.delete(e.pointerId); lalu = 0; };
        k.addEventListener("pointerup", lepas); k.addEventListener("pointercancel", lepas);
        k.addEventListener("pointermove", (e) => {
            const p = titik.get(e.pointerId); if (!p) return;
            if (titik.size === 1) this.putar((e.clientX - p[0]) * 0.008, (e.clientY - p[1]) * 0.006);
            titik.set(e.pointerId, [e.clientX, e.clientY]);
            if (titik.size === 2) { const [a, b] = [...titik.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (lalu) this.dekat(lalu / d); lalu = d; }
        });
        k.addEventListener("wheel", (e) => { e.preventDefault(); this.dekat(Math.exp(Math.sign(e.deltaY) * 0.08)); }, { passive: false });
        k.addEventListener("keydown", (e) => {
            const a = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
            if (a) { this.putar(...a); e.preventDefault(); } else if (e.key === "+" || e.key === "=") this.dekat(0.9); else if (e.key === "-") this.dekat(1.1);
        });
    }
    putar(x, y) { if (this.pertama) { const p = this.pandang; p.x = Math.max(-1.2, Math.min(1.2, p.x + x * 0.6)); p.y = Math.max(-1.2, Math.min(1.2, p.y + y * 0.6)); return; } if (this.tuju) this.tuju.x = undefined; this.sudut.x -= x; this.sudut.y = Math.min(1.35, Math.max(-0.12, this.sudut.y + y)); }
    dekat(s) { this.tuju = null; this.sudut.jauh = Math.min(240, Math.max(30, this.sudut.jauh * s)); }
    hadap(belakang) { this.sudut.x = belakang ? Math.PI + 0.42 : 0.42; this.sudut.y = 0.1; }

    manekin() {
        for (const m of this.kulit ?? []) { m.removeFromParent(); m.geometry.dispose(); [m.material].flat().forEach((x) => { x.map?.dispose(); x.dispose(); }); }
        this.kulit = KOTAK.map(([n, o, s]) => {
            const g = new T.BoxGeometry(...s), p = BADAN[n].pivot;
            const m = new T.Mesh(g, [[s[2], s[1]], [s[2], s[1]], [s[0], s[2]], [s[0], s[2]], [s[0], s[1]], [s[0], s[1]]].map(([w, h], i) => new T.MeshStandardMaterial({ map: kain(w, h, n === "head", i === 5 && (n === "head" || n === "body")), roughness: 0.95 })));
            m.position.set(-(o[0] + s[0] / 2) + p[0], o[1] + s[1] / 2 - p[1], o[2] + s[2] / 2 - p[2]); m.castShadow = m.receiveShadow = true;
            this.tulang[n].add(m); return m;
        });
    }
    /** @param {ImageBitmap} gambar skin 64×64 atau 64×32 @param {boolean} ramping lengan 3 piksel, seperti model Alex */
    skin(gambar, ramping) {
        const lama = gambar.height * 2 === gambar.width, t = this.#tekstur(gambar);
        for (const m of this.kulit) { m.removeFromParent(); m.geometry.dispose(); [m.material].flat().forEach((x) => { x.map?.dispose(); x.dispose(); }); }
        const uv = (w, h, d, [u, v]) => ({ east: { uv: [u, v + d], uv_size: [d, h] }, north: { uv: [u + d, v + d], uv_size: [w, h] }, west: { uv: [u + d + w, v + d], uv_size: [d, h] }, south: { uv: [u + 2 * d + w, v + d], uv_size: [w, h] }, up: { uv: [u + d, v], uv_size: [w, d] }, down: { uv: [u + d + w, v + d], uv_size: [w, -d] } });
        const mat = new T.MeshStandardMaterial({ map: t, roughness: 0.95, alphaTest: 0.5 });
        const luar = { head: [32, 0], body: [16, 32], leftArm: [48, 48], rightArm: [40, 32], leftLeg: [0, 48], rightLeg: [0, 32] };
        this.kulit = KOTAK.flatMap(([n, o, s, u]) => {
            if (ramping && n.endsWith("Arm")) { s = [3, 12, 4]; o = [n === "leftArm" ? 4 : -7, 11.5, -2]; }
            if (lama && n.startsWith("left")) u = { leftArm: [40, 16], leftLeg: [0, 16] }[n];
            return [[u, 0], ...(lama && n !== "head" ? [] : [[luar[n], n === "head" ? 0.5 : 0.25]])].map(([a, inflate]) => {
                const m = new T.Mesh(bentuk([{ origin: o, size: s, inflate, uv: uv(...s, a) }], BADAN[n].pivot, 64, lama ? 32 : 64), mat);
                m.castShadow = m.receiveShadow = true; this.tulang[n].add(m); return m;
            });
        });
    }
    /** @param {ImageBitmap|{w:number,h:number,px:Uint8Array}} g px dipakai apa adanya, supaya warna pixel ber-alpha rendah tidak rusak */
    #tekstur(g) {
        const t = new T.Texture(g.px ? { data: g.px, width: g.w, height: g.h } : g); if (g.px) t.isDataTexture = true; t.flipY = false; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true;
        return t;
    }

    /**
     * @param {any} h hasil susun() @param {{w:number,h:number,px:Uint8Array}|null} gambar @param {string} bahan @param {boolean} bertanda hanya pixel ber-alpha rendah yang menyala
     * @param {{pemain:any, asli:boolean, lapisan:any[], cari:(jalur:string)=>any}|null} paket rumus dari resource pack-nya. asli: gerakan dan gambarnya juga dari sana
     */
    pasang(h, gambar, bahan, bertanda, paket = null) {
        const pertama = !this.item; this.lepas();
        if (!h) return;
        const mat = this.#bahan(gambar, bahan, bertanda), lapisan = paket?.asli && gambar && paket.lapisan?.length ? this.#lapisan(paket.lapisan) : null;
        this.item = this.#bangun(h, gambar, paket, mat, lapisan);
        if (this.pemainLama !== paket?.pemain || this.asliLama !== paket?.asli) { paket?.pemain.ulang(); this.partikel.kosongkan(); this.pemainLama = paket?.pemain; this.asliLama = paket?.asli; }
        this.#gerak(0); this.#paskan(pertama);
    }
    /** Barang lain yang dipakai bersamaan. @param {{h:any,gambar:any,bahan:string,bertanda:boolean,paket:any}[]} daftar */
    tambahan(daftar) {
        for (const it of this.ikutan ?? []) { it.habis = true; for (const a of it.akar) { a.removeFromParent(); a.traverse((m) => m.geometry?.dispose()); } it.mat.map?.dispose(); it.mat.dispose(); this.#buangLapisan(it.lapisan); }
        this.ikutan = daftar.map(({ h, gambar, bahan, bertanda, paket }) => { paket?.pemain.ulang(); return this.#bangun(h, gambar, paket, this.#bahanBaru(gambar, bahan, bertanda), paket?.asli && gambar && paket.lapisan?.length ? this.#lapisanBaru(paket.lapisan) : null); });
        if (daftar.length) this.#paskan(false);
    }
    #bangun(h, gambar, paket, mat, lapisan) {
        const g = h.geo["minecraft:geometry"][0], { texture_width: tw, texture_height: th } = g.description;
        const asal = {}; for (const [n, baru] of Object.entries(h.asal ?? {})) for (const x of baru) asal[x] = n;
        const peta = {}, akar = [], jala = [];
        for (const b of g.bones) {
            if (BADAN[b.name]) continue;
            const a = (BADAN[b.parent] ?? g.bones.find((x) => x.name === b.parent)).pivot, w = new T.Group();
            w.rotation.order = "ZYX"; w.position.set(-(b.pivot[0] - a[0]), b.pivot[1] - a[1], b.pivot[2] - a[2]);
            w.userData = { awal: w.position.clone(), putar: b.rotation ?? [0, 0, 0], skala: 1 };
            if (BADAN[b.parent]) { w.userData.asal = { awal: w.position.clone(), pivot: b.pivot }; this.tulang[b.parent].add(w); akar.push(w); } else peta[b.parent].add(w);
            if (b.cubes?.length || b.poly_mesh) {
                const g = bentuk(b.cubes ?? [], b.pivot, tw, th, b.poly_mesh), n = asal[b.name] ?? "";
                for (const l of lapisan ?? [null]) { const x = l && this.#bahanLapis(l, n), m = new T.Mesh(g, x ?? mat); m.castShadow = Boolean(gambar) && !x?.transparent; m.receiveShadow = Boolean(gambar); if (l) jala.push({ m, l, aturan: l.tampak.filter(([p]) => p.test(n)).map((a) => a[1]) }); w.add(m); }
            }
            peta[b.name] = w;
        }
        return { h, peta, akar, mat, jala, lapisan, paket, asal, jam: {}, id: g.description.identifier.split(".").pop() };
    }
    /**
     * Geser, besarkan, dan putar barang yang sudah tampil tanpa membangunnya ulang. Hasil akhirnya sama dengan susun() pada letak itu.
     * @param {{geser:number[],skala:number,putar:number[]}} o @param {boolean} halus meluncur ke sana, bukan langsung pindah
     */
    letakkan({ geser, skala, putar }, halus) {
        const tuju = [...geser, skala, ...putar], jalan = this.letak?.some((x, i) => x !== this.letakTuju[i]);
        this.letakTuju = tuju; if (!this.letak || !(halus || jalan) || this.kurangi.matches) this.letak = [...tuju];
        this.#terapkan();
    }
    #luncur(d) {
        if (!this.letak || !this.letak.some((x, i) => x !== this.letakTuju[i])) return;
        const f = 1 - Math.exp(-d * 28);
        this.letak = this.letak.map((x, i) => { const t = this.letakTuju[i]; return Math.abs(t - x) < (i === 3 ? 0.002 : 0.02) ? t : x + (t - x) * f; });
        this.#terapkan();
    }
    #terapkan() {
        const l = this.item?.h.letakBarang; if (!l) return;
        const k = this.letak[3] / l.skala;
        for (const { userData: u } of this.item.akar) {
            const d = u.asal.pivot.map((x, i) => (x - l.pusat[i] - l.geser[i]) * (k - 1) + this.letak[i] - l.geser[i]);
            u.awal.set(u.asal.awal.x - d[0], u.asal.awal.y + d[1], u.asal.awal.z + d[2]); u.putar = this.letak.slice(4); u.skala = k;
        }
    }
    /** Bahan dan texture dipakai ulang selama gambarnya sama, karena menyiapkannya di kartu grafis itu berat. */
    #bahan(gambar, bahan, bertanda) {
        const lama = this.bahanLama;
        if (lama && lama.px === gambar?.px && lama.bahan === bahan && lama.bertanda === bertanda) return lama.mat;
        lama?.mat.map?.dispose(); lama?.mat.dispose(); const mat = this.#bahanBaru(gambar, bahan, bertanda);
        this.bahanLama = { px: gambar?.px, bahan, bertanda, mat };
        return mat;
    }
    #bahanBaru(gambar, bahan, bertanda) {
        const dasar = { map: gambar ? this.#tekstur(gambar) : null, side: T.DoubleSide, alphaTest: bahan === "biasa" ? 0.5 : 0.01, transparent: bahan === "bening" };
        // tanpa texture: bentuknya saja, tipis, supaya tidak dikira hasil akhirnya
        if (!gambar) Object.assign(dasar, { color: "#fff6e6", alphaTest: 0, transparent: true, opacity: 0.3, depthWrite: false });
        const mat = new T.MeshStandardMaterial({ ...dasar, roughness: 0.9 });
        if (bahan === "nyala" && gambar) {
            mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <alphatest_fragment>", `#include <alphatest_fragment>
                float nyala = ${bertanda ? "1.0 - diffuseColor.a" : "1.0"}; totalEmissiveRadiance += diffuseColor.rgb * nyala; diffuseColor.rgb *= 1.0 - nyala; diffuseColor.a = 1.0;`); };
            mat.customProgramCacheKey = () => `nyala${Number(Boolean(bertanda))}`;
        }
        return mat;
    }
    #lapisan(daftar) {
        if (this.lapisLama?.daftar === daftar) return this.lapisLama.isi;
        this.#buangLapisan(this.lapisLama?.isi); const isi = this.#lapisanBaru(daftar);
        this.lapisLama = { daftar, isi }; return isi;
    }
    #lapisanBaru(daftar) { return daftar.map((l) => ({ ...l, map: l.gambar.map((g) => this.#tekstur(g)), mat: new Map() })); }
    #buangLapisan(isi) { for (const l of isi ?? []) { l.map.forEach((t) => t.dispose()); for (const m of l.mat.values()) m.dispose(); } }
    /** Bahan sebuah bagian menurut render controller-nya. Yang ditulis belakangan menang. */
    #bahanLapis(l, tulang) {
        const nama = l.paksa ?? l.bahan.filter(([p]) => p.test(tulang)).at(-1)?.[1] ?? "", bening = l.paksa ? l.paksa === "bening" : /blend|translucent|transparent|wind/.test(nama), nyala = l.paksa ? l.paksa === "nyala" : /emissive|glow/.test(nama), k = `${+bening}${+nyala}`;
        if (!l.mat.has(k)) {
            const m = new T.MeshStandardMaterial({ map: l.map[0], side: T.DoubleSide, roughness: 0.9, alphaTest: bening || nyala ? 0.01 : 0.5, transparent: bening, depthWrite: !bening });
            if (nyala || l.terang) {
                const tanda = nyala && !l.terang && (!l.paksa || l.tanda);
                m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <alphatest_fragment>", `#include <alphatest_fragment>
                float nyala = ${tanda ? "1.0 - diffuseColor.a" : "1.0"}; totalEmissiveRadiance += diffuseColor.rgb * nyala; diffuseColor.rgb *= 1.0 - nyala; ${bening ? "" : "diffuseColor.a = 1.0;"}`); };
                m.customProgramCacheKey = () => `lapis${+tanda}${+bening}`;
            }
            l.mat.set(k, m);
        }
        return l.mat.get(k);
    }
    /** Bingkai texture, bagian yang tampil, dan kilau, dihitung tiap gambar. */
    #rupaLapis(it, k) {
        let ada = false;
        for (const l of it.lapisan) {
            l.hidup = Boolean(l.syarat(k)); ada ||= l.hidup; if (!l.hidup) continue;
            const n = l.map.length, t = l.map[((Math.floor(l.nomor?.(k) ?? 0) % n) + n) % n];
            if (l.uv) { t.offset.set(...l.uv.geser.map((f) => f(k))); t.repeat.set(...l.uv.skala.map((f) => f(k))); }
            const c = l.kilau?.map((f) => f(k));
            for (const m of l.mat.values()) { m.map = t; if (c) m.emissive.setRGB(c[0] * c[3], c[1] * c[3], c[2] * c[3]); }
        }
        for (const { m, l, aturan } of it.jala) m.visible = l.hidup && (aturan.length ? Boolean(aturan.at(-1)(k)) : true);
        it.sembunyi = !ada;
    }
    /** Titik nol dan arah sebuah tempat, dalam blok. Efek di locator terbalik setengah putaran, sama seperti di game. */
    #tempat({ lokator, dunia, putar = 0, benda, item }) {
        let m, di = null, skala = 1;
        if (dunia) m = new T.Matrix4().makeRotationY(-putar * R).setPosition(...dariBlok(dunia));
        else if (benda) {
            const b = benda.tulang.find((x) => Object.keys(x.lokator ?? {}).some((n) => n.toLowerCase() === lokator)), n = b && Object.keys(b.lokator).find((x) => x.toLowerCase() === lokator); benda.akar.updateWorldMatrix(true, true);
            m = (b ? benda.peta[b.name] : benda.akar).matrixWorld.clone(); if (b) di = { p: b.lokator[n], pusat: b.pivot, putar: b.lokatorPutar?.[n] }; if (!benda.pegang) skala = 0.9375;
        } else {
            const it = item ?? this.item, l = it?.h.lokator?.[lokator], g = l && (l.badan ? this.tulang[l.badan] : it.peta[l.tulang]);
            if (g) { g.updateWorldMatrix(true, false); m = g.matrixWorld.clone(); di = { p: l.titik, pusat: l.badan ? BADAN[l.badan].pivot : it.h.geo["minecraft:geometry"][0].bones.find((b) => b.name === l.tulang).pivot, putar: l.putar }; } else m = this.badan.matrixWorld.clone();
        }
        if (di) { const u = new T.Matrix4(); if (di.putar) u.makeRotationFromEuler(new T.Euler(-di.putar[0] * R, -di.putar[1] * R, di.putar[2] * R, "ZYX")); m.multiply(u.setPosition(-(di.p[0] - di.pusat[0]), di.p[1] - di.pusat[1], di.p[2] - di.pusat[2])); }
        const e = m.elements, kolom = (i, s) => { const n = Math.hypot(e[i], e[i + 1], e[i + 2]) || 1; return [s * e[i] / n, s * e[i + 1] / n, s * e[i + 2] / n]; };
        return { o: [e[12] / BLOK, e[13] / BLOK, e[14] / BLOK], X: kolom(0, di ? -1 : 1), Y: kolom(4, di ? -1 : 1), Z: kolom(8, 1), skala: di ? Math.hypot(e[0], e[1], e[2]) * skala : 1 };
    }
    #pancar(e, tempat) {
        // bind_to_actor: false berarti efeknya tertinggal di tempat. Dengan locator, di game ia muncul di titik nol dunia.
        if (e.lepas) { if (!e.lokator) { const f = this.#tempat({ ...tempat, lokator: "" }); this.partikel.nyalakan(e.isi, { dunia: [f.o[0], f.o[1], -f.o[2]] }, e.v); } return; }
        if (tempat.item?.paket?.pemain.d.jenis === "player") {
            // beberapa barang dari file player yang sama menjalankan animasi yang sama. Efeknya cukup sekali, dari barang yang punya locator-nya
            const punya = (it) => Boolean(it?.h.lokator?.[e.lokator]); if (e.lokator && !punya(tempat.item) && [this.item, ...this.ikutan].some(punya)) return;
            const kunci = this.sudahPancar ??= new Map(), x = kunci.get(e.isi) ?? []; if (x.includes(e.lokator)) return; kunci.set(e.isi, [...x, e.lokator]);
        }
        this.partikel.nyalakan(e.isi, { lokator: e.lokator, ...tempat }, e.v, e.ikat);
    }
    /** Partikel digambar sebagai kumpulan persegi, satu kumpulan tiap texture. */
    #gambarPartikel(d, q) {
        const P = this.partikel, it = this.item; if (!P.pancar.length && !P.butir.length) { for (const x of this.kelompok.values()) x.visible = false; return; }
        this.badan.updateMatrixWorld(true); const mundur = ["jalan", "lari", "terbang", "renang"].includes(this.keadaan) ? KECEPATAN[this.keadaan] : 0;
        P.air = this.keadaan === "renang"; P.maju(d, q, (t) => this.#tempat(t ?? {}), mundur);
        const isi = new Map(), arah = (m, i) => { const v = new T.Vector3().setFromMatrixColumn(m, i); return [v.x, v.y, v.z]; }, lensa = (k) => ({ letak: k.position.toArray().map((x) => x / BLOK), kanan: arah(k.matrixWorld, 0), atas: arah(k.matrixWorld, 1) }), luar = lensa(this.pertama ? this.mata : this.kamera), dekat = this.pertama ? { letak: [0, MATA.tangan / BLOK, 0], kanan: [-1, 0, 0], atas: [0, 1, 0] } : luar;
        for (const b of P.butir) {
            const g = (this.cari ?? it?.paket?.cari)?.(b.p.gambar); if (!g?.px) continue;
            let t = b.p; while (t.induk && !t.tempat) t = t.induk; const tangan = this.pertama && Boolean(t.tempat) && !t.tempat.dunia && (!t.tempat.benda || Boolean(t.tempat.benda.pegang)); if (tangan && !t.tempat.benda) continue;
            const r = P.rupa(b, q, tangan ? dekat : luar); if (!r) continue;
            const kunci = `${tangan ? "1" : "0"}${b.p.gambar}|${b.p.tambah ? "t" : b.p.padat ? "p" : "b"}`; let a = isi.get(kunci); if (!a) isi.set(kunci, a = { g, pos: [], uv: [], warna: [], idx: [], tangan });
            const n = a.pos.length / 3, w = r.warna.map((x, i) => i < 3 ? Math.min(1, Math.max(0, x)) ** 2.2 : b.p.padat ? 1 : Math.min(1, Math.max(0, x)));
            for (const [u, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { a.pos.push(...r.o.map((x, i) => (x + u * r.e[i] + v * r.f[i]) * BLOK)); a.uv.push(r.uv[u < 0 ? 0 : 2], r.uv[v > 0 ? 1 : 3]); a.warna.push(...w); }
            a.idx.push(n, n + 2, n + 1, n + 2, n + 3, n + 1);
        }
        for (const [k, x] of this.kelompok) if (!isi.has(k)) x.visible = false;
        for (const [k, a] of isi) {
            let x = this.kelompok.get(k);
            if (!x) {
                const jenis = k.at(-1);
                x = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ map: this.#tekstur(a.g), vertexColors: true, transparent: jenis !== "p", alphaTest: jenis === "p" ? 0.5 : 0.004, depthWrite: jenis === "p", side: T.DoubleSide, fog: false, ...(jenis === "t" ? { blending: 2 } : {}) }));
                x.frustumCulled = false; x.renderOrder = 2; this.layar.add(x); this.kelompok.set(k, x);
            }
            x.visible = true; x.userData.tangan = a.tangan; x.geometry.dispose(); const g = x.geometry = new T.BufferGeometry();
            g.setAttribute("position", new T.Float32BufferAttribute(a.pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(a.uv, 2)); g.setAttribute("color", new T.Float32BufferAttribute(a.warna, 4)); g.setIndex(a.idx);
        }
    }
    /** Mundurkan kamera secukupnya supaya barang besar tidak terpotong. */
    #paskan(langsung) {
        const k = [this.item?.h.kotak, ...this.ikutan.map((x) => x.h.kotak), this.kotakTetap].filter(Boolean); if (!k.length) return;
        this.#bingkai({ min: [0, 1, 2].map((i) => Math.min(...k.map((x) => x.min[i]))), max: [0, 1, 2].map((i) => Math.max(...k.map((x) => x.max[i]))) }, langsung);
    }
    #bingkai(k, langsung) {
        const atas = Math.max(33, Math.min(90, k.max[1])), bawah = Math.min(-5, Math.max(-40, k.min[1])), lebar = Math.min(110, 2 * Math.max(9, ...[0, 2].flatMap((i) => [Math.abs(k.min[i]), Math.abs(k.max[i])])));
        const jauh = Math.max((atas - bawah) * 1.3, lebar * 1.05) / (2 * Math.tan(14 * R));
        if (this.pas && Math.abs(this.pas - jauh) < 6) return;
        this.pas = jauh; this.tuju = { jauh: Math.min(240, jauh), y: (atas + bawah) / 2 - (atas - bawah) * 0.04 };
        if (langsung || this.kurangi.matches) this.#dekati(1);
    }
    /** Kamera menyusul bingkainya pelan-pelan, supaya tidak melompat. */
    #dekati(f) {
        const t = this.tuju; if (!t) return;
        if (t.z !== undefined) { this.pusat.z += (t.z - this.pusat.z) * f; if (Math.abs(t.z - this.pusat.z) < 0.05) { this.pusat.z = t.z; t.z = undefined; } }
        if (t.x !== undefined) { this.sudut.x += (t.x - this.sudut.x) * f; if (Math.abs(t.x - this.sudut.x) < 0.002) t.x = undefined; }
        this.sudut.jauh += (t.jauh - this.sudut.jauh) * f; this.pusat.y += (t.y - this.pusat.y) * f;
        if (f === 1 || Math.abs(t.jauh - this.sudut.jauh) + Math.abs(t.y - this.pusat.y) < 0.05 && t.x === undefined && t.z === undefined) this.tuju = null;
    }
    lepas() {
        if (!this.item) return; this.item.habis = true;
        for (const a of this.item.akar) { a.removeFromParent(); a.traverse((m) => m.geometry?.dispose()); }
        this.item = null;
    }
    main(k) { this.keadaan = k; this.coba = 0; this.jam = {}; for (const it of this.ikutan) it.jam = {}; }

    // ---------- benda lepas dan urutan efek ----------
    /**
     * Model yang berdiri sendiri: entity yang di game dimunculkan script, atau barang yang dipegang.
     * @param {{geo:any, pemain:any, lapisan:any[], pegang?:string, letak?:number[], ke?:number[]|null, putar?:number, ukuran?:number, lama?:number}} o letak dalam blok: kanan, atas, depan
     */
    munculkan({ geo, pemain, lapisan, pegang = "", letak = [0, 0, 0], ke = null, putar = 0, ukuran = 1, lama = Infinity, blok = null }) {
        const akar = new T.Group(), peta = {}, jala = [], isi = this.#lapisanBaru(lapisan), geometri = [], tw = geo.tw || 64, th = geo.th || 64;
        for (const b of geo.bones) { const w = new T.Group(), a = geo.bones.find((x) => x.name === b.parent)?.pivot ?? [0, 0, 0]; w.rotation.order = "ZYX"; w.position.set(-(b.pivot[0] - a[0]), b.pivot[1] - a[1], b.pivot[2] - a[2]); w.userData = { awal: w.position.clone(), putar: b.rotation }; peta[b.name] = w; }
        // block diputar dan dibesarkan dari tengahnya, bukan dari alasnya
        const dalam = blok ? new T.Group() : akar; if (blok) { dalam.position.y = -8; akar.add(dalam); }
        for (const b of geo.bones) {
            const n = b.name.toLowerCase(); (peta[b.parent] ?? dalam).add(peta[b.name]); if (blok?.tampak.get(n) === false) peta[b.name].visible = false; if (!b.cubes.length && !b.poly_mesh) continue;
            const utuh = blok ? null : bentuk(b.cubes, b.pivot, tw, th, b.poly_mesh); if (utuh) geometri.push(utuh);
            for (const l of isi) {
                let g = utuh; if (blok) { const c = b.cubes.map((c) => ({ ...c, uv: Object.fromEntries(Object.entries(c.uv).filter(([sisi, f]) => { const x = f.material_instance ?? sisi; return l.wajah === (blok.isi[x] ? x : "*"); })) })).filter((c) => Object.keys(c.uv).length); if (!c.length) continue; g = bentuk(c, b.pivot, tw, th); geometri.push(g); }
                const x = this.#bahanLapis(l, n), m = new T.Mesh(g, x); m.castShadow = !x.transparent; m.receiveShadow = true; jala.push({ m, l, aturan: l.tampak.filter(([p]) => p.test(n)).map((a) => a[1]) }); peta[b.name].add(m);
            }
        }
        const b = { akar, peta, jala, lapisan: isi, geometri, pemain, tulang: geo.bones, letak, ke, lama, umur: 0, pegang, blok, ukuran, habis: false };
        if (pegang) {
            // barang yang memakai binding dihitung dari 24 piksel di bawah genggaman. Yang tanpa binding tepat di genggaman.
            b.turun = geo.bones.some((x) => x.ikat) ? 24 : 0; if (pemain) pemain.konteks.item_slot = pegang === "kiri" ? "off_hand" : "main_hand"; this.tulang[pegang === "kiri" ? "leftArm" : "rightArm"].add(akar); this.#genggam(b);
        } else {
            // letak dalam arah player: kanan, atas, depan. Geseran block memakai sumbu dunia, dan depan player adalah z minus
            akar.position.set(...dariBlok(letak)); akar.rotation.order = "ZYX"; akar.rotation.y = -putar * R;
            if (blok) { const [x, y, z] = blok.geser, p = new T.Vector3(x, y, z).applyAxisAngle(new T.Vector3(0, 1, 0), -putar * R).multiplyScalar(BLOK * ukuran); akar.position.add(p); akar.position.y += BLOK * ukuran / 2; akar.rotation.set(blok.putar[0] * R, (blok.putar[1] - putar) * R, blok.putar[2] * R); }
            akar.scale.set(...[0, 1, 2].map((i) => ukuran / 0.9375 * (blok?.skala[i] ?? 1))); this.layar.add(akar);
        }
        this.benda.add(b); this.#gerakBenda(b, 0, this.q ?? {}); return b;
    }
    /** Letak barang di tangan. Di orang pertama, tulang itemnya digeser animasi bawaan. */
    #genggam(b) {
        const kiri = b.pegang === "kiri", p = BADAN[kiri ? "leftArm" : "rightArm"].pivot, i = kiri ? [6, 15, 1] : [-6, 15, 1], napas = this.pertama && !kiri ? Math.sin((this.waktu ?? 0) * 45 * R) * 0.5 : 0;
        b.akar.position.set(-(i[0] - p[0]), i[1] - b.turun - p[1] + napas, i[2] - p[2] - (this.pertama ? 1 : 0)); if (b.pemain) b.pemain.konteks.is_first_person = +this.pertama;
    }
    hilangkan(b) { if (!this.benda.delete(b)) return; b.habis = true; b.pemain?.ulang(); b.akar.updateWorldMatrix(true, true); b.akar.removeFromParent(); b.geometri.forEach((g) => g.dispose()); this.#buangLapisan(b.lapisan); }
    #gerakBenda(b, d, q) {
        b.umur += d; if (b.umur >= b.lama) return this.hilangkan(b);
        const milik = { ...q, life_time: b.umur };
        if (b.ke) {
            const u = Math.min(1, b.umur / b.lama), l = b.langkah ??= new Langkah(), laju = Math.hypot(...b.letak.map((x, i) => b.ke[i] - x)) / (b.lama < Infinity ? b.lama : 1); l.maju(laju, d); b.akar.position.set(...dariBlok(b.letak.map((x, i) => x + (b.ke[i] - x) * u)));
            Object.assign(milik, { modified_move_speed: l.laju, modified_distance_moved: l.jarak, ground_speed: laju, is_moving: 1, is_on_ground: 1 });
        }
        if (b.pegang && this.pertama) this.#genggam(b);
        if (b.pemain) { b.pemain.konteks.owning_entity = b.pegang ? this.pemilik ?? 0 : 0; b.pemain.v.attack_time = b.pegang ? this.pukulan ?? 0 : 0; b.pemain.v.is_first_person = +(b.pegang && this.pertama); }
        const h = b.pemain?.maju(d, milik);
        for (const g of Object.values(b.peta)) g.userData.jumlah = { r: [...g.userData.putar], p: [0, 0, 0], s: [1, 1, 1] };
        for (const t of b.tulang) { const a = h?.pose.get(t.name.toLowerCase()), j = b.peta[t.name].userData.jumlah; if (a) for (let i = 0; i < 3; i++) { j.r[i] += a.r[i]; j.p[i] += a.p[i]; j.s[i] *= a.s[i]; } }
        this.#terapkanPose(b.peta); this.#rupaLapis(b, h?.k ?? { q: milik, v: {} });
        const s = !b.pegang && h && b.pemain.skala(h.k); if (s) b.akar.scale.set(...s.map((x) => (x || 1e-5) * b.ukuran / 0.9375));
        for (const e of h?.efek ?? []) this.#pancar(e, { benda: b });
        if (d) for (const n of h?.suara ?? []) this.onSuara?.(n);
    }
    /** Benda yang terus tampil: barang di tangan, atau entity yang memang isi pesanannya. */
    tetapkan(daftar) {
        for (const b of this.tetap ?? []) this.hilangkan(b); this.tetap = daftar.map((o) => this.munculkan(o));
        const lepas = this.tetap.filter((b) => !b.pegang), k = new T.Box3(); for (const b of lepas) { b.akar.updateMatrixWorld(true); k.expandByObject(b.akar); }
        this.kotakTetap = k.isEmpty() ? null : { min: k.min.toArray(), max: k.max.toArray() }; if (this.kotakTetap) this.#paskan(false); return this.tetap;
    }
    /** Manekin kedua sebagai lawan. @param {number[]} letak */
    #lawan(letak, lama) {
        const akar = new T.Group(), peta = {};
        for (const [n, b] of Object.entries(BADAN)) { const g = new T.Group(); g.position.copy(this.tulang[n].userData.awal); peta[n] = g; (b.parent ? peta[b.parent] : akar).add(g); }
        for (const m of this.kulit) { const n = Object.keys(this.tulang).find((x) => this.tulang[x] === m.parent), c = m.clone(); peta[n].add(c); }
        akar.position.set(...dariBlok(letak)); akar.rotation.y = Math.PI; this.layar.add(akar);
        this.benda.add({ akar, peta: {}, jala: [], lapisan: [], geometri: [], tulang: [], pemain: null, letak, lama: lama ?? Infinity, umur: 0 });
    }
    /**
     * Mainkan satu urutan efek.
     * @param {any} x satu interaksi @param {{entity:(id:string)=>any, partikel:(id:string)=>any, pemain:any[], jangkau:{depan:number,sisi:number}, maju?:(u:number)=>void, selesai:()=>void}} o
     */
    mainkan(x, o) {
        this.berhenti(); const s = this.sudut, dulu = { keadaan: this.keadaan, x: s.x, jauh: this.pas ?? s.jauh, y: this.pusat.y };
        this.jadwal = { x, o, t: 0, n: 0, dulu, milik: [], pulih: [] };
        this.main("diam"); const { depan, sisi } = o.jangkau;
        if (depan > 1.2 || sisi > 1) this.tuju = { jauh: Math.min(420, Math.max(dulu.jauh, (depan * BLOK + 2 * Math.max(depan > 1.2 ? 26 : 5, sisi * BLOK) + 8) / (0.4987 * Math.min(1.5, Math.max(0.8, this.kamera.aspect))))), y: dulu.y, z: -depan * BLOK / 2, x: depan > 1.2 ? (Math.sin(s.x) < 0 ? -1.12 : 1.12) + Math.round(s.x / (2 * Math.PI)) * 2 * Math.PI : undefined };
        if (this.kurangi.matches) this.#dekati(1);
    }
    #jadwalkan(d) {
        const j = this.jadwal; if (!j) return; j.t += d;
        for (const p of j.pulih) if (p.sampai <= j.t && !p.sudah) { p.sudah = true; p.balik(); }
        while (this.jadwal === j && j.x.langkah[j.n]?.detik <= j.t) this.#langkahEfek(j.x.langkah[j.n++], j);
        if (j.t >= j.x.lama) { const { selesai } = j.o; this.berhenti(); selesai(); } else j.o.maju?.(j.t / j.x.lama);
    }
    #langkahEfek(s, j) {
        if (s.gerakan) this.main(s.gerakan);
        else if (s.entity) { const e = j.o.entity(s.entity); if (e) this.munculkan({ ...e, letak: s.letak, ke: s.ke, putar: s.putar, ukuran: s.ukuran ?? e.ukuran, lama: s.lama ?? e.lama ?? j.x.lama }); }
        else if (s.partikel) { const isi = j.o.partikel(s.partikel); if (isi) this.partikel.nyalakan(isi, { dunia: s.letak, putar: s.putar }, null); }
        else if (s.sasaran) this.#lawan(s.sasaran, s.lama);
        else if (s.suara) this.onSuara?.(s.suara, s);
        else if (s.animasi) { const p = this.sumberGaya ?? this.pemainBadan; if (p?.main(s.animasi, s.lama)) j.pulih.push({ sampai: Infinity, balik: () => p.henti(s.animasi) }); }
        else if (s.blok) for (const e of j.o.blok?.(s) ?? []) this.munculkan({ ...e, lama: s.lama ?? j.x.lama });
        else if (s.atur) for (const p of j.o.pemain) for (const [k, v] of s.atur) {
            const m = /^(q|query|v|variable)\.(.+)$/.exec(k), [wadah, n] = !m ? [p.prop, k] : m[1][0] === "q" ? [p.paksaQ ??= {}, m[2]] : [p.v, m[2]], ada = n in wadah, lama = wadah[n];
            wadah[n] = v; j.pulih.push({ sampai: s.lama ? s.detik + s.lama : Infinity, balik: () => { if (ada) wadah[n] = lama; else delete wadah[n]; } });
        }
    }
    berhenti() {
        for (const b of [...this.benda]) if (!this.tetap?.includes(b)) this.hilangkan(b);
        const j = this.jadwal; if (!j) return; this.jadwal = null;
        for (const p of j.pulih.reverse()) if (!p.sudah) p.balik();
        this.main(j.dulu.keadaan); this.tuju = { jauh: j.dulu.jauh, y: j.dulu.y, z: 0, x: j.x.langkah.length && j.o.jangkau.depan > 1.2 ? j.dulu.x : undefined };
    }

    #gerak(d) {
        const B = this.tulang, t = (this.waktu += d), fase = (this.coba += d) % SIKLUS, L = this.langkah, dorong = this.keadaan === "udara" ? lompat(fase) : null;
        // setelah mendarat, game kembali ke keadaan diam
        const k = dorong && !dorong.udara ? "diam" : this.keadaan, kena = k === "kena" && fase < LAMA_KENA;
        if (kena && !this.merah) L.kaget();
        this.merah = kena; L.maju(["jalan", "lari"].includes(k) ? KECEPATAN[k] : 0, d);
        const pukul = this.pukulan = k === "pukul" && fase < LAMA_PUKUL ? fase / LAMA_PUKUL : 0, laju = KECEPATAN[k] ?? 0, tcos0 = Math.cos(L.jarak * 38.17 * R) * L.laju * 57.3;
        const q = { anim_time: 0, life_time: t, delta_time: d, modified_move_speed: L.laju, ground_speed: laju, modified_distance_moved: L.jarak, walk_distance: L.jarak, is_moving: +(laju > 0), is_on_ground: +(!["udara", "terbang", "renang"].includes(k)), is_sneaking: +(k === "jongkok"), is_sprinting: +(k === "lari"), is_gliding: +(k === "terbang"), is_swimming: +(k === "renang"), is_riding: +(k === "naik"), is_sleeping: +(k === "tidur"), is_in_water: +(k === "renang"), is_jumping: +(k === "udara"), vertical_speed: dorong?.laju ?? (k === "terbang" ? -1.8 : 0), health: 20, max_health: 20, is_alive: 1, is_local_player: 1, hurt_time: kena ? 10 * (1 - fase / LAMA_KENA) : 0, time_of_day: 0.25, moon_phase: 0, model_scale: 1, distance_from_camera: this.pertama ? 0 : 5, is_first_person: +this.pertama, target_x_rotation: k === "terbang" ? 10 : 0, head_x_rotation: () => k === "terbang" ? 10 : 0, body_y_rotation: 0, target_y_rotation: 0, position_delta: (i) => i === 2 ? -laju / 20 : 0 };
        this.sudahPancar = null; this.q = q; this.pemilik = { q: { ...q, property: (n) => this.sumberGaya?.prop[n] ?? 0 }, v: Object.assign(Object.create(this.sumberGaya?.v ?? null), { attack_time: pukul, is_first_person: +this.pertama, tcos0 }) }; const semua = [this.item, ...this.ikutan].filter(Boolean), pegang = { kanan: false, kiri: false }; for (const b of this.benda) if (b.pegang) pegang[b.pegang] = true;
        q.is_item_equipped = (n) => +(n === "off_hand" || n === 1 ? pegang.kiri : pegang.kanan);
        for (const it of semua) { const v = it.paket?.pemain.v ?? (it.v ??= {}); v.attack_time = pukul; v.is_first_person = +this.pertama; if (it.paket?.pemain.d.jenis === "pegang") it.paket.pemain.konteks.owning_entity = this.pemilik; if (!it.paket) v.tcos0 = tcos0; it.jalan = it.paket?.pemain.maju(d, { ...q }); }

        // gerak badan: rumus bawaan game, ditambah animasi dari resource pack-nya
        const punya = this.dipamerkan && semua.find((it) => it.paket?.pemain.d.jenis === "player"), badan = !this.dipamerkan ? null : punya ? punya.jalan : (() => { const p = this.pemainBadan; if (!p) return null; p.v.attack_time = pukul; return p.maju(d, { ...q }); })();
        this.sumberGaya = punya ? punya.paket.pemain : this.pemainBadan;
        const ganti = this.dipamerkan && this.timpaan?.size ? (nama, B) => this.#timpa(nama, B, { q: { ...q }, v: { tcos0, attack_time: pukul, attack_body_rot_y: Math.sin(360 * Math.sqrt(pukul) * R) * 10, gliding_speed_value: 1, swim_amount: +(k === "renang") }, c: {} }) : null;
        const jadi = pose(k, { hidup: t, jarak: L.jarak, laju: L.laju, pukul }, ganti, pegang), nol = kosongPose();
        for (const [n, b] of Object.entries(jadi)) {
            const x = badan?.pose.get(n.toLowerCase()) ?? nol, sisa = 1 - (x.timpa ?? 0); let r = b.r.map((z, i) => z * sisa + x.r[i]), p = b.p.map((z, i) => z * sisa + x.p[i]), s = x.s;
            if (this.pertama) [r, p, s] = this.#tanganPertama(n, pukul, laju, t);
            const a = B[n].userData.awal; B[n].rotation.set(-r[0] * R, -r[1] * R, r[2] * R); B[n].position.set(a.x - p[0], a.y + p[1], a.z + p[2]); B[n].scale.set(...s.map((z) => z || 1e-5));
        }
        this.naik = (dorong?.tinggi ?? 0) * BLOK;
        // tinggi badan terhadap alas, supaya yang tengkurap, duduk, dan tidur tidak tembus
        if (this.pertama) this.badan.position.set(0, 0, 0); else this.badan.position.set(0, { terbang: 14, renang: 10, naik: -10, tidur: 2 }[k] ?? this.naik, k === "tidur" ? -16 : 0);
        for (const m of this.kulit) m.visible = !this.pertama || m.parent === B.rightArm && !pegang.kanan;
        for (const it of semua) for (const a of it.akar) a.visible = !this.pertama;
        for (const m of [...this.kulit.flatMap((x) => x.material), ...semua.flatMap((it) => [it.mat, ...(it.lapisan ?? []).flatMap((l) => [...l.mat.values()])])]) { m.userData.warna ??= m.color.clone(); m.color.copy(m.userData.warna); if (kena) { m.color.g *= 0.35; m.color.b *= 0.35; } }
        for (const b of [...this.benda]) this.#gerakBenda(b, d, q);
        for (const it of semua) this.#gerakItem(it, k, d, q, it === this.item ? this.jam : it.jam);
        if (badan && !punya) { for (const e of badan.efek) this.#pancar(e, { item: this.item }); if (d) for (const n of badan.suara) this.onSuara?.(n); }
    }
    /** Animasi bawaan yang ditimpa resource pack-nya. */
    #timpa(nama, B, k) {
        const a = this.timpaan.get(nama); if (!a) return null; const h = {}, p = Number(a.animation_length) || 0, w = p && a.loop ? k.q.life_time % p : k.q.life_time; k.q.anim_time = w;
        for (const [n, c] of Object.entries(a.bones ?? {})) { const kini = Object.entries(B).find(([x]) => x.toLowerCase() === n.toLowerCase())?.[1]; if (!kini) continue; const o = h[n.toLowerCase()] = {}; k.iniV = kini.r; if (c.rotation !== undefined) o.r = nilai(c.rotation, w, k); k.iniV = kini.p; if (c.position !== undefined) o.p = nilai(c.position, w, k); }
        return h;
    }
    /** Tangan di pandangan orang pertama, menurut animasi bawaan player_firstperson. */
    #tanganPertama(n, pukul, laju, t) {
        const o = kosongPose(), S = (x) => Math.sin(x * R); if (n !== "rightArm" && n !== "leftArm") return [o.r, o.p, o.s];
        const bob = this.ayunTangan = (this.ayunTangan ?? 0) + ((laju ? 0.1 : 0) - (this.ayunTangan ?? 0)) * 0.05, j = this.langkah.jarak / 4; o.p[0] += S(-j * 180) * bob * 9.75; o.p[1] -= Math.abs(Math.cos(j * 180 * R)) * bob * 15;
        if (n === "leftArm") return [o.r, o.p, o.s];
        o.r = [...GAYA_TANGAN.r]; o.p = o.p.map((x, i) => x + GAYA_TANGAN.p[i]);
        if (pukul > 0) {
            const f = S((1 - pukul) * 180), a = S(f * pukul * 112), u = f * (1 - pukul) ** 2, b = S(u * 280);
            o.p[0] += Math.max(-7, -15.5 * a) * a; o.p[1] += S(u * 200) * 7.5 - f * pukul * 15; o.p[2] += S(f * pukul * 120) * 1.75; o.r[0] -= 60 * b; o.r[1] += 40 * b; o.r[2] += 20 * b;
        }
        return [o.r, o.p, o.s];
    }
    #gerakItem(it, k, d, q, jam) {
        const { h, peta, id, paket, jalan } = it, v = paket?.pemain.v ?? it.v;
        if (paket?.asli) {
            for (const g of Object.values(peta)) { const s = g.userData.skala; g.userData.jumlah = { r: [...g.userData.putar], p: [0, 0, 0], s: [s, s, s] }; }
            const skala = h.letakBarang?.skala ?? 1;
            for (const [n, a] of jalan.pose) for (const x of h.asal[n] ?? []) { const j = peta[x]?.userData.jumlah; if (j) for (let i = 0; i < 3; i++) { j.r[i] += a.r[i]; j.p[i] += a.p[i] * skala; j.s[i] *= a.s[i]; } }
            this.#terapkanPose(peta); if (it.lapisan) this.#rupaLapis(it, jalan.k);
            for (const e of jalan.efek) this.#pancar(e, { item: it });
            if (d) for (const n of jalan.suara) this.onSuara?.(n);
            return;
        }
        const awal = `animation.aksesoris.${id}.`;
        for (const g of Object.values(peta)) { const r = g.userData.putar; const s = g.userData.skala; g.userData.jumlah = { r: [...r], p: [0, 0, 0], s: [s, s, s] }; }
        const lapis = ["pukul", "kena"].includes(k) ? [k, ...(h.keadaan.diam ? ["diam"] : [])] : [h.keadaan[k] ? k : k === "lari" && h.keadaan.jalan ? "jalan" : "diam"];
        // animasi yang keadaannya sudah lewat diulang dari awal kalau masuk lagi
        const main = new Set([...h.tetap, ...lapis.flatMap((x) => h.keadaan[x] ?? [])]); for (const s of Object.keys(jam)) if (!main.has(s)) delete jam[s];
        for (const s of main) {
            if (s === "letak") continue;
            const a = h.animasi.animations[awal + s];
            const x = jam[s] = (jam[s] ?? 0) + d, p = a.animation_length;
            const w = a.loop === true ? p ? x % p : x : a.loop === false ? Math.min(x % SIKLUS, p) : Math.min(x, p ?? x);
            const ctx = { q: { ...q, anim_time: w }, v };
            if (a.loop === false && x % SIKLUS > p) continue;
            for (const [n, c] of Object.entries(a.bones)) {
                const j = peta[n]?.userData.jumlah; if (!j) continue;
                if (c.rotation !== undefined) nilai(c.rotation, w, ctx).forEach((z, i) => { j.r[i] += z; });
                if (c.position !== undefined) nilai(c.position, w, ctx).forEach((z, i) => { j.p[i] += z; });
                if (c.scale !== undefined) nilai(c.scale, w, ctx).forEach((z, i) => { j.s[i] *= z; });
            }
        }
        this.#terapkanPose(peta);
    }

    #terapkanPose(peta) {
        for (const g of Object.values(peta)) { const { r, p, s } = g.userData.jumlah, a = g.userData.awal; g.rotation.set(-r[0] * R, -r[1] * R, r[2] * R); g.position.set(a.x - p[0], a.y + p[1], a.z + p[2]); g.scale.set(...s.map((x) => x || 1e-5)); }
    }

    /** Satu gambar, d detik setelah yang sebelumnya. */
    maju(d) { this.#gambar(d); }
    #gambar(d) {
        this.#luncur(d);
        const tenang = this.kurangi.matches && this.keadaan === "diam" && !this.jadwal; this.#jadwalkan(d); this.#gerak(tenang ? 0 : d);
        const luas = this.keadaan === "udara" ? 1.22 : ["terbang", "renang", "tidur"].includes(this.keadaan) ? 1.12 : 1; this.mundur += (luas - this.mundur) * (1 - Math.exp(-d * 8));
        this.#dekati(1 - Math.exp(-d * 10));
        const { x, y, jauh } = this.sudut, j = jauh * this.mundur * Math.max(1, 0.8 / this.kamera.aspect), atas = this.pusat.y + this.naik * 0.5;
        if (this.layar.fog) { this.layar.fog.near = j + 45; this.layar.fog.far = j + 225; }
        this.kamera.position.set(this.pusat.x - Math.sin(x) * Math.cos(y) * j, atas + Math.sin(y) * j, this.pusat.z - Math.cos(x) * Math.cos(y) * j);
        this.kamera.lookAt(this.pusat.x, atas, this.pusat.z);
        this.kamera.updateMatrixWorld();
        if (this.pertama) {
            // layar sempit (HP): pandangannya dilebarkan supaya barang di tangan tetap kelihatan
            const m = this.mata, p = this.pandang; m.aspect = this.kamera.aspect; m.fov = 2 * Math.atan(Math.tan(MATA.fov / 2 * R) * Math.max(1, 1.5 / m.aspect)) / R; m.position.set(0, MATA.tinggi * BLOK + this.naik, 0); m.rotation.set(p.y * -1, -p.x, 0, "YXZ"); m.updateProjectionMatrix(); m.updateMatrixWorld();
        }
        this.#gambarPartikel(tenang ? 0 : d, this.q ?? {}); if (this.pertama) this.#gambarPertama(); else this.r.render(this.layar, this.kamera);
    }

    /** Dunianya dulu, lalu tangan di atasnya dengan kamera sendiri. */
    #gambarPertama() {
        const { r, layar, mata, badan } = this, latar = layar.background, kabut = layar.fog, bayang = this.cahaya[1].castShadow, butir = [...this.kelompok.values()].filter((x) => x.visible), sembunyi = (daftar) => { const a = daftar.filter((x) => x.visible); for (const x of a) x.visible = false; return () => { for (const x of a) x.visible = true; }; };
        if (kabut) { kabut.near = 150; kabut.far = 330; }
        let balik = sembunyi([badan, ...butir.filter((x) => x.userData.tangan)]); r.render(layar, mata); balik();
        balik = sembunyi(layar.children.filter((x) => x !== badan && !this.cahaya.includes(x) && !x.userData.tangan)); layar.background = null; layar.fog = null; this.cahaya[1].castShadow = false; r.autoClear = false; r.clearDepth();
        const y = mata.position.clone(); mata.position.set(0, MATA.tangan, 0); mata.rotation.set(0, Math.PI, 0, "YXZ"); mata.updateMatrixWorld(); r.render(layar, mata);
        r.autoClear = true; mata.position.copy(y); this.cahaya[1].castShadow = bayang; layar.background = latar; layar.fog = kabut; balik();
    }

    /** Potret barang tanpa badan untuk ikon menu, latar tembus pandang. @returns {Promise<Uint8Array>} */
    async ikon(belakang, tangan = false) {
        const genggam = tangan && [...this.benda].find((b) => b.pegang), it = genggam ? { akar: [genggam.akar] } : this.item; if (!it) throw new Error("belum ada barang");
        if (this.letak) { this.letak = [...this.letakTuju]; this.#terapkan(); }
        const simpan = [this.keadaan, this.waktu, this.coba, this.langkah, { ...this.jam }];
        const pemain = it.paket?.asli ? it.paket.pemain : null;
        this.keadaan = pemain?.saat || "diam"; this.waktu = 0; this.langkah = new Langkah(); this.jam = {};
        // barang dari resource pack sering muncul pelan-pelan dari ukuran nol, jadi ditunggu sampai diam
        if (pemain) { pemain.ulang(); for (let i = 0; i < 80; i++) this.#gerak(0.05); this.partikel.kosongkan(); }
        this.#gerak(0);
        const latar = this.layar.background, kabut = this.layar.fog, lihat = this.layar.children.filter((x) => x !== this.badan && !this.cahaya.includes(x));
        const semula = [...lihat, ...this.kulit].map((x) => [x, x.visible]); for (const [x] of semula) x.visible = false;
        this.layar.background = null; this.layar.fog = null; this.badan.updateMatrixWorld(true);
        const kotak = new T.Box3(); for (const a of it.akar) kotak.expandByObject(a);
        const c = kotak.getCenter(new T.Vector3()), kam = new T.OrthographicCamera(-1, 1, 1, -1, -500, 500), a = genggam ? 1.35 : belakang ? Math.PI + 0.6 : 0.6;
        kam.position.set(c.x - Math.sin(a) * 50, c.y + 26, c.z - Math.cos(a) * 50); kam.lookAt(c); kam.updateMatrixWorld();
        const v = new T.Vector3(); let m = 0.5;
        for (let i = 0; i < 8; i++) { v.set(...["x", "y", "z"].map((k, n) => kotak[(i >> n) & 1 ? "max" : "min"][k])).applyMatrix4(kam.matrixWorldInverse); m = Math.max(m, Math.abs(v.x), Math.abs(v.y)); }
        m *= 1.06; Object.assign(kam, { left: -m, right: m, top: m, bottom: -m }); kam.updateProjectionMatrix();
        const n = 256, rt = new T.WebGLRenderTarget(n, n, { samples: 4, colorSpace: T.SRGBColorSpace }), px = new Uint8Array(n * n * 4);
        this.r.setClearColor(0, 0); this.r.setRenderTarget(rt); this.r.clear(); this.r.render(this.layar, kam); this.r.readRenderTargetPixels(rt, 0, 0, n, n, px); this.r.setRenderTarget(null); rt.dispose();
        this.layar.background = latar; this.layar.fog = kabut; for (const [x, ya] of semula) x.visible = ya;
        [this.keadaan, this.waktu, this.coba, this.langkah, this.jam] = simpan;
        // perkecil 4×, rata-rata berbobot alpha supaya tepinya tidak menghitam
        const out = new Uint8Array(64 * 64 * 4), kali = 4;
        for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
            let R0 = 0, G = 0, B = 0, A = 0;
            for (let j = 0; j < kali; j++) for (let i = 0; i < kali; i++) { const o = ((n - 1 - (y * kali + j)) * n + x * kali + i) * 4, w = px[o + 3]; R0 += px[o] * w; G += px[o + 1] * w; B += px[o + 2] * w; A += w; }
            const o = (y * 64 + x) * 4; if (A) out.set([R0 / A, G / A, B / A, A / 16], o);
        }
        const { tulisPng } = await import("./inti/png.js?v=5c53c8ec");
        return tulisPng(64, 64, out);
    }
}
