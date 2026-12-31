// Dibuat oleh uji/versi.mjs dari uji/sw.templat.js, jangan disunting langsung.
// Menyimpan seluruh web di browser, supaya bisa dibuka tanpa internet setelah kunjungan pertama.
const NAMA = "sematin-c291265c";
/** alamat dan sidik SHA-256 isinya */
const BERKAS = [
    ["index.html","fe3b79bfa52a71ebd22a1f242f96b421565ef98f2c2f926b57334099c98ddbd7"],
    ["panduan.html","9635e5151340d204007f97bb48f8fde8160b22266eff37814ef62d776f50b227"],
    ["favicon.svg","cdee5a24092fd7f8e386d00325fd6d28f3b0cc887018a08353349d46eeb05959"],
    ["ikon.svg?v=46ea4a81","b9c2102545ac6ad1ccef736dacb94ed43c1733294aab1c36cd11100e463cab54"],
    ["js/app.js?v=46ea4a81","0bc28df59138bc22c7fdf60ad5f9be8200fec3afb8136eb13da35649294e3e1d"],
    ["js/lokal.js?v=46ea4a81","1f3c2b53110bb74050f50faac59b1407f9db7ecd2a4db2b3a3837c7b809ef5e3"],
    ["js/panggung.js?v=46ea4a81","1d93e32a8f6b11fc3a5337e17109cd0fbc4a89ff8e4b6bd8b04a6ee3a7afa74a"],
    ["js/pekerja.js?v=46ea4a81","6e1fce9118c89e5497472395a70349c148843cd7c74e697121243410cfb71e8c"],
    ["js/pesanan.js?v=46ea4a81","60cb43e3aa5644cb9e1bdde0080b30fcb6f0f4e07b18bc229cfd9d16f8ff3983"],
    ["js/simpanan.js?v=46ea4a81","4012acb97867461c17c2fc596393b6444ae028282b7325e884e86c19e225ab70"],
    ["js/inti/addon.js?v=46ea4a81","913188fe580bb3f1a0520a7746410614a774d10f59053b3e13b8fee90adaf33c"],
    ["js/inti/asli.js?v=46ea4a81","3e7ff4d3f217797f337756e4e1ec13a4ac50e0e1afd3f153596893cb29ada1cd"],
    ["js/inti/bawaan.js?v=46ea4a81","1c12e918311b38e11b5d9a7a553f50ace5e3d0fce0fcd92e6907682d598e14c9"],
    ["js/inti/blok.js?v=46ea4a81","7d258250e24b0e798f2c1374e612a5c74b1c35ad0524a24f1c8da77620cff330"],
    ["js/inti/cocok.js?v=46ea4a81","1fb56222e01f3bc430a349ffbc8fa5e42646d80fc19a04ad2ad58ae87435a0bd"],
    ["js/inti/gerak.js?v=46ea4a81","f42540a9feffb48945e906f8307f0d0713601bbc1cd49d6e30e9e9dc38472cd4"],
    ["js/inti/json.js?v=46ea4a81","05bc6da42dd1232eedeb2f9782bd0482731a54662934da8339a58331ef466f1a"],
    ["js/inti/kemampuan.js?v=46ea4a81","df6a447cd341a794a7393413649ba100b8bd9a3ad88bf5bd9b8faefc272647b2"],
    ["js/inti/model.js?v=46ea4a81","e178f6f9e6245f009bd4d83804c85f49133a71b4c9f2b0427d28d1a7061205a6"],
    ["js/inti/molang.js?v=46ea4a81","a2e2bae1a574a6af87ae281c25037f20187efbd830e481d41e29d3812e05724e"],
    ["js/inti/pameran.js?v=46ea4a81","d4cb1e662b861d8a5842517faa3efb59164b6fe107b7ad019b5a99d48740fa3d"],
    ["js/inti/partikel.js?v=46ea4a81","1d396e6a0e790ede08b3f3010cf976a79ae3c612aa00414232932e9ba41b9496"],
    ["js/inti/png.js?v=46ea4a81","40ed13ea32b4fdb0e2185a18a6bd4576d88b1290c6977747b5ac0d091cda5e0a"],
    ["js/inti/suara.js?v=46ea4a81","700972b64ea6713577da14ca2ae7ee0fc794b1b53f5f8cb16a84059a38bda477"],
    ["js/inti/tetapan.js?v=46ea4a81","9990ed2782c6eefd8fbc724b9f0d5ea1d75b8f894eb0b4fad6718c535911db23"],
    ["js/inti/zip.js?v=46ea4a81","c503fb561e3543be471bd6ab3458c429d7346638946e5e4e0c0bfa50345a9f4b"],
    ["css/gaya.css?v=46ea4a81","5b28edb75474f7dcfba26c1cf78daf653ebbc4af52a2ca13051224be0421667e"],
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
