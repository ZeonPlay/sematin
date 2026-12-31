// Bentuk standar yang sering dipakai resource pack tanpa menyertakan filenya: armor biasa dan badan player.
import { muatGeo } from "./model.js?v=8c25c7fa";

const kubus = (o, s, uv, inflate, mirror) => ({ origin: o, size: s, uv, inflate, ...(mirror ? { mirror: true } : {}) }), tulang = (name, pivot, parent, ...cubes) => ({ name, pivot, parent, cubes });
const KEPALA = [[-4, 24, -4], [8, 8, 8]], BADAN = [[-4, 12, -2], [8, 12, 4]], KIRI = [[4, 12, -2], [4, 12, 4]], KANAN = [[-8, 12, -2], [4, 12, 4]], KAKI_KIRI = [[-0.1, 0, -2], [4, 12, 4]], KAKI_KANAN = [[-3.9, 0, -2], [4, 12, 4]];
const kepala = (...c) => tulang("head", [0, 24, 0], "body", ...c), badan = (...c) => tulang("body", [0, 24, 0], undefined, ...c), kiri = (...c) => tulang("leftArm", [5, 22, 0], "body", ...c), kanan = (...c) => tulang("rightArm", [-5, 22, 0], "body", ...c);
const kakiKiri = (...c) => tulang("leftLeg", [1.9, 12, 0], undefined, ...c), kakiKanan = (...c) => tulang("rightLeg", [-1.9, 12, 0], undefined, ...c);
const ARMOR = {
    helmet: () => [badan(), kepala(kubus(...KEPALA, [0, 0], 1), kubus(...KEPALA, [32, 0], 1.5))],
    chestplate: () => [badan(kubus(...BADAN, [16, 16], 1.01)), kiri(kubus(...KIRI, [40, 16], 1, true)), kanan(kubus(...KANAN, [40, 16], 1))],
    leggings: () => [badan(kubus(...BADAN, [16, 16], 0.51)), kakiKiri(kubus(...KAKI_KIRI, [0, 16], 0.5, true)), kakiKanan(kubus(...KAKI_KANAN, [0, 16], 0.5))],
    boots: () => [kakiKiri(kubus(...KAKI_KIRI, [0, 16], 1, true)), kakiKanan(kubus(...KAKI_KANAN, [0, 16], 1))],
};
const ORANG = (ramping) => { const l = ramping ? 3 : 4, a = [[4, 12, -2], [l, 12, 4]], b = [[-4 - l, 12, -2], [l, 12, 4]]; return [
    badan(kubus(...BADAN, [16, 16], 0), kubus(...BADAN, [16, 32], 0.25)), kepala(kubus(...KEPALA, [0, 0], 0), kubus(...KEPALA, [32, 0], 0.5)), kiri(kubus(...a, [32, 48], 0), kubus(...a, [48, 48], 0.25)), kanan(kubus(...b, [40, 16], 0), kubus(...b, [40, 32], 0.25)),
    kakiKiri(kubus(...KAKI_KIRI, [16, 48], 0), kubus(...KAKI_KIRI, [0, 48], 0.25)), kakiKanan(kubus(...KAKI_KANAN, [0, 16], 0), kubus(...KAKI_KANAN, [0, 32], 0.25))]; };

/** @param {string} id nama geometry @returns {any|null} geometry siap pakai, atau null kalau bukan bentuk standar */
export function geoBawaan(id) {
    const n = String(id).toLowerCase(), a = /^geometry\.(?:humanoid|player)\.armor\.(helmet|chestplate|leggings|boots)$/.exec(n)?.[1], orang = /^geometry\.humanoid(\.custom(slim)?)?$/.exec(n); if (!a && !orang) return null;
    const g = muatGeo({ "minecraft:geometry": [{ description: { identifier: id, texture_width: 64, texture_height: a ? 32 : 64 }, bones: a ? ARMOR[a]() : ORANG(Boolean(orang[2])) }] })[0];
    g.utuh = true; g.bawaan = true; return g;
}
