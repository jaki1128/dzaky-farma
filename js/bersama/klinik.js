/* Empat klinik, dipakai halaman depan, layanan apotek, dan halaman staf.
   Ganti nama dokter cukup di sini. h = huruf nomor antrean, bpjs = melayani BPJS */

const UNIT = {
    umum: { n: 'Klinik Umum', s: 'Umum', h: 'A', dok: 'dr. Nadia Putri', bpjs: 1 },
    anak: { n: 'Klinik Anak', s: 'Anak', h: 'B', dok: 'dr. Citra Ayu, Sp.A' },
    tht: { n: 'Klinik THT', s: 'THT', h: 'C', dok: 'dr. Farid Anwar, Sp.THT-KL' },
    gigi: { n: 'Klinik Gigi', s: 'Gigi', h: 'D', dok: 'drg. Bayu Saputra', bpjs: 1 }
};

const U4 = Object.keys(UNIT);

/* alamat web untuk kode QR bila halaman staf dibuka langsung dari laptop */
const ALAMAT_WEB = 'https://jaki1128.github.io/dzaky-farma/';
