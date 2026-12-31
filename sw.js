// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-d54a1895";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","d5f03ea065952f92251cbbacf9d8a18781c5ab8e9b8a23e3e6daed27e365b43c"],
    ["panduan.html","f19a1aa25f49c0e1da2b1c1e9ad19f6c4acf6ac9869aa90413ed8102661c3e0b"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=98f8c1f4","6b56229fa6fcc0f1f86bb2e4426e831455cc849ef3224008e2746d0612bbbf58"],
    ["js/app.js?v=98f8c1f4","1493fdcaf969ed332eaecf9ba79c20237cf372b215a798c34564b00ecd7eacde"],
    ["js/lokal.js?v=98f8c1f4","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=98f8c1f4","baa17ee902d7628be924591cff72abc908f71eca5dd1eb2bacae6cda58ad279f"],
    ["js/pekerja.js?v=98f8c1f4","dffb61faac9285ebd85df0499134c623a2d0e014c12d97582331356c7f9eeed1"],
    ["js/simpanan.js?v=98f8c1f4","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=98f8c1f4","463e88fe02bfe2df31f50011cab2c4091db0480ed7c9077dabefc20eff68ec8f"],
    ["js/inti/asli.js?v=98f8c1f4","7d07416be60c759a0a349cc718cc6fff2352ce8e2c8bd36c966838e93e347a45"],
    ["js/inti/cocok.js?v=98f8c1f4","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=98f8c1f4","a8ff2cfa991900d67d102679c9dad7d581aa1c104b3b98df915ea5e2499e5d0e"],
    ["js/inti/json.js?v=98f8c1f4","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/model.js?v=98f8c1f4","274782256bfc1575b3c4e1b5e3f7a6a4bc4ea875a9131e04ab68953476df79e1"],
    ["js/inti/molang.js?v=98f8c1f4","bea9d9e12d5000c4cac7d381b155a1fc2fadf8cf3386fe71373135e1ce3cceca"],
    ["js/inti/partikel.js?v=98f8c1f4","4d86296e6aed461a3198dc18b34181ffd3343fbc7b6ea2aeb9a8f40c7f8ab59b"],
    ["js/inti/png.js?v=98f8c1f4","426c7ca55b05c41379f06fde3ddb9021a82e552d3b9f69f751ce63ebfd5733f3"],
    ["js/inti/tetapan.js?v=98f8c1f4","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/zip.js?v=98f8c1f4","8a827ef1fa5da1ebd5e356f1925786a62823ae631d93a1024c84ffdc1a56b275"],
    ["css/gaya.css?v=98f8c1f4","492796832a9e3a9e8158b790467ad92eaabe55f9ef5130c9ab4908a9b814d087"],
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
