// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-44d14fdb";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","0f160ee7fd3890c0ee1d06fd56280876b822ba5e5f78b650a95077f058a88515"],
    ["panduan.html","d96d18ee6e563ab152d35f49660e30d9c9e77725b8b5ffc3753561521a4f837a"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=cd3c657a","6b56229fa6fcc0f1f86bb2e4426e831455cc849ef3224008e2746d0612bbbf58"],
    ["js/app.js?v=cd3c657a","4fa2fd6930b79ebf4fae29ad0113d74266769850ba276b20c096280d3eb239a5"],
    ["js/lokal.js?v=cd3c657a","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=cd3c657a","64565c1626df261dbe03fd66de3cc4042bbf4129fb42715e1524b9447bcccdae"],
    ["js/pekerja.js?v=cd3c657a","491696dba9d5e1d325d0587b4124c02a9be218ff5a1ac6276698b7406f11f0d8"],
    ["js/simpanan.js?v=cd3c657a","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=cd3c657a","5cde38297344afdb4c540cec2caf6c79064e31635b74757edc69fed2cbe79428"],
    ["js/inti/cocok.js?v=cd3c657a","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=cd3c657a","a8ff2cfa991900d67d102679c9dad7d581aa1c104b3b98df915ea5e2499e5d0e"],
    ["js/inti/json.js?v=cd3c657a","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/model.js?v=cd3c657a","55bacd7511090107b3e02828873a00c6dc20a8466b67071e7c99bdcf711a6a5c"],
    ["js/inti/molang.js?v=cd3c657a","67f3bf0c60c89c3896d44c1668b680f81be4a4fda243ff43214a1f447ce733c3"],
    ["js/inti/png.js?v=cd3c657a","ed59878016350255c3583dcf6dd672b872f845796d48ca5a5ab1a495efff4527"],
    ["js/inti/tetapan.js?v=cd3c657a","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/zip.js?v=cd3c657a","88a1e17b7856149492d9d247cc7b41982d5cf9c961d3f79b59bd51ded2d47ec0"],
    ["css/gaya.css?v=cd3c657a","492796832a9e3a9e8158b790467ad92eaabe55f9ef5130c9ab4908a9b814d087"],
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
