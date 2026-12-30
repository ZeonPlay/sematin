// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-b265f73c";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","8511e88bda898ff23b1178bed1a1f4ec728c459eca010b9bdc65a2d2ab503eba"],
    ["panduan.html","92c6ceb6ece8e05b05ad67c3225bfce6c55e664bf0f0e288c06324a56a86831c"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=2c90ab85","45d811edb0a6f519ccbd2537121e51f20c9663e024d6d9ca446e92659001b585"],
    ["js/app.js?v=2c90ab85","0419287b463f67f5509ea53612cd9b3fa0d3f29a6c7af2c33289513719d69302"],
    ["js/lokal.js?v=2c90ab85","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=2c90ab85","bb6d8cedae237f12ac78f3bf992f3deb9253ad0f1b16aadd01175b62028ab9bf"],
    ["js/pekerja.js?v=2c90ab85","807e079ecd7a27d16c2a74cdac1af6641d86e5fbcc82d2a584ea13b4151d0a17"],
    ["js/simpanan.js?v=2c90ab85","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=2c90ab85","d1476da12732a03e552d8c339bec45819f3070e22721c12c13f31a1c65c2846c"],
    ["js/inti/cocok.js?v=2c90ab85","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=2c90ab85","a8ff2cfa991900d67d102679c9dad7d581aa1c104b3b98df915ea5e2499e5d0e"],
    ["js/inti/json.js?v=2c90ab85","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/model.js?v=2c90ab85","59dcc46f82fe88e7abe915eca5adc5e85fa8e1c2c58dd823b4e6f2701426283f"],
    ["js/inti/molang.js?v=2c90ab85","67f3bf0c60c89c3896d44c1668b680f81be4a4fda243ff43214a1f447ce733c3"],
    ["js/inti/png.js?v=2c90ab85","3879dbdb740a312f7de8a51a8db50a75288c452a34a2c4217e451ce18e735b63"],
    ["js/inti/tetapan.js?v=2c90ab85","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/zip.js?v=2c90ab85","a01de60092218de7c7e5f5b4fcf6102b62dc54db5d73e6b4c1aa8f665b5f8c5a"],
    ["css/gaya.css?v=2c90ab85","4585bef6278ee98d298d85394049ba692d5acafdff0862c1da5e8709c825efd6"],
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
