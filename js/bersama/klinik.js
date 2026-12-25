/* Empat klinik dan dokternya, dipakai halaman depan, layanan apotek, dan halaman staf.
   h = huruf nomor antrean, bpjs = melayani BPJS */

const UNIT = {
    umum: { n: 'Klinik Umum', s: 'Umum', h: 'A', bpjs: 1 },
    anak: { n: 'Klinik Anak', s: 'Anak', h: 'B' },
    tht: { n: 'Klinik THT', s: 'THT', h: 'C' },
    gigi: { n: 'Klinik Gigi', s: 'Gigi', h: 'D', bpjs: 1 }
};

const U4 = Object.keys(UNIT);

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

/* jadwal awal: { nomor hari: [mulai, selesai] }, 0 = Minggu. Jamnya contoh, diganti di menu Shift dan jadwal */
const jadwalD = (hari, a, b) => Object.fromEntries(hari.map(h => [h, [a, b]]));
const DOKTER = [
    { id: 1, u: 'umum', n: 'dr. Amry Ady Haris, M.Kes, MH', jad: jadwalD([1, 2, 3, 4, 5, 6], '08.00', '15.00') },
    { id: 2, u: 'umum', n: 'dr. Dwi Prasetyo', jad: jadwalD([0, 1, 2, 3, 4, 5, 6], '16.00', '22.00') },
    { id: 3, u: 'anak', n: 'dr. Citra Ayu, Sp.A', jad: jadwalD([1, 2, 3, 4, 5, 6], '10.00', '17.00') },
    { id: 4, u: 'tht', n: 'dr. Farid Anwar, Sp.THT-KL', jad: jadwalD([1, 2, 3, 4, 5, 6], '15.00', '20.00') },
    { id: 5, u: 'gigi', n: 'drg. Bayu Saputra', jad: jadwalD([1, 2, 3, 4, 5, 6], '09.00', '16.00') }
];

/* dokter pertama tiap klinik, untuk data contoh */
U4.forEach(u => UNIT[u].dok = DOKTER.find(d => d.u === u).n);

/* dokter klinik itu yang praktik pada tanggal t (2026-12-25), yang mulai lebih pagi di depan */
const dokterHari = (l, u, t) => {
    const h = new Date(t + 'T12:00').getDay();
    return l.filter(d => d.u === u && d.jad[h]).sort((a, b) => a.jad[h][0] < b.jad[h][0] ? -1 : 1);
};
const jamDokter = (d, t) => d.jad[new Date(t + 'T12:00').getDay()].join(' sampai ');

/* aplikasi resmi BPJS Kesehatan */
const MOBILE_JKN = {
    android: 'https://play.google.com/store/apps/details?id=app.bpjs.mobile',
    iphone: 'https://apps.apple.com/id/app/mobile-jkn/id1237601115'
};

/* alamat web untuk kode QR bila halaman staf dibuka langsung dari laptop */
const ALAMAT_WEB = 'https://jaki1128.github.io/dzaky-farma/';
