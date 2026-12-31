export const png = async (w = 64, h = 64) => { const { tulisPng } = await import("../js/inti/png.js?v=98f8c1f4"); const px = new Uint8Array(w * h * 4); for (let i = 0; i < px.length; i += 4) px.set([(i * 7) & 255, 90, 60, 255], i); return tulisPng(w, h, px); };
export const topi = (extra = {}) => ({ format_version: "1.12.0", "minecraft:geometry": [{ description: { identifier: "geometry.topi", texture_width: 64, texture_height: 64 }, bones: [
    { name: "topi", pivot: [0, 0, 0], cubes: [{ origin: [-5, 0, -5], size: [10, 1, 10], uv: [0, 0] }, { origin: [-3, 1, -3], size: [6, 4, 6], uv: [0, 12], mirror: true }] },
    { name: "Bulu Ayam", parent: "topi", pivot: [3, 4, 0], cubes: [{ origin: [3, 4, 0], size: [0.5, 5, 2], uv: [30, 12] }] }], ...extra }] });
