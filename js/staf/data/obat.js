/* Data contoh apotek: obat, pemasok, dan nota hari ini. Semua nama perusahaan di sini karangan */

/* [nomor, nama, kategori, golongan, satuan, harga jual, harga beli, stok, stok minimum, terjual sebulan, lainnya] */
const OBAT = [
    [1, 'Paracetamol 500 mg', 'Pereda nyeri dan demam', 'bebas', 'tablet', 500, 280, 2480, 900, 6500, { toko: true }],
    [2, 'Amoxicillin 500 mg', 'Antibiotik', 'keras', 'kapsul', 1200, 760, 860, 400, 2600, { al: 'Amoxicillin' }],
    [3, 'CTM 4 mg', 'Alergi', 'terbatas', 'tablet', 300, 120, 940, 350, 1700, { toko: true }],
    [4, 'Ibuprofen 200 mg', 'Pereda nyeri dan demam', 'terbatas', 'tablet', 700, 390, 210, 350, 2100, { toko: true }],
    [5, 'Vitamin C 500 mg', 'Vitamin', 'bebas', 'tablet', 400, 210, 1750, 700, 4500, { toko: true }],
    [6, 'Oralit 200 ml', 'Cairan', 'bebas', 'saset', 1500, 800, 94, 180, 900, { toko: true }],
    [7, 'Antasida DOEN', 'Lambung', 'bebas', 'tablet', 350, 180, 1120, 400, 2200],
    [8, 'Omeprazole 20 mg', 'Lambung', 'keras', 'kapsul', 1800, 1050, 870, 350, 2700],
    [9, 'Amlodipine 5 mg', 'Tekanan darah', 'keras', 'tablet', 900, 480, 1620, 600, 4800],
    [10, 'Metformin 500 mg', 'Gula darah', 'keras', 'tablet', 600, 310, 1380, 550, 4200],
    [11, 'OBH sirup 100 ml', 'Batuk', 'bebas', 'botol', 14000, 9500, 96, 45, 320, { toko: true }],
    [12, 'Kotrimoksazol 480 mg', 'Antibiotik', 'keras', 'tablet', 800, 430, 460, 180, 800, { al: 'Sulfa' }],
    [13, 'Paracetamol sirup 60 ml', 'Pereda nyeri dan demam', 'bebas', 'botol', 9500, 6200, 118, 60, 380, { toko: true }],
    [14, 'Asam mefenamat 500 mg', 'Pereda nyeri dan demam', 'keras', 'tablet', 650, 340, 1060, 400, 3000],
    [15, 'Lidocaine 2% ampul', 'Obat tindakan', 'keras', 'ampul', 6000, 3200, 85, 40, 48],
    [16, 'Kasa steril', 'Alat kesehatan', 'alkes', 'lembar', 1500, 800, 420, 200, 600],
    [17, 'Spuit 3 ml', 'Alat kesehatan', 'alkes', 'buah', 2500, 1300, 310, 120, 260],
    [18, 'Sarung tangan', 'Alat kesehatan', 'alkes', 'pasang', 2000, 1100, 140, 150, 380],
    [19, 'Salbutamol nebul 2,5 mg', 'Obat tindakan', 'keras', 'ampul', 9000, 5400, 60, 30, 36],
    [20, 'Madu 250 ml', 'Titipan', 'lain', 'botol', 58000, 45000, 14, 5, 24, { titip: { pem: 'Rumah Madu Contoh' } }],
    [21, 'Minyak telon 60 ml', 'Titipan', 'lain', 'botol', 27000, 21000, 9, 4, 22, { titip: { pem: 'Toko Telon Contoh' } }],
    [22, 'Teh jahe celup', 'Titipan', 'lain', 'kotak', 19000, 14000, 20, 5, 14, { titip: { pem: 'Dapur Jahe Contoh' } }]
];

/* nomor obat: [pemasok, awalan batch, pabrik, rak, kemasan beli, isi kemasan, kandungan, kegunaan] */
const RINCI = {
    1: [0, 'PC', 'Pabrik Contoh A', 'A1', 'box', 100, 'Paracetamol 500 mg', 'Meredakan nyeri dan demam'],
    2: [1, 'AM', 'Pabrik Contoh B', 'C2', 'box', 100, 'Amoxicillin 500 mg', 'Infeksi bakteri, sesuai resep dokter'],
    3: [0, 'CT', 'Pabrik Contoh A', 'A2', 'box', 100, 'Chlorpheniramine maleate 4 mg', 'Meredakan gejala alergi'],
    4: [0, 'IB', 'Pabrik Contoh C', 'A1', 'box', 100, 'Ibuprofen 200 mg', 'Meredakan nyeri dan demam'],
    5: [0, 'VC', 'Pabrik Contoh C', 'B1', 'botol', 100, 'Asam askorbat 500 mg', 'Memenuhi kebutuhan vitamin C'],
    6: [0, 'OR', 'Pabrik Contoh A', 'B3', 'box', 25, 'Natrium klorida, kalium klorida, natrium sitrat, glukosa', 'Mengganti cairan saat diare'],
    7: [0, 'AN', 'Pabrik Contoh B', 'A3', 'box', 100, 'Aluminium hidroksida, magnesium hidroksida', 'Meredakan gejala maag'],
    8: [1, 'OM', 'Pabrik Contoh B', 'C1', 'box', 30, 'Omeprazole 20 mg', 'Mengurangi asam lambung, sesuai resep dokter'],
    9: [1, 'AL', 'Pabrik Contoh C', 'C1', 'box', 100, 'Amlodipine 5 mg', 'Menurunkan tekanan darah, sesuai resep dokter'],
    10: [1, 'MF', 'Pabrik Contoh C', 'C3', 'box', 100, 'Metformin HCl 500 mg', 'Mengontrol gula darah, sesuai resep dokter'],
    11: [0, 'OB', 'Pabrik Contoh A', 'B2', 'dus', 24, 'Succus liquiritiae, amonium klorida', 'Membantu meredakan batuk'],
    12: [1, 'KT', 'Pabrik Contoh B', 'C2', 'box', 100, 'Sulfamethoxazole 400 mg, trimethoprim 80 mg', 'Infeksi bakteri, sesuai resep dokter'],
    13: [0, 'PS', 'Pabrik Contoh A', 'B2', 'dus', 24, 'Paracetamol 120 mg tiap 5 ml', 'Meredakan demam pada anak'],
    14: [1, 'AF', 'Pabrik Contoh C', 'C3', 'box', 100, 'Asam mefenamat 500 mg', 'Meredakan nyeri, sesuai resep dokter'],
    15: [1, 'LD', 'Pabrik Contoh B', 'D1', 'box', 30, 'Lidocaine HCl 2%', 'Bius lokal, dipakai dokter'],
    16: [2, 'KS', 'Pabrik Contoh D', 'D2', 'box', 100, '', 'Menutup luka'],
    17: [2, 'SP', 'Pabrik Contoh D', 'D2', 'box', 100, '', 'Menyuntikkan obat'],
    18: [2, 'ST', 'Pabrik Contoh D', 'D3', 'box', 50, '', 'Melindungi tangan saat tindakan'],
    19: [1, 'SB', 'Pabrik Contoh B', 'D1', 'box', 20, 'Salbutamol 2,5 mg', 'Melegakan napas lewat nebulizer, sesuai resep dokter'],
    20: [-1, 'MD', 'Rumah Madu Contoh', 'E1', '', 1, 'Madu', ''],
    21: [-1, 'MT', 'Toko Telon Contoh', 'E1', '', 1, 'Minyak kayu putih, minyak adas, minyak kelapa', ''],
    22: [-1, 'TJ', 'Dapur Jahe Contoh', 'E2', '', 1, 'Teh, jahe', '']
};

/* kode batang EAN-13 berawalan 20, awalan yang memang disediakan untuk dipakai sendiri di dalam toko */
const kodeBatang = id => {
    const a = '200000000' + String(id).padStart(3, '0');
    const j = [...a].reduce((t, x, i) => t + x * (i % 2 ? 3 : 1), 0);
    return a + (10 - j % 10) % 10;
};

/* bts = isi rak per batch, [batch, kedaluwarsa, sisa], yang paling dulu kedaluwarsa di depan.
   Diisi di riwayat.js dari pembelian terakhir. ba = harga beli terakhir, h2 = harga anggota */
const contohObat = () => OBAT.map(([id, n, kat, g, s, h, b, stok, min, jual, x]) => {
    const [pem, awalan, pabrik, rak, kem, isi, kand, guna] = RINCI[id];
    return {
        id,
        kode: 'OB' + String(id).padStart(3, '0'),
        bar: kodeBatang(id),
        n,
        kat,
        g,
        s,
        h,
        h2: g === 'bebas' && h >= 1000 ? Math.round(h * .95 / 100) * 100 : 0,
        b,
        ba: b,
        stok,
        min,
        jual,
        pem,
        awalan,
        pabrik,
        rak,
        kem: kem ? [kem, isi] : null,
        kand,
        guna,
        ...x,
        titip: x?.titip ? { ...x.titip, laku: 0, setor: 0 } : undefined
    };
});

const contohPemasok = () => [
    {
        n: 'PBF Contoh Utama', jenis: 'Distributor obat (PBF)', alamat: 'Jl. Contoh Raya No. 1', kota: 'Kendari',
        sales: 'Bagian penjualan', wa: '0811-xxxx-0001', email: '', izin: 'PBF contoh 01', npwp: '', rek: 'Bank Contoh, xxxx-01', tempo: 14
    },
    {
        n: 'PBF Contoh Medika', jenis: 'Distributor obat (PBF)', alamat: 'Jl. Contoh Niaga No. 12', kota: 'Makassar',
        sales: 'Bagian penjualan', wa: '0811-xxxx-0002', email: '', izin: 'PBF contoh 02', npwp: '', rek: 'Bank Contoh, xxxx-02', tempo: 30
    },
    {
        n: 'Alkes Contoh Jaya', jenis: 'Penyalur alat kesehatan', alamat: 'Jl. Contoh Pasar No. 7', kota: 'Kendari',
        sales: 'Bagian penjualan', wa: '0811-xxxx-0003', email: '', izin: 'Penyalur contoh 03', npwp: '', rek: 'Bank Contoh, xxxx-03', tempo: 14
    }
];

/* nota hari ini: [menit lalu, pembeli (nomor pasien atau 0), cara, [[obat, jumlah], ...], resep dari luar] */
const NOTA = [
    [12, 0, 'Tunai', [[1, 10], [5, 10]]],
    [27, 5, 'QRIS', [[13, 1], [6, 5]]],
    [44, 0, 'Tunai', [[11, 1], [3, 10]]],
    [63, 3, 'Debit', [[20, 1], [5, 30]]],
    [82, 0, 'QRIS', [[21, 1]]],
    [104, 0, 'Tunai', [[4, 10], [7, 10]]],
    [121, 0, 'QRIS', [[9, 30], [10, 30]], { no: '118/XII', dok: 'dr. Contoh Luar', sip: 'SIP contoh', pasien: 'Pasien Contoh', umur: '52 tahun' }],
    [150, 10, 'Tunai', [[1, 20], [6, 10]]]
];

const contohNota = s => NOTA.map(([m, p, cara, isi, resep], i) => {
    const x = s.pasien.find(x => x.id === p);
    const l = isi.map(([id, q]) => {
        const o = s.obat.find(x => x.id === id);
        return { o: id, n: o.n, s: o.s, q, h: x?.poin && o.h2 || o.h, d: 0, a: resep ? '1 x 1 sesudah makan' : '' };
    });
    const total = l.reduce((a, r) => a + r.q * r.h, 0);
    return {
        no: 'PJ-' + String(418 - i).padStart(4, '0'),
        t: lampau(m),
        oleh: 'Lina Astuti',
        p,
        plg: x ? x.nama : '',
        wa: '',
        email: '',
        isi: l,
        disk: 0,
        lain: 0,
        total,
        cara,
        terima: cara === 'Tunai' ? Math.ceil(total / 5000) * 5000 : total,
        resep: resep || null
    };
});
