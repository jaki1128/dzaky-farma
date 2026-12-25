/* Data contoh: menu, akun, klinik, pasien, dan kunjungan. Obat di obat.js, pegawai di pegawai.js,
   transaksi di riwayat.js, akreditasi di akreditasi.js. Nanti diganti basis data */

const MENU = [
    ['', [['home', 'Home', 'rumah'], ['dasbor', 'Dashboard', 'dasbor']]],
    [
        'Farmasi Apotek',
        [
            ['resep', 'Resep masuk', 'obat'],
            ['jual', 'Penjualan dan shift', 'keranjang'],
            ['beli', 'Pembelian', 'truk'],
            ['titip', 'Konsinyasi', 'kotak'],
            ['stok', 'Stok obat', 'rak'],
            ['online', 'Penjualan online', 'tas'],
            ['konsul', 'Konsultasi Apoteker', 'obrol']
        ]
    ],
    [
        'Klinik',
        [
            ['daftar', 'Pendaftaran', 'daftar'],
            ['anjungan', 'Anjungan', 'kios'],
            ['erm', 'E-Rekam medik', 'berkas'],
            ['rj', 'Klinik RJ', 'dokter'],
            ['eresep', 'Resep online', 'pena'],
            ['ri', 'Klinik RI', 'ranjang'],
            ['obatk', 'Obat klinik', 'suntik'],
            ['lab', 'Laboratorium', 'lab']
        ]
    ],
    ['Keuangan', [['kasir', 'Kasir', 'kasir'], ['keuangan', 'Keuangan', 'uang'], ['qris', 'QRIS & Membership', 'qr']]],
    ['Pegawai', [['absensi', 'Absensi', 'jam'], ['kpi', 'KPI', 'sasaran'], ['gaji', 'Penggajian', 'dompet']]],
    ['Pemasaran', [['wa', 'WA marketing', 'toa'], ['survey', 'Survey', 'bintang']]],
    [
        'Pengelolaan',
        [
            ['bisnis', 'Lap. analisa bisnis', 'grafik'],
            ['akreditasi', 'Akreditasi filing', 'map'],
            ['jadwal', 'Shift dan jadwal', 'kalender'],
            ['master', 'Master data', 'data'],
            ['impor', 'Import data', 'masuk', 'anak'],
            ['sistem', 'Master / sistem', 'gir']
        ]
    ]
];

const SEMUA = MENU.flatMap(m => m[1]);
const NM = Object.fromEntries(SEMUA.map(m => [m[0], m[1]]));
const IK = Object.fromEntries(SEMUA.map(m => [m[0], m[2]]));

const USUL = {
    apoteker: ['home', 'resep', 'jual', 'beli', 'titip', 'stok', 'online', 'konsul', 'absensi'],
    kasir: ['home', 'daftar', 'jual', 'kasir', 'qris', 'absensi'],
    admin: SEMUA.map(m => m[0]),
    analis: ['home', 'lab', 'absensi'],
    pemilik: ['home', 'dasbor', 'keuangan', 'bisnis', 'akreditasi', 'kpi', 'gaji', 'absensi', 'jadwal', 'survey', 'wa'],
    perawat: ['home', 'daftar', 'rj', 'ri', 'obatk', 'absensi'],
    dokter: ['home', 'daftar', 'erm', 'rj', 'eresep', 'ri', 'obatk', 'dx']
};

const ICD = [
    ['J00', 'Nasofaringitis akut (pilek)'],
    ['J02.9', 'Faringitis akut'],
    ['J03.9', 'Tonsilitis akut'],
    ['J06.9', 'Infeksi saluran napas atas akut'],
    ['J20.9', 'Bronkitis akut'],
    ['J45.9', 'Asma'],
    ['R05', 'Batuk'],
    ['R50.9', 'Demam'],
    ['R51', 'Sakit kepala'],
    ['K21.9', 'Refluks lambung (GERD)'],
    ['K29.7', 'Gastritis'],
    ['K30', 'Dispepsia'],
    ['A09', 'Diare dan gastroenteritis'],
    ['A01.0', 'Demam tifoid'],
    ['I10', 'Hipertensi esensial'],
    ['E11.9', 'Diabetes melitus tipe 2'],
    ['E78.5', 'Hiperlipidemia'],
    ['M10.9', 'Gout'],
    ['M54.5', 'Nyeri punggung bawah'],
    ['M79.1', 'Mialgia'],
    ['L30.9', 'Dermatitis'],
    ['L50.9', 'Urtikaria'],
    ['H10.9', 'Konjungtivitis'],
    ['H66.9', 'Otitis media'],
    ['N39.0', 'Infeksi saluran kemih'],
    ['D64.9', 'Anemia'],
    ['K02.9', 'Karies gigi'],
    ['K04.0', 'Pulpitis'],
    ['K04.7', 'Abses periapikal'],
    ['K05.0', 'Gingivitis akut'],
    ['H61.2', 'Serumen obturans'],
    ['H93.1', 'Tinnitus'],
    ['J01.9', 'Sinusitis akut'],
    ['J30.4', 'Rinitis alergi']
];

/* pilihan cepat dokter: diagnosis, obat, dan aturan pakai yang paling sering dipakai tiap klinik */
const SERING = {
    umum: { dx: ['J06.9', 'K30', 'I10', 'R50.9'], obat: [1, 11, 7, 9] },
    anak: { dx: ['J06.9', 'R50.9', 'A09', 'J45.9'], obat: [13, 6, 11] },
    tht: { dx: ['H61.2', 'J30.4', 'H66.9', 'J01.9'], obat: [3, 1, 2] },
    gigi: { dx: ['K02.9', 'K04.0', 'K04.7', 'K05.0'], obat: [14, 2, 1] }
};

const ATURAN = ['3 x 1 sesudah makan', '2 x 1 sesudah makan', '1 x 1 pagi hari', '1 x 1 malam sebelum tidur', '3 x 1 bila perlu', '3 x 1 sendok takar', 'Sebelum makan'];

const UJI = {
    hb: ['Hemoglobin', 'g/dL', { L: [13, 17], P: [12, 15] }, 35000],
    leu: ['Leukosit', 'ribu/µL', [4, 10], 35000],
    tro: ['Trombosit', 'ribu/µL', [150, 400], 35000],
    gds: ['Gula darah sewaktu', 'mg/dL', [70, 200], 25000],
    au: ['Asam urat', 'mg/dL', { L: [3.4, 7], P: [2.4, 6] }, 30000],
    kol: ['Kolesterol total', 'mg/dL', [0, 200], 35000]
};

const GOL = {
    bebas: 'Bebas',
    terbatas: 'Bebas terbatas',
    keras: 'Keras',
    khusus: 'Narkotika dan psikotropika',
    alkes: 'Alat kesehatan',
    lain: 'Bukan obat'
};

const ST = {
    tunggu: 'Menunggu dokter',
    periksa: 'Diperiksa dokter',
    lab: 'Di laboratorium',
    obat: 'Menunggu obat',
    kasir: 'Di kasir',
    selesai: 'Selesai'
};

/* jenis surat dan kode di nomornya */
const JENIS_S = {
    'Keterangan sakit': 'SKS',
    'Keterangan sehat': 'SKH',
    Rujukan: 'RJK',
    'Persetujuan tindakan': 'PST',
    'Penolakan tindakan': 'PNT'
};
const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const nomorSurat = (n, j) => `${String(n).padStart(3, '0')}/${JENIS_S[j]}/${ROMAWI[new Date().getMonth()]}/${new Date().getFullYear()}`;

/* kunjungan dan pembelian beberapa hari lalu, untuk pesan H+1 dan H+3 */
const contohTemu = () => [[1, 5, 'obat', 1], [2, 10, 'berobat', 1], [3, 8, 'obat', 3], [4, 2, 'berobat', 3], [5, 12, 'obat', 1]].map(([id, p, j, h]) => ({ id, p, j, tgl: isoTgl(-h), kirim: {} }));
const contohOto = () => ({
    h1: true,
    h3: true,
    t: {
        '1obat': 'Halo {nama}, terima kasih sudah membeli obat di Dzaky Farma. Ada yang ingin ditanyakan soal cara minumnya? Balas pesan ini, apoteker kami siap membantu.',
        '1berobat': 'Halo {nama}, terima kasih sudah berobat di Dzaky Farma. Bagaimana kabarnya hari ini? Bila ada keluhan setelah minum obat, balas pesan ini.',
        '3obat': 'Halo {nama}, sudah tiga hari sejak Anda membeli obat di Dzaky Farma. Bila obatnya hampir habis atau keluhannya belum membaik, balas pesan ini.',
        '3berobat': 'Halo {nama}, sudah tiga hari sejak kunjungan Anda. Bila belum membaik, sebaiknya periksa kembali ke dokter. Balas pesan ini untuk mendaftar.'
    }
});

const lampau = m => Date.now() - m * 6e4;
const pukul = t => new Date(t).toTimeString().slice(0, 5).replace(':', '.');

const awal = () => {
    const P = (id, rm, nama, jk, lahir, akhir, alergi, jamin, setuju, poin) => ({
        id,
        rm,
        nama,
        jk,
        lahir,
        tl: `${lahir}-${String(id % 11 + 1).padStart(2, '0')}-${String(id * 7 % 27 + 1).padStart(2, '0')}`,
        alamat: `Kec. ${['Kadia', 'Baruga', 'Poasia', 'Mandonga', 'Kambu'][id % 5]}, Kota Kendari`,
        wa: '0812-xxxx-' + akhir,
        nik: '99000155' + String(lahir).slice(2) + '0' + String(100000 + id).slice(1),
        alergi,
        jamin,
        bpjs: jamin === 'BPJS' ? '00099' + String(10000000 + id * 137) : '',
        setuju,
        poin
    });
    const K = (id, unit, no, p, mnt, asal, st, sejak, kel, v, dx, resep, uji, x) => ({
        id,
        unit,
        no: UNIT[unit].h + '-' + String(no).padStart(2, '0'),
        p,
        t: lampau(mnt),
        asal,
        dok: UNIT[unit].dok,
        st,
        sejak: lampau(sejak),
        kel,
        v,
        fisik: '',
        dx,
        tind: [],
        resep,
        uji,
        hasil: {},
        ...x
    });
    const s = {
        pakai: null,
        hal: 'home',
        tab: {},
        d: {},
        pil: {},
        panel: null,
        lipat: {},
        noSurat: 43,
        noR: 0,
        bayarDulu: false,
        jurnal: [],
        rekap: [],
        mutasi: [],
        beli: [],
        log: [],
        /* dokter dan jadwal praktiknya, shift, jadwal jaga { tanggal: { nomor pegawai: shift } }, dan nomor yang diblok */
        dok: DOKTER.map((d, i) => ({ ...d, jad: JSON.parse(JSON.stringify(d.jad)), sip: 'contoh 0' + (i + 1) })),
        shiftJ: contohShift(),
        jaga: {},
        blok: JSON.parse(JSON.stringify(BLOK)),
        retur: [],
        noRetur: 0,
        temu: contohTemu(),
        oto: contohOto(),
        rmBersama: false,
        noU: { umum: 7, anak: 3, tht: 2, gigi: 2 },
        akses: JSON.parse(JSON.stringify(USUL)),
        grupList: [
            ['apoteker', 'Apoteker'],
            ['kasir', 'Kasir'],
            ['admin', 'Admin'],
            ['analis', 'Analis lab'],
            ['pemilik', 'Pemilik'],
            ['perawat', 'Perawat'],
            ['dokter', 'Klinik']
        ],
        akun: [
            { id: 4, n: 'apt. Maya Kusuma', g: ['apoteker'], aktif: true },
            { id: 6, n: 'Lina Astuti', g: ['kasir'], aktif: true },
            { id: 1, n: 'Dian Pratama', g: ['admin'], aktif: true },
            { id: 5, n: 'Rudi Hartono', g: ['analis'], aktif: true },
            { id: 8, n: 'Pemilik', g: ['pemilik'], aktif: true },
            { id: 10, n: 'Sari Wulandari', g: ['perawat'], aktif: true },
            { id: 11, n: 'Yoga Permana', g: ['perawat'], aktif: true },
            ...[2, 12, 3, 7, 9].map((id, i) => ({ id, n: DOKTER[i].n, g: ['dokter'], unit: DOKTER[i].u, aktif: true }))
        ],
        pasien: [
            P(1, '000121', 'Rina Marlina', 'P', 1991, '0121', ['Amoxicillin'], 'Umum', true, 184),
            P(2, '000087', 'Budi Santoso', 'L', 1990, '0087', [], 'Umum', true, 40),
            P(3, '000064', 'Siti Aminah', 'P', 1959, '0064', ['Sulfa'], 'Umum', false, 326),
            P(4, '000109', 'Ahmad Fauzi', 'L', 1985, '0109', [], 'Umum', true, 0),
            P(5, '000115', 'Dewi Lestari', 'P', 1996, '0115', [], 'Umum', true, 72),
            P(6, '000118', 'Yusuf Hidayat', 'L', 2003, '0118', [], 'BPJS', false, 0),
            P(7, '000042', 'Hasan Basri', 'L', 1974, '0042', [], 'Umum', true, 0),
            P(8, '000120', 'Nurhayati', 'P', 1988, '0120', [], 'Umum', true, 0),
            P(9, '000093', 'Taufik Rahman', 'L', 1979, '0093', [], 'BPJS', true, 0),
            P(10, '000101', 'Wa Ode Salma', 'P', 1965, '0101', [], 'Umum', true, 58),
            P(11, '000112', 'Muh. Ilham', 'L', 2014, '0112', ['Sulfa'], 'Umum', true, 0),
            P(12, '000119', 'Fitri Ramadhani', 'P', 2000, '0119', [], 'Umum', false, 0),
            P(13, '000122', 'Aisyah Putri', 'P', 2021, '0122', [], 'Umum', true, 0),
            P(14, '000123', 'Rafa Pratama', 'L', 2023, '0123', [], 'Umum', true, 0),
            P(15, '000124', 'La Ode Arman', 'L', 1982, '0124', [], 'Umum', true, 0),
            P(16, '000125', 'Yuliana', 'P', 1998, '0125', [], 'BPJS', true, 0),
            P(17, '000076', 'Kartini', 'P', 1971, '0076', [], 'BPJS', true, 0),
            P(18, '000126', 'Suriani', 'P', 1984, '0126', [], 'Umum', true, 0),
            P(19, '000127', 'Nabila Zahra', 'P', 2019, '0127', [], 'Umum', true, 0)
        ],
        kunj: [
            K(1, 'umum', 1, 17, 148, 'Loket', 'selesai', 60, 'Kontrol tekanan darah', { td: '140/90', suhu: '36,6', nadi: '80', bb: '74' }, 'I10', [[9, 30, '1 x 1 tablet']], [], { serah: pukul(lampau(66)), bayar: 'BPJS', tetap: [['Pemeriksaan dokter umum', 50000, 'jasa'], ['Amlodipine 5 mg × 30', 27000, 'obat']] }),
            K(2, 'umum', 2, 3, 126, 'Loket', 'kasir', 11, 'Nyeri ulu hati sejak semalam', { td: '130/80', suhu: '36,8', nadi: '84', bb: '58' }, 'K30', [[8, 10, '1 x 1 kapsul sebelum makan'], [7, 10, '3 x 1 tablet dikunyah']], [], { serah: pukul(lampau(11)) }),
            K(3, 'umum', 3, 4, 97, 'Online', 'obat', 18, 'Batuk pilek tiga hari', { td: '120/80', suhu: '37,2', nadi: '82', bb: '69' }, 'J06.9', [[1, 10, '3 x 1 tablet sesudah makan'], [11, 1, '3 x 1 sendok takar']], []),
            K(4, 'umum', 4, 5, 84, 'Anjungan', 'lab', 33, 'Demam naik turun empat hari', { td: '110/70', suhu: '38,4', nadi: '96', bb: '51' }, 'R50.9', [], ['hb', 'leu', 'tro']),
            K(5, 'umum', 5, 6, 71, 'Loket', 'periksa', 6, 'Diare sejak kemarin', { td: '110/70', suhu: '37,1', nadi: '90', bb: '60' }, '', [], []),
            K(6, 'umum', 6, 8, 58, 'Loket', 'tunggu', 58, 'Sakit kepala berdenyut, terutama sore', { td: '150/95', suhu: '36,7', nadi: '88', bb: '63' }, '', [], []),
            K(7, 'umum', 7, 1, 42, 'Online', 'tunggu', 42, 'Demam dan batuk sejak dua hari lalu', {}, '', [], [], { kode: 'KD-4821' }),
            K(8, 'anak', 1, 13, 92, 'Loket', 'obat', 9, 'Demam dan pilek sejak kemarin', { suhu: '38,1', nadi: '110', bb: '17' }, 'J06.9', [[13, 1, '3 x 1 sendok takar bila demam']], []),
            K(9, 'anak', 2, 11, 55, 'Loket', 'periksa', 12, 'Batuk malam hari, kadang sesak', { suhu: '36,8', nadi: '98', bb: '39' }, '', [], []),
            K(10, 'anak', 3, 14, 30, 'Online', 'tunggu', 30, 'Pilek dan rewel sejak dua hari lalu', {}, '', [], []),
            K(11, 'tht', 1, 12, 88, 'Loket', 'kasir', 15, 'Telinga kanan terasa penuh', { td: '110/70', suhu: '36,5', nadi: '78', bb: '52' }, 'H61.2', [], [], { tind: [10] }),
            K(12, 'tht', 2, 15, 37, 'Loket', 'tunggu', 37, 'Telinga berdenging sebelah kiri', {}, '', [], []),
            K(13, 'gigi', 1, 16, 79, 'Online', 'obat', 5, 'Gigi berlubang nyeri saat minum dingin', { td: '110/70', suhu: '36,6', nadi: '80', bb: '55' }, 'K04.0', [[14, 10, '3 x 1 tablet sesudah makan bila nyeri']], [], { tind: [8] }),
            K(14, 'gigi', 2, 18, 46, 'Loket', 'tunggu', 46, 'Gusi berdarah saat sikat gigi', {}, '', [], [])
        ],
        lalu: [
            [1, 64, 'J00', 'Pilek dan bersin', 'Paracetamol 500 mg, Vitamin C 500 mg', 'umum'],
            [1, 210, 'K30', 'Perih di ulu hati', 'Antasida DOEN', 'umum'],
            [17, 31, 'I10', 'Kontrol tekanan darah', 'Amlodipine 5 mg', 'umum'],
            [17, 62, 'I10', 'Kontrol tekanan darah', 'Amlodipine 5 mg', 'umum'],
            [2, 190, 'K02.9', 'Tambal geraham kiri', 'Tanpa obat', 'gigi'],
            [2, 420, 'M79.1', 'Pegal setelah kerja', 'Ibuprofen 200 mg', 'umum'],
            [3, 47, 'E11.9', 'Kontrol gula darah', 'Metformin 500 mg', 'umum'],
            [6, 150, 'J02.9', 'Nyeri menelan', 'Paracetamol 500 mg', 'umum'],
            [7, 12, 'M79.1', 'Pegal setelah kerja', 'Ibuprofen 200 mg', 'umum'],
            [8, 90, 'L30.9', 'Gatal di tangan', 'CTM 4 mg', 'umum'],
            [9, 40, 'M10.9', 'Nyeri jempol kaki', 'Ibuprofen 200 mg', 'umum'],
            [10, 35, 'E11.9', 'Kontrol gula darah', 'Metformin 500 mg', 'umum'],
            [11, 75, 'J45.9', 'Sesak malam hari', 'Nebulisasi di klinik', 'anak'],
            [12, 120, 'R51', 'Sakit kepala', 'Paracetamol 500 mg', 'umum'],
            [15, 95, 'J30.4', 'Bersin tiap pagi', 'CTM 4 mg', 'tht'],
            [18, 260, 'K02.9', 'Tambal gigi depan', 'Tanpa obat', 'gigi']
        ],
        online: [
            {
                kode: 'KD-4830',
                unit: 'anak',
                nama: 'Hendra Wijaya',
                wa: '0812-xxxx-0830',
                nik: '9900015521000830',
                lahir: '2021-04-09',
                alamat: 'Kec. Kadia, Kota Kendari',
                kel: 'Anak batuk berdahak',
                kapan: 'Hari ini',
                t: lampau(26)
            },
            {
                kode: 'KD-4833',
                unit: 'gigi',
                nama: 'Fitri Handayani',
                wa: '0812-xxxx-0833',
                nik: '9900015594000833',
                lahir: '1994-07-21',
                alamat: 'Kec. Poasia, Kota Kendari',
                kel: 'Bersihkan karang gigi',
                kapan: 'Besok',
                t: lampau(75)
            }
        ],
        obat: contohObat(),
        stokK: {
            umum: { 15: [9, 6], 16: [34, 20], 17: [22, 12], 18: [28, 20], 19: [5, 4] },
            anak: { 17: [10, 6], 18: [16, 10], 19: [7, 6] },
            tht: { 16: [18, 10], 17: [14, 8], 18: [5, 10] },
            gigi: { 15: [14, 10], 16: [26, 20], 17: [17, 10], 18: [24, 20] }
        },
        minta: [{ id: 1, unit: 'tht', isi: [[18, 20]], st: 0, t: lampau(48) }],
        pemakaian: [
            [pukul(lampau(20)), 'tht', 17, 1, 'Irigasi telinga C-01'],
            [pukul(lampau(20)), 'tht', 18, 1, 'Irigasi telinga C-01'],
            [pukul(lampau(8)), 'gigi', 18, 1, 'Tambal gigi D-01']
        ],
        pemasok: contohPemasok(),
        noPo: 7,
        noBeli: 124,
        noNota: 418,
        shift: { no: 'SH-212', t: lampau(190), oleh: 'Lina Astuti', modal: 300000 },
        shiftL: [],
        tahan: [],
        /* [nama, tarif, klinik, bahan dari stok klinik, 1 = jasa periksa] */
        tarif: [
            ['Pemeriksaan dokter umum', 50000, ['umum'], [], 1],
            ['Pemeriksaan dokter anak', 120000, ['anak'], [], 1],
            ['Pemeriksaan dokter THT', 120000, ['tht'], [], 1],
            ['Pemeriksaan dokter gigi', 75000, ['gigi'], [], 1],
            ['Nebulisasi', 75000, ['umum', 'anak'], [[19, 1]]],
            ['Rawat luka', 60000, ['umum'], [[16, 3], [18, 1]]],
            ['Jahit luka', 150000, ['umum'], [[15, 1], [17, 1], [16, 4], [18, 1]]],
            ['EKG', 90000, ['umum'], []],
            ['Tambal gigi', 250000, ['gigi'], [[18, 1]]],
            ['Cabut gigi', 200000, ['gigi'], [[15, 1], [17, 1], [16, 2], [18, 1]]],
            ['Irigasi telinga', 100000, ['tht'], [[17, 1], [18, 1]]],
            ['Bersihkan karang gigi', 250000, ['gigi'], [[16, 2], [18, 1]]]
        ],
        tarifKamar: 200000,
        kamar: [
            {
                n: 'Melati 1',
                unit: 'umum',
                p: 7,
                hari: 2,
                dx: 'A09',
                tugas: [
                    ['infus', 'Ringer laktat 500 ml', -5, 1],
                    ['infus', 'Ringer laktat 500 ml', 1, 0],
                    ['obat', 'Paracetamol 500 mg', -4, 1],
                    ['obat', 'Paracetamol 500 mg', 2, 0],
                    ['vital', 'Tanda vital', -3, 1],
                    ['vital', 'Tanda vital', 0, 0],
                    ['vital', 'Tanda vital', 4, 0]
                ],
                cat: [
                    [1500, 'Sari Wulandari', 'Infus terpasang, tekanan darah 110/70, minum 6 gelas.'],
                    [190, UNIT.umum.dok, 'Diare berkurang, lanjut cairan, evaluasi sore.']
                ]
            },
            {
                n: 'Melati 2',
                unit: 'umum',
                p: 10,
                hari: 4,
                dx: 'E11.9',
                tugas: [
                    ['obat', 'Metformin 500 mg', -2, 1],
                    ['obat', 'Metformin 500 mg', 5, 0],
                    ['vital', 'Cek gula darah', -2, 0],
                    ['vital', 'Cek gula darah', 3, 0]
                ],
                cat: [
                    [2900, UNIT.umum.dok, 'Gula darah sewaktu 312, mulai pemantauan tiap 5 jam.'],
                    [260, 'Yoga Permana', 'Gula darah 186, makan habis setengah porsi.']
                ]
            },
            {
                n: 'Mawar 1',
                unit: 'anak',
                p: 19,
                hari: 1,
                dx: 'A01.0',
                tugas: [
                    ['infus', 'NaCl 0,9% 250 ml', -1, 1],
                    ['infus', 'NaCl 0,9% 250 ml', 5, 0],
                    ['obat', 'Paracetamol sirup', -1, 0],
                    ['obat', 'Paracetamol sirup', 5, 0],
                    ['vital', 'Suhu dan nadi', 0, 1],
                    ['vital', 'Suhu dan nadi', 2, 0]
                ],
                cat: [[80, 'Sari Wulandari', 'Masuk dari rawat jalan, suhu 39,1, lemas.']]
            },
            { n: 'Mawar 2' },
            { n: 'Anggrek 1' }
        ],
        pesan: [
            { id: 'ON-118', nama: 'Dewi Lestari', isi: [[5, 20], [1, 10]], st: 0, kirim: 'Diantar', t: lampau(24) },
            { id: 'ON-117', nama: 'Hasan Basri', isi: [[11, 1]], st: 1, kirim: 'Ambil di apotek', t: lampau(66) },
            { id: 'ON-116', nama: 'Nurhayati', isi: [[6, 5]], st: 2, kirim: 'Diantar', t: lampau(140) }
        ],
        obrol: [
            { id: 'TA-1', p: 1, t: lampau(14), isi: [[0, 'Halo, obat batuk OBH boleh diminum bareng vitamin C?']] },
            {
                id: 'TA-2',
                p: 3,
                t: lampau(200),
                isi: [
                    [0, 'Omeprazole diminum sebelum atau sesudah makan?'],
                    [1, 'Sebelum makan, Bu. Kira-kira 30 menit sebelum sarapan.'],
                    [0, 'Baik, terima kasih.'],
                    [1, 'Sama-sama.']
                ]
            }
        ],
        survei: [
            [5, 5, 4, 'Dokternya sabar menjelaskan.'],
            [4, 3, 5, 'Obatnya agak lama keluarnya.'],
            [5, 4, 5, ''],
            [3, 2, 4, 'Tunggunya hampir satu jam.'],
            [5, 5, 5, 'Ruangannya bersih.'],
            [4, 4, 4, '']
        ],
        peg: contohPegawai(),
        /* tunjangan kinerja = persen dari KPI ditambah persen dari absensi */
        aturanK: { kpi: 70, hadir: 30 },
        /* titik apotek belum diisi: Admin menetapkannya dari HP di menu Absensi */
        lokasi: { lat: null, lng: null, radius: 100, toleransi: 5 },
        akre: contohAkre(),
        ramai: [14, 22, 19, 11, 8, 16, 20, 9],
        waRiwayat: [['Pengingat kontrol tekanan darah', '3 hari lalu', 41, 38], ['Jadwal libur klinik', '12 hari lalu', 212, 197]],
        jaminan: ['Umum', 'BPJS', 'Mandiri Inhealth', 'Prudential', 'Allianz'],
        kios: { l: 'awal', k: '' }
    };
    /* satu surat sudah jadi, satu lagi diajukan perawat dan menunggu dokter */
    s.surat = [[43, 4, 3, 2, 21, 'Sari Wulandari', 0], [42, 17, 1, 1, 70, UNIT.umum.dok, 1]].map(([n, p, kunj, h, m, oleh, st]) => ({
        no: nomorSurat(n, 'Keterangan sakit'), j: 'Keterangan sakit', p, kunj, h, u: '', unit: 'umum', dok: UNIT.umum.dok,
        sip: s.dok[0].sip, tgl: isoTgl(), mulai: isoTgl(), jam: pukul(lampau(m)), oleh, st
    }));
    s.nota = contohNota(s);
    s.absen = contohAbsen(s.peg);
    isiRiwayat(s);
    /* pesanan: yang terbaru belum datang, sisanya menjadi faktur */
    s.po = [
        { no: 'PO-007', pem: 0, isi: [[6, 300, 800]], tgl: isoTgl(-1), st: 0 },
        ...s.beli.slice(0, 3).map((f, i) => {
            const t = new Date(f.tgl + 'T12:00');
            t.setDate(t.getDate() - 1);
            f.po = 'PO-00' + (6 - i);
            return { no: f.po, pem: f.pem, isi: f.isi.map(r => [r.o, r.q, r.h]), tgl: iso(t), st: 1, faktur: f.no };
        })
    ];
    return s;
};
