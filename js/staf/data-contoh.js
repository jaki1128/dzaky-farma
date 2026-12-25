/* Data contoh: menu, akun, klinik, pasien, obat. Nanti diganti basis data */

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
            ['ri', 'Klinik RI', 'ranjang'],
            ['obatk', 'Obat klinik', 'suntik'],
            ['lab', 'Laboratorium', 'lab']
        ]
    ],
    ['Keuangan', [['kasir', 'Kasir', 'kasir'], ['keuangan', 'Keuangan', 'uang'], ['qris', 'QRIS & Membership', 'qr']]],
    ['Pegawai', [['absensi', 'Absensi pegawai', 'jam'], ['kpi', 'KPI', 'sasaran'], ['gaji', 'Penggajian', 'dompet']]],
    ['Pemasaran', [['wa', 'WA marketing', 'toa'], ['survey', 'Survey', 'bintang']]],
    [
        'Pengelolaan',
        [
            ['bisnis', 'Lap. analisa bisnis', 'grafik'],
            ['akreditasi', 'Akreditasi filing', 'map'],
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
    pemilik: ['home', 'dasbor', 'keuangan', 'bisnis', 'kpi', 'gaji', 'absensi', 'survey', 'wa'],
    dokter: ['home', 'daftar', 'erm', 'rj', 'ri', 'obatk', 'dx']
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

const lampau = m => Date.now() - m * 6e4;
const pukul = t => new Date(t).toTimeString().slice(0, 5).replace(':', '.');

/* riwayat stok seminggu ke belakang: [waktu, obat, perubahan, keterangan, sisa] */
const riwayatAwal = obat => obat.flatMap((o, i) => {
    const saat = (hari, jam) => {
        const d = new Date();
        d.setDate(d.getDate() - hari);
        d.setHours(jam, i * 17 % 60, 0, 0);
        return +d;
    };
    const a = Math.max(1, Math.round(o.jual / 60));
    const b = Math.max(1, Math.round(o.jual / 40));
    const c = o.s === 'botol' ? 12 : o.stok > 100 ? 100 : 20;
    const ket = o.g === 'keras' ? 'Resep klinik' : o.g === 'alkes' ? 'Dikirim ke klinik' : 'Penjualan';
    return [
        [saat(1, 9 + i % 10), o.id, -a, ket, o.stok],
        [saat(3, 10 + i % 9), o.id, -b, ket, o.stok + a],
        [saat(6, 9 + i % 5), o.id, c, o.titip ? 'Titipan masuk' : 'Stok masuk', o.stok + a + b]
    ];
}).sort((x, y) => y[0] - x[0]);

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
    const O = (id, n, kat, g, s, h, b, stok, min, batch, exp, jual, x) => ({ id, kode: 'OB' + String(id).padStart(3, '0'), n, kat, g, s, h, b, stok, min, batch, exp, jual, ...x });
    const hist = [[1450, 1120], [1300, 980], [1600, 1210], [0, 690], [1150, 870], [1240, 905], [1380, 1040], [1290, 960], [1510, 1130], [1420, 1015], [0, 640], [1100, 820], [1330, 990]].map(a => a.map(x => x * 1000));
    const keluar = {
        1: ['Belanja obat', 860000],
        3: ['Listrik dan internet', 740000],
        6: ['Belanja obat', 1250000],
        9: ['Alat tulis dan nota', 185000],
        12: ['Servis AC ruang tunggu', 450000]
    };
    const jurnal = [
        [0, pukul(lampau(95)), 'Penjualan obat bebas', 42500, 0, 'Tunai', 'apotek'],
        [0, pukul(lampau(130)), 'Penjualan obat bebas', 28000, 0, 'QRIS', 'apotek']
    ];
    hist.forEach(([a, k], i) => {
        const o = i + 1;
        if (k)
            jurnal.push([o, '17.00', 'Pendapatan klinik', k, 0, 'Campuran', 'klinik']);
        jurnal.push([o, '17.00', 'Pendapatan apotek', a, 0, 'Campuran', 'apotek']);
        if (keluar[o])
            jurnal.push([o, '11.20', keluar[o][0], 0, keluar[o][1], 'Transfer', 'keluar']);
    });
    const s = {
        pakai: null,
        hal: 'home',
        tab: {},
        d: {},
        pil: {},
        panel: null,
        lipat: {},
        noSurat: 41,
        bayarDulu: false,
        jurnal,
        log: [],
        surat: [],
        rmBersama: false,
        noU: { umum: 7, anak: 3, tht: 2, gigi: 2 },
        akses: JSON.parse(JSON.stringify(USUL)),
        grupList: [
            ['apoteker', 'Apoteker'],
            ['kasir', 'Kasir'],
            ['admin', 'Admin'],
            ['analis', 'Analis lab'],
            ['pemilik', 'Pemilik'],
            ['dokter', 'Klinik']
        ],
        akun: [
            { id: 4, n: 'apt. Maya Kusuma', g: ['apoteker'], aktif: true },
            { id: 6, n: 'Lina Astuti', g: ['kasir'], aktif: true },
            { id: 1, n: 'Dian Pratama', g: ['admin'], aktif: true },
            { id: 5, n: 'Rudi Hartono', g: ['analis'], aktif: true },
            { id: 8, n: 'Pemilik', g: ['pemilik'], aktif: true },
            ...[2, 3, 7, 9].map((id, i) => ({ id, n: UNIT[U4[i]].dok, g: ['dokter'], unit: U4[i], aktif: true }))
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
            K(1, 'umum', 1, 17, 148, 'Loket', 'selesai', 60, 'Kontrol tekanan darah', { td: '140/90', suhu: '36,6', nadi: '80', bb: '74' }, 'I10', [[9, 30, '1 x 1 tablet']], [], { serah: pukul(lampau(66)), bayar: 'BPJS' }),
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
                lahir: '1994-07-21',
                alamat: 'Kec. Poasia, Kota Kendari',
                kel: 'Bersihkan karang gigi',
                kapan: 'Besok',
                t: lampau(75)
            }
        ],
        obat: [
            O(1, 'Paracetamol 500 mg', 'Pereda nyeri dan demam', 'bebas', 'tablet', 500, 280, 420, 150, 'PC2611', '2028-03', 1280, { toko: true }),
            O(2, 'Amoxicillin 500 mg', 'Antibiotik', 'keras', 'kapsul', 1200, 760, 180, 100, 'AM2607', '2027-11', 540, { al: 'Amoxicillin' }),
            O(3, 'CTM 4 mg', 'Alergi', 'terbatas', 'tablet', 300, 120, 260, 100, 'CT2605', '2028-01', 310, { toko: true }),
            O(4, 'Ibuprofen 200 mg', 'Pereda nyeri dan demam', 'terbatas', 'tablet', 700, 390, 64, 100, 'IB2603', '2027-08', 420, { toko: true }),
            O(5, 'Vitamin C 500 mg', 'Vitamin', 'bebas', 'tablet', 400, 210, 350, 100, 'VC2609', '2028-05', 760, { toko: true }),
            O(6, 'Oralit 200 ml', 'Cairan', 'bebas', 'saset', 1500, 800, 38, 50, 'OR2512', '2027-02', 150, { toko: true }),
            O(7, 'Antasida DOEN', 'Lambung', 'bebas', 'tablet', 350, 180, 220, 100, 'AN2606', '2028-02', 390),
            O(8, 'Omeprazole 20 mg', 'Lambung', 'keras', 'kapsul', 1800, 1050, 140, 80, 'OM2604', '2027-09', 460),
            O(9, 'Amlodipine 5 mg', 'Tekanan darah', 'keras', 'tablet', 900, 480, 310, 120, 'AL2608', '2028-04', 980),
            O(10, 'Metformin 500 mg', 'Gula darah', 'keras', 'tablet', 600, 310, 280, 120, 'MF2602', '2027-01', 720),
            O(11, 'OBH sirup 100 ml', 'Batuk', 'bebas', 'botol', 14000, 9500, 26, 15, 'OB2610', '2027-12', 62, { toko: true }),
            O(12, 'Kotrimoksazol 480 mg', 'Antibiotik', 'keras', 'tablet', 800, 430, 150, 60, 'KT2601', '2027-10', 120, { al: 'Sulfa' }),
            O(13, 'Paracetamol sirup 60 ml', 'Pereda nyeri dan demam', 'bebas', 'botol', 9500, 6200, 34, 20, 'PS2609', '2028-01', 88, { toko: true }),
            O(14, 'Asam mefenamat 500 mg', 'Pereda nyeri dan demam', 'keras', 'tablet', 650, 340, 240, 100, 'AF2608', '2028-06', 510),
            O(15, 'Lidocaine 2% ampul', 'Obat tindakan', 'keras', 'ampul', 6000, 3200, 85, 40, 'LD2607', '2028-02', 36),
            O(16, 'Kasa steril', 'Alat kesehatan', 'alkes', 'lembar', 1500, 800, 420, 200, 'KS2610', '2029-10', 140),
            O(17, 'Spuit 3 ml', 'Alat kesehatan', 'alkes', 'buah', 2500, 1300, 310, 150, 'SP2609', '2029-09', 72),
            O(18, 'Sarung tangan', 'Alat kesehatan', 'alkes', 'pasang', 2000, 1100, 140, 150, 'ST2611', '2029-11', 96),
            O(19, 'Salbutamol nebul 2,5 mg', 'Obat tindakan', 'keras', 'ampul', 9000, 5400, 60, 30, 'SB2605', '2027-11', 22),
            O(20, 'Madu 250 ml', 'Titipan', 'lain', 'botol', 58000, 45000, 14, 5, 'Titipan', '2028-06', 10, { titip: { pem: 'Rumah Madu Contoh', laku: 6, setor: 0 } }),
            O(21, 'Minyak telon 60 ml', 'Titipan', 'lain', 'botol', 27000, 21000, 9, 4, 'Titipan', '2028-03', 15, { titip: { pem: 'Toko Telon Contoh', laku: 11, setor: 5 } }),
            O(22, 'Teh jahe celup', 'Titipan', 'lain', 'kotak', 19000, 14000, 20, 5, 'Titipan', '2027-09', 4, { titip: { pem: 'Dapur Jahe Contoh', laku: 4, setor: 4 } })
        ],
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
        pemasok: ['PBF Contoh Utama', 'PBF Contoh Medika', 'Alkes Contoh Jaya'],
        noPo: 7,
        po: [
            { no: 'PO-007', pem: 0, isi: [[6, 100, 800]], o: 1, st: 0 },
            { no: 'PO-006', pem: 2, isi: [[16, 300, 800], [17, 200, 1300]], o: 9, st: 1, faktur: 'F-1182', jt: 3 },
            { no: 'PO-005', pem: 1, isi: [[9, 300, 480], [8, 200, 1050]], o: 16, st: 1, faktur: 'F-0934', jt: 14 },
            { no: 'PO-004', pem: 0, isi: [[1, 500, 280]], o: 31, st: 1, faktur: 'F-0871', jt: -1, lunas: true }
        ],
        shift: { buka: pukul(lampau(190)), oleh: 'Lina Astuti', modal: 300000, tunai: 42500 },
        shiftL: [
            [1, 'Lina Astuti', 300000, 614500, 0],
            [1, 'apt. Maya Kusuma', 300000, 388000, -2000],
            [2, 'Lina Astuti', 300000, 571500, 0]
        ],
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
                    [190, 'dr. Nadia Putri', 'Diare berkurang, lanjut cairan, evaluasi sore.']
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
                    [2900, 'dr. Nadia Putri', 'Gula darah sewaktu 312, mulai pemantauan tiap 5 jam.'],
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
        peg: [
            {
                n: 'dr. Nadia Putri',
                j: 'Dokter umum',
                masuk: '07.48',
                hadir: 21,
                telat: 0,
                pokok: 7500000,
                tunj: 1500000,
                kpi: [['Rekam medis lengkap di hari yang sama', 95, 97, '%'], ['Pasien diperiksa per hari', 20, 22, 'orang']]
            },
            {
                n: 'dr. Citra Ayu, Sp.A',
                j: 'Dokter anak',
                masuk: '07.52',
                hadir: 20,
                telat: 0,
                pokok: 9500000,
                tunj: 1500000,
                kpi: [['Rekam medis lengkap di hari yang sama', 95, 96, '%']]
            },
            {
                n: 'dr. Farid Anwar, Sp.THT-KL',
                j: 'Dokter THT',
                masuk: '07.57',
                hadir: 18,
                telat: 1,
                pokok: 9500000,
                tunj: 1500000,
                kpi: [['Rekam medis lengkap di hari yang sama', 95, 92, '%']]
            },
            {
                n: 'drg. Bayu Saputra',
                j: 'Dokter gigi',
                masuk: '07.44',
                hadir: 21,
                telat: 0,
                pokok: 8000000,
                tunj: 1500000,
                kpi: [['Rekam medis lengkap di hari yang sama', 95, 98, '%']]
            },
            {
                n: 'Sari Wulandari',
                j: 'Perawat',
                masuk: '07.41',
                hadir: 22,
                telat: 1,
                pokok: 3800000,
                tunj: 500000,
                kpi: [
                    ['Tanda vital tercatat sebelum pasien ke dokter', 95, 91, '%'],
                    ['Catatan rawat inap tiap giliran jaga', 100, 96, '%']
                ]
            },
            {
                n: 'apt. Maya Kusuma',
                j: 'Apoteker',
                masuk: '07.55',
                hadir: 22,
                telat: 0,
                pokok: 4800000,
                tunj: 750000,
                kpi: [['Resep selesai dalam 15 menit', 90, 82, '%'], ['Stok cocok saat opname', 98, 99, '%']]
            },
            {
                n: 'Rudi Hartono',
                j: 'Analis laboratorium',
                masuk: '08.09',
                hadir: 20,
                telat: 3,
                pokok: 3700000,
                tunj: 400000,
                kpi: [['Hasil lab keluar dalam 60 menit', 90, 88, '%']]
            },
            {
                n: 'Lina Astuti',
                j: 'Kasir dan pendaftaran',
                masuk: '07.50',
                hadir: 22,
                telat: 1,
                pokok: 3500000,
                tunj: 400000,
                kpi: [['Pendaftaran selesai dalam 5 menit', 90, 93, '%'], ['Uang kas cocok saat tutup', 100, 100, '%']]
            },
            {
                n: 'Yoga Permana',
                j: 'Perawat',
                masuk: '07.44',
                hadir: 21,
                telat: 0,
                pokok: 3700000,
                tunj: 600000,
                kpi: [['Catatan rawat inap tiap giliran jaga', 100, 98, '%']]
            },
            {
                n: 'Dian Pratama',
                j: 'Admin',
                masuk: '',
                hadir: 21,
                telat: 0,
                pokok: 4000000,
                tunj: 400000,
                kpi: [['Dokumen akreditasi diperbarui', 90, 68, '%']]
            }
        ],
        akre: {
            tkk: [
                ['Izin operasional klinik', 2],
                ['Struktur organisasi dan uraian tugas', 2],
                ['Berkas pegawai: STR dan SIP', 1],
                ['Rencana kerja tahunan', 0]
            ],
            pmkp: [
                ['Tim mutu dan jadwal rapat', 2],
                ['Indikator mutu bulanan', 1],
                ['Laporan insiden keselamatan pasien', 0],
                ['Sasaran keselamatan pasien', 1]
            ],
            pkp: [
                ['Alur pendaftaran pasien', 2],
                ['Pengelolaan rekam medis', 2],
                ['Pelayanan kefarmasian', 1],
                ['Pelayanan laboratorium', 0],
                ['Persetujuan tindakan medik', 1]
            ]
        },
        bisnis: {
            apotek: [27, 29, 28, 31, 33, 34],
            klinik: [21, 22, 24, 23, 25, 28],
            lab: [4, 4, 5, 5, 6, 6],
            online: [0, 1, 1, 2, 2, 3],
            biaya: [38, 40, 41, 42, 44, 45]
        },
        ramai: [14, 22, 19, 11, 8, 16, 20, 9],
        waRiwayat: [['Pengingat kontrol tekanan darah', '3 hari lalu', 41, 38], ['Jadwal libur klinik', '12 hari lalu', 212, 197]],
        jaminan: ['Umum', 'BPJS'],
        kios: { l: 'awal', k: '' }
    };
    s.mutasi = riwayatAwal(s.obat);
    return s;
};
