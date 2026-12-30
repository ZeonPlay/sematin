// Menyimpan addon terakhir di browser ini, supaya bisa dilanjutkan kapan saja.
const buka = () => new Promise((ya, tidak) => { const r = indexedDB.open("sematin", 1); r.onupgradeneeded = () => r.result.createObjectStore("isi"); r.onsuccess = () => ya(r.result); r.onerror = () => tidak(r.error); });
const jalan = async (mode, f) => { try { const db = await buka(); return await new Promise((ya, tidak) => { const t = db.transaction("isi", mode), r = f(t.objectStore("isi")); t.oncomplete = () => { db.close(); ya(r.result); }; t.onerror = t.onabort = () => { db.close(); tidak(t.error); }; }); } catch { return undefined; } };
const MAKS = 400 * 1024 * 1024;
// Isinya disimpan sebagai byte, bukan Blob: di Firefox, Blob dari simpanan ikut hilang begitu simpanannya ditimpa.
/** Skin pratinjau, supaya tidak perlu dipilih lagi tiap kunjungan. */
export const simpanSkin = (v) => jalan("readwrite", (s) => v ? s.put(v, "skin") : s.delete("skin"));
export const ambilSkin = () => jalan("readonly", (s) => s.get("skin"));
export const simpan = async ({ nama, blob }) => { if (blob.size > MAKS) return undefined; const isi = await blob.arrayBuffer(); return jalan("readwrite", (s) => s.put({ nama, isi }, "terakhir")); };
export const ambil = async () => { const v = await jalan("readonly", (s) => s.get("terakhir")); return v?.isi ? { nama: v.nama, blob: new Blob([v.isi]) } : undefined; };
