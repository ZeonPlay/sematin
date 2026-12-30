// Fakta badan player Bedrock dan pilihan yang ditawarkan ke pemakai.
export const NS = "aksesoris";

/** Titik putar badan player. Semua angka dalam satuan geometry Bedrock. */
export const BADAN = {
    root: { pivot: [0, 0, 0] }, waist: { parent: "root", pivot: [0, 12, 0] }, body: { parent: "waist", pivot: [0, 24, 0] },
    head: { parent: "body", pivot: [0, 24, 0] },
    leftArm: { parent: "body", pivot: [5, 22, 0] }, rightArm: { parent: "body", pivot: [-5, 22, 0] },
    leftLeg: { parent: "root", pivot: [1.9, 12, 0] }, rightLeg: { parent: "root", pivot: [-1.9, 12, 0] },
};
/** Kotak badan: nama, tulang, origin, size, uv skin. */
export const KOTAK = [
    ["head", [-4, 24, -4], [8, 8, 8], [0, 0]], ["body", [-4, 12, -2], [8, 12, 4], [16, 16]],
    ["leftArm", [4, 12, -2], [4, 12, 4], [32, 48]], ["rightArm", [-8, 12, -2], [4, 12, 4], [40, 16]],
    ["leftLeg", [-0.1, 0, -2], [4, 12, 4], [16, 48]], ["rightLeg", [-3.9, 0, -2], [4, 12, 4], [0, 16]],
];
export const JANGKAR = ["head", "body", "leftArm", "rightArm", "leftLeg", "rightLeg"];
export const NAMA_TULANG = { head: "Kepala", body: "Badan", leftArm: "Tangan kiri", rightArm: "Tangan kanan", leftLeg: "Kaki kiri", rightLeg: "Kaki kanan" };

/** Tempat pakai = slot addon. sasaran: titik yang ditempel, sisi: bagian model yang menyentuhnya (-1 bawah/depan, 0 tengah, 1 atas/belakang). */
export const TEMPAT = [
    { id: "kepala", nama: "Kepala", ket: "Topi, tanduk, telinga", tulang: "head", sasaran: [0, 31, 0], sisi: [0, -1, 0] },
    { id: "wajah", nama: "Wajah", ket: "Kacamata, masker", tulang: "head", sasaran: [0, 28, -4.3], sisi: [0, 0, 1] },
    { id: "atas", nama: "Di atas kepala", ket: "Halo, mahkota melayang", tulang: "head", sasaran: [0, 35, 0], sisi: [0, -1, 0] },
    { id: "leher", nama: "Leher", ket: "Syal, kalung", tulang: "body", sasaran: [0, 24.5, 0], sisi: [0, 1, 0] },
    { id: "bahu", nama: "Bahu", ket: "Hewan kecil, pelindung", tulang: "body", sasaran: [6, 24.1, 0], sisi: [0, -1, 0] },
    { id: "punggung", nama: "Punggung", ket: "Tas, pedang, gulungan", tulang: "body", sasaran: [0, 18, 2.4], sisi: [0, 0, -1] },
    { id: "sayap", nama: "Sayap", ket: "Sayap di punggung", tulang: "body", sasaran: [0, 20, 2.4], sisi: [0, 0, -1] },
    { id: "pita", nama: "Pita punggung", ket: "Pita besar", tulang: "body", sasaran: [0, 20, 2.4], sisi: [0, 0, -1] },
    { id: "pinggang", nama: "Pinggang", ket: "Sabuk, kantong", tulang: "body", sasaran: [0, 13, 0], sisi: [0, 0, 0] },
    { id: "ekor", nama: "Ekor", ket: "Ekor hewan", tulang: "body", sasaran: [0, 13, 2.2], sisi: [0, 0, -1] },
    { id: "kaki", nama: "Kaki", ket: "Sepatu, gelang kaki", tulang: "leftLeg", sasaran: [1.9, 0, 0], sisi: [0, -1, 0] },
    { id: "melayang", nama: "Melayang di samping", ket: "Peliharaan, bola roh", tulang: "body", sasaran: [11, 24, 2], sisi: [0, 0, 0] },
    { id: "lingkaran", nama: "Mengitari badan", ket: "Cincin, aura", tulang: "body", sasaran: [0, 16, 0], sisi: [0, 0, 0] },
];

/** Kapan animasi diputar. lapis: tetap, gerak (satu yang aktif, urutan = prioritas), reaksi (sekali main). */
export const KAPAN = [
    { id: "selalu", nama: "Selalu", lapis: "tetap" },
    { id: "tidur", nama: "Saat tidur", lapis: "gerak", syarat: "query.is_sleeping" },
    { id: "terbang", nama: "Saat terbang elytra", lapis: "gerak", syarat: "query.is_gliding" },
    { id: "renang", nama: "Saat berenang", lapis: "gerak", syarat: "query.is_swimming" },
    { id: "naik", nama: "Saat naik kendaraan", lapis: "gerak", syarat: "query.is_riding" },
    { id: "udara", nama: "Saat lompat atau jatuh", lapis: "gerak", syarat: "!query.is_on_ground && !query.is_in_water && !query.is_riding" },
    { id: "jongkok", nama: "Saat jongkok", lapis: "gerak", syarat: "query.is_sneaking" },
    { id: "lari", nama: "Saat lari", lapis: "gerak", syarat: "query.is_sprinting && query.modified_move_speed > 0.05" },
    { id: "jalan", nama: "Saat jalan", lapis: "gerak", syarat: "query.modified_move_speed > 0.05" },
    { id: "diam", nama: "Saat diam", lapis: "gerak", syarat: "" },
    { id: "pukul", nama: "Saat memukul", lapis: "reaksi", syarat: "variable.attack_time > 0.0" },
    { id: "kena", nama: "Saat kena pukul", lapis: "reaksi", syarat: `query.property('${NS}:kena_pukul')` },
    { id: "tidak", nama: "Jangan dipakai", lapis: "" },
];

/** Gerakan siap pakai untuk yang tidak membuat animasi. */
export const BAWAAN = [
    { id: "", nama: "Tidak ada" },
    { id: "napas", nama: "Naik turun pelan", position: [0, "math.sin(query.life_time * 120.0) * 0.35", 0] },
    { id: "melayang", nama: "Melayang", position: [0, "math.sin(query.life_time * 90.0) * 1.0", 0], rotation: ["math.sin(query.life_time * 70.0) * 3.0", 0, "math.cos(query.life_time * 60.0) * 3.0"] },
    { id: "putar", nama: "Berputar", rotation: [0, "math.mod(query.life_time * 60.0, 360.0)", 0] },
    { id: "goyang", nama: "Bergoyang saat jalan", rotation: ["math.min(query.modified_move_speed, 1.0) * 5.0", 0, "math.sin(query.modified_distance_moved * 38.17) * math.min(query.modified_move_speed, 1.0) * 7.0"] },
];

export const BAHAN = [
    { id: "biasa", nama: "Biasa", ket: "Untuk hampir semua model" },
    { id: "nyala", nama: "Menyala", ket: "Tetap terang saat gelap" },
    { id: "bening", nama: "Tembus pandang", ket: "Kaca, hantu, asap" },
];
