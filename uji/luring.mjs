// Membuat sematin-offline.html: seluruh web dalam satu file, bisa dibuka dengan klik dua kali tanpa internet.
// Butuh esbuild: npm install --no-save esbuild, atau isi ESBUILD dengan letak lib/main.js miliknya. Dipanggil oleh uji/versi.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const akar = new URL("../", import.meta.url), byte = (f) => readFileSync(new URL(f, akar)), baca = (f) => byte(f).toString("utf8"), b64 = (f) => byte(f).toString("base64");
const ganti = (s, a, b) => { if (!s.includes(a)) throw new Error(`Tidak ketemu: ${a}`); return s.replaceAll(a, () => b); };

export async function buatLuring(versi) {
    const { build } = await import(process.env.ESBUILD ?? "esbuild");
    const satukan = async (f) => (await build({
        stdin: { contents: f.map((x) => `import "./${x}";`).join("\n"), resolveDir: fileURLToPath(akar) }, bundle: true, write: false, format: "iife", minify: true, target: "es2022", charset: "utf8", legalComments: "inline", define: { "import.meta.url": '""' },
        plugins: [{ name: "tanpa-versi", setup(b) { b.onResolve({ filter: /\?v=/ }, (a) => b.resolve(a.path.replace(/\?.*$/, ""), { kind: a.kind, resolveDir: a.resolveDir, importer: a.importer })); } }],
    })).outputFiles[0].text;
    const aman = (s) => s.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
    const berkas = Object.fromEntries(["contoh.geo.json", "contoh.png", "contoh.animation.json", "template-sematin.bbmodel"].map((n) => [n, b64(`berkas/${n}`)]));
    const satu = JSON.stringify({ pekerja: await satukan(["js/pekerja.js"]), berkas });
    const css = baca("css/gaya.css").replace(/url\(\.\.\/(huruf\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
    const lisensi = ["pustaka/LISENSI-three.txt", "pustaka/LISENSI-lucide.txt", "huruf/LISENSI-figtree.txt", "huruf/LISENSI-bricolage.txt"].map((f) => `${f}\n\n${baca(f)}`).join("\n\n").replace(/--+/g, "-");
    const lambang = `data:image/svg+xml;base64,${b64("favicon.svg")}`, template = `data:application/octet-stream;base64,${berkas["template-sematin.bbmodel"]}`;
    const panduan = ganti(/<main class="panduan">[\s\S]*<\/main>/.exec(baca("panduan.html"))[0], 'href="berkas/template-sematin.bbmodel" download', `href="${template}" download="template-sematin.bbmodel"`)
        .replace('<main class="panduan">', '<main class="panduan" id="panduan" hidden>').replace(/ikon\.svg(?:\?v=[0-9a-f]{8})?#/g, "#ik-").replace(/href="index\.html(#[^"]*)?"/g, (_, x) => `href="${x ?? "#"}"`);
    let h = baca("index.html").replace(/\?v=[0-9a-f]{8}/g, "");
    h = h.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, () => `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; style-src 'unsafe-inline'; img-src blob: data:; font-src data:; connect-src blob: data:; base-uri 'none'; form-action 'none'">\n<meta name="sematin-versi" content="${versi}">`);
    h = h.replace(/<link rel="preload"[^>]*>\n/, "").replace(/ *<script src="js\/lokal\.js"><\/script>\n/, "").replace(/ *<p class="kaki" id="luring"[\s\S]*?<\/p>\n/, '    <p class="kaki">Ini versi satu file, semuanya jalan tanpa internet</p>\n');
    h = h.replace(/<link rel="alternate"[^>]*>\n/, "").replace(/ *<p class="kaki" id="untuk-ai"[\s\S]*?<\/p>\n/, "");      // petunjuk untuk AI hanya di web
    h = ganti(h, '<link rel="stylesheet" href="css/gaya.css">', `<style>${css}</style>`);
    h = ganti(h, "favicon.svg", lambang); h = ganti(h, 'href="./"', 'href="#"'); h = ganti(h, "panduan.html", "#panduan"); h = ganti(h, "ikon.svg#", "#ik-");
    const ikon = baca("ikon.svg").replace("<svg ", '<svg hidden style="display:none" ').replace(/<symbol id="/g, '<symbol id="ik-');
    const pindah = `(() => { const p = document.getElementById("panduan"), u = document.querySelector("main:not(.panduan)"); const f = () => { const t = p.querySelector("[id='" + CSS.escape(location.hash.slice(1)) + "']"); p.hidden = !(t || location.hash === "#panduan"); u.hidden = !p.hidden; t ? t.scrollIntoView() : scrollTo(0, 0); }; addEventListener("hashchange", f); if (location.hash) f(); })();`;
    h = ganti(h, "</main>", `</main>\n${panduan}\n${ikon}`);
    h = ganti(h, '<script type="module" src="js/app.js"></script>', `<script>${pindah}\nglobalThis.SEMATIN_SATU = ${aman(satu)};</script>\n<script>${aman(await satukan(["js/app.js", "js/panduan.js"]))}</script>`);
    h = h.replace("<head>", () => `<head>\n<!--\nSematin versi satu file, dibuat dari https://github.com/ZeonPlay/sematin\n\n${lisensi}\n-->`);
    const luar = /(?:src|href)="(?!data:|#)[^"]*"/.exec(h.replace(/<script>[\s\S]*?<\/script>/g, "")); if (luar) throw new Error(`Masih memuat file luar: ${luar[0]}`);
    writeFileSync(new URL("sematin-offline.html", akar), h);
    return h.length;
}
