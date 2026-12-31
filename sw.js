// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-d8d7f0f2";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","b831e033001b3941bb5e76756ffab7818e7b4aeca03064ed1c386bd9fd7411bf"],
    ["panduan.html","f46e5a5a27aea88f41831fdcfbd5ab7c677164205d94df78ca0618032333e30a"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=ce34258d","6b56229fa6fcc0f1f86bb2e4426e831455cc849ef3224008e2746d0612bbbf58"],
    ["js/app.js?v=ce34258d","1de67212fcedb34e26b1db12e2cd179d5333281e3024e734734e12cf9130805b"],
    ["js/lokal.js?v=ce34258d","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=ce34258d","b923807be636ac48a4e23bde43683dab26662170044b342ddb63f803e1da115b"],
    ["js/pekerja.js?v=ce34258d","37a7eac90b52afa604a603472b712a9812b74aa6ed7819823ca8ebb4ac2fd2ca"],
    ["js/simpanan.js?v=ce34258d","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=ce34258d","e0e38ab7da3a07365c2f96023effacca03e36ca1c62c79fab232acdcb8395b98"],
    ["js/inti/cocok.js?v=ce34258d","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=ce34258d","a8ff2cfa991900d67d102679c9dad7d581aa1c104b3b98df915ea5e2499e5d0e"],
    ["js/inti/json.js?v=ce34258d","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/model.js?v=ce34258d","5932faa63685bd4e39f35613882680bf5e0ae82c2676ac6ed62bca70646cf7b0"],
    ["js/inti/molang.js?v=ce34258d","67f3bf0c60c89c3896d44c1668b680f81be4a4fda243ff43214a1f447ce733c3"],
    ["js/inti/png.js?v=ce34258d","c49e14a41c9a6cdf4e1349b22d5e535a9673fd9dbb34acce7a4fff632595d185"],
    ["js/inti/tetapan.js?v=ce34258d","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/zip.js?v=ce34258d","775e0c71ae45d432ca9bbb62af743545d48b81e22c572eff853cafb1acc97e2a"],
    ["css/gaya.css?v=ce34258d","492796832a9e3a9e8158b790467ad92eaabe55f9ef5130c9ab4908a9b814d087"],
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
