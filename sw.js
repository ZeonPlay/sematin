// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-a3731e24";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","ecf8ad9d97e5c30f7abc82da14fa5c1df4909f5fac289a82b4bfd1b9a397b620"],
    ["panduan.html","0d87999309ae09602e3901593b5df4415acdece1a8b6abcc20093c102b344ec8"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=013e3011","5c2946494b9ce11995b9a43e0b6df1e544e171624dc6f2fdf59d5464008a25a1"],
    ["js/app.js?v=013e3011","775c6c157738717a1cb4021f5f3ae1641468222e56cf958a26b193382ddc3df4"],
    ["js/lokal.js?v=013e3011","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=013e3011","568d0b64ce252f26d0113229114f93d47152a2f757c2d8b25930e01b14da0e94"],
    ["js/pekerja.js?v=013e3011","d2f84a439e525d27709696b51354a5e23550cf556c74d8344eda65a3f9dbb5c7"],
    ["js/pesanan.js?v=013e3011","53ec610556200c0f6fed1599492ed2570ada4ab9652f5d0085cea0c2e0cc8703"],
    ["js/simpanan.js?v=013e3011","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=013e3011","b8c5540cc7c616194376fb66903d03d7e7094cd389ee65e6b7c160617cd05a9c"],
    ["js/inti/asli.js?v=013e3011","95732337d68a73635a38bc597697a57afd12376c90d36f4f4698562a8054917f"],
    ["js/inti/cocok.js?v=013e3011","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=013e3011","a8ff2cfa991900d67d102679c9dad7d581aa1c104b3b98df915ea5e2499e5d0e"],
    ["js/inti/json.js?v=013e3011","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/model.js?v=013e3011","ecf0aa3f214c9878603372fa502ff58caaa0abbf0ac9d250bac984c66eecfb37"],
    ["js/inti/molang.js?v=013e3011","bea9d9e12d5000c4cac7d381b155a1fc2fadf8cf3386fe71373135e1ce3cceca"],
    ["js/inti/pameran.js?v=013e3011","27b37765f8aebc07fad6035b09b3cffcd51731bf119e2c156ffa2c547baf8342"],
    ["js/inti/partikel.js?v=013e3011","43e45fefd36687814a284d3ad2e083f8102be01703cbfc7b1cf8ed219f0579dd"],
    ["js/inti/png.js?v=013e3011","88b845065de58d6c410a7e3423bdedba22de1ad8cbb6174f6206cfa8c141c72b"],
    ["js/inti/tetapan.js?v=013e3011","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/zip.js?v=013e3011","f91a2ea996906fe6ff635deea048ffbccd48f363297fab062e6193ef076b68bf"],
    ["css/gaya.css?v=013e3011","2109e56faddbb4c5435676e2c4c8927921fe3206ba5d2f54c0e76708fdb5f451"],
    ["pustaka/three.min.js","f7e359580220c6bdd0dc97cb5b17819d04f2f131985837f6f58876fcae39182a"],
    ["huruf/bricolage.woff2","2db9faa7a86f419bf547991412a4eaff24e12739bf63420735c3c0b5d5cd62eb"],
    ["huruf/figtree.woff2","85d7f36bea5381fb9d47b8bf214dcac04a358c7f8676cb186cf0ecbc4ca3968f"],
    ["berkas/contoh.animation.json","d08236d7dd449dd3485a351d0ca7ab475a4e394df9b44117fcb51203f5720d70"],
    ["berkas/contoh.geo.json","b74b3d9a03f1f6b29e605ab7df6b5bdccccd8c1c0b0a3f700e6376111a691126"],
    ["berkas/contoh.png","a219751d44d21b0cf151cc003dcebe3fac8e4d113025a890b8e62b807b671fc7"],
    ["berkas/template-sematin.bbmodel","383f3e3dd033f1d9c65a8a321624971aaae48133f7b6f23226df1c73b4bf7ff6"],
];
const heks = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

self.addEventListener("install", (e) => e.waitUntil((async () => {
    const siap = await Promise.all(BERKAS.map(async ([alamat, sidik]) => {
        const r = await fetch(alamat, { cache: "reload" });
        if (!r.ok) throw new Error(`${alamat}: ${r.status}`);
        // saat web baru saja diperbarui, server bisa masih memberi file lama. Lebih baik gagal lalu dicoba lagi daripada tersimpan campur.
        if (heks(await crypto.subtle.digest("SHA-256", await r.clone().arrayBuffer())) !== sidik) throw new Error(`${alamat} belum versi terbaru`);
        return [alamat, r];
    }));
    const c = await caches.open(NAMA);
    await Promise.all(siap.map(([a, r]) => c.put(a, r)));
    await self.skipWaiting();
})()));

const milikku = async () => (await caches.keys()).filter((n) => n.startsWith("sematin-"));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
    // satu versi sebelumnya disimpan, untuk halaman yang masih terbuka
    for (const n of (await milikku()).filter((n) => n !== NAMA).slice(0, -1)) await caches.delete(n);
    await self.clients.claim();
})()));

async function simpanan(alamat, opsi) {
    for (const n of [NAMA, ...(await milikku()).filter((n) => n !== NAMA).reverse()]) { const r = await (await caches.open(n)).match(alamat, opsi); if (r) return r; }
    return undefined;
}
/** Halaman: yang terbaru dari internet, atau simpanan kalau tidak ada internet, lambat, atau servernya bermasalah. */
async function halaman(url) {
    const jaringan = fetch(url.href, { cache: "no-cache" }).then((r) => { if (r.status >= 500) throw new Error(`${r.status}`); return r.redirected ? Response.redirect(r.url) : r; });
    jaringan.catch(() => {});
    try { return await Promise.race([jaringan, new Promise((_, tidak) => setTimeout(() => tidak(new Error("lambat")), 4000))]); } catch {
        const alamat = new URL(url.pathname.endsWith("/") ? "index.html" : url.pathname, url.href);
        return (await simpanan(alamat.href)) ?? jaringan;
    }
}
self.addEventListener("fetch", (e) => {
    const url = new URL(e.request.url);
    if (e.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
    if (e.request.mode === "navigate") { e.respondWith(halaman(url)); return; }
    e.respondWith((async () => (await simpanan(url.href)) ?? fetch(e.request).catch(async (g) => { const r = await simpanan(url.href, { ignoreSearch: true }); if (r) return r; throw g; }))());
});
