/* Standar akreditasi klinik menurut Kepmenkes HK.01.07/MENKES/1983/2022: 3 bab, 22 standar, 104 elemen penilaian.
   Kalimatnya diringkas supaya mudah dibaca, naskah lengkapnya tetap di keputusan itu.
   Isi: bab, lalu [kode, nama standar, [[elemen, menu di aplikasi ini yang bisa menjadi bukti], ...]] */

const AKRE = {
    tkk: {
        n: 'Tata Kelola Klinik',
        s: 'TKK',
        std: [
            ['1.1', 'Pengorganisasian klinik', [
                ['Visi, misi, dan tujuan klinik sudah ditetapkan'],
                ['Struktur organisasi sudah ditetapkan'],
                ['Uraian tugas dan wewenang tiap jabatan tertulis']
            ]],
            ['1.2', 'Sumber daya manusia', [
                ['Jumlah dan jenis tenaga sesuai kebutuhan dan aturan', 'master'],
                ['Berkas pegawai lengkap dan diperbarui, termasuk STR dan SIP'],
                ['Kinerja pegawai dinilai secara berkala', 'kpi']
            ]],
            ['1.3', 'Fasilitas dan keselamatan', [
                ['Izin bangunan, sarana, dan alat masih berlaku'],
                ['Ada program manajemen risiko fasilitas'],
                ['Sarana dan prasarana didata, diperiksa, dan dirawat berkala'],
                ['Akses keluar masuk klinik diamankan'],
                ['Bahan berbahaya dan limbahnya dikelola'],
                ['Sampah domestik dan air limbah dikelola'],
                ['APAR tersedia dan dirawat'],
                ['Tanda dan jalur evakuasi terpasang'],
                ['Larangan merokok diterapkan'],
                ['Alat medis didata, dirawat, dan dikalibrasi']
            ]],
            ['1.4', 'Kerja sama dengan pihak lain', [
                ['Isi kontrak kerja sama jelas'],
                ['Kontrak memuat indikator kinerja'],
                ['Kontrak dipantau, dievaluasi, dan ditindaklanjuti']
            ]]
        ]
    },
    pmkp: {
        n: 'Mutu dan Keselamatan Pasien',
        s: 'PMKP',
        std: [
            ['2.1', 'Upaya peningkatan mutu', [
                ['Penanggung jawab mutu sudah ditetapkan'],
                ['Indikator mutu diukur, dianalisis, dan dilaporkan', 'bisnis'],
                ['Insiden keselamatan pasien dilaporkan dan diselidiki'],
                ['Daftar risiko disusun tiap tahun beserta pencegahannya'],
                ['Ada bukti pencegahan risiko dijalankan']
            ]],
            ['2.2', 'Sasaran keselamatan pasien', [
                ['Identitas pasien dicocokkan sebelum dilayani', 'daftar'],
                ['Komunikasi antarpetugas berjalan baik dan dicatat', 'erm'],
                ['Obat risiko tinggi disimpan dan diberi tanda', 'stok'],
                ['Sisi tubuh yang akan ditindak diberi tanda'],
                ['Daftar periksa keselamatan bedah dipakai'],
                ['Panduan cuci tangan terpasang dan alatnya tersedia'],
                ['Ada prosedur mencegah pasien jatuh'],
                ['Ada bukti pencegahan pasien jatuh', 'ri']
            ]],
            ['2.3', 'Pencegahan dan pengendalian infeksi', [
                ['Kebijakan dan prosedur PPI sudah ada'],
                ['Program PPI disusun'],
                ['Petugas PPI terlatih dan memberi edukasi'],
                ['Sarana kebersihan tangan tersedia dan dipakai'],
                ['Ada bukti program PPI dijalankan']
            ]]
        ]
    },
    pkp: {
        n: 'Penyelenggaraan Kesehatan Perseorangan',
        s: 'PKP',
        std: [
            ['3.1', 'Hak pasien dan keluarga', [
                ['Hak dan kewajiban pasien disosialisasikan'],
                ['Petugas menjelaskan hak dan kewajiban kepada pasien'],
                ['Pasien memahami hak dan kewajibannya'],
                ['Hak pasien berkebutuhan khusus dipenuhi'],
                ['Tersedia petugas dan tempat menyampaikan keluhan', 'survey'],
                ['Keluhan ditindaklanjuti dan pasien dikabari'],
                ['Pengaduan didokumentasikan', 'survey']
            ]],
            ['3.2', 'Keterlibatan pasien dalam asuhan', [
                ['Persetujuan tindakan tercatat', 'erm'],
                ['Pasien tahu rencana dan kemungkinan hasil perawatannya']
            ]],
            ['3.3', 'Akses pasien', [
                ['Prosedur pendaftaran sudah ada'],
                ['Ada bukti pendaftaran berjalan', 'daftar'],
                ['Prosedur skrining sudah ada'],
                ['Ada bukti skrining dilakukan', 'rj']
            ]],
            ['3.4', 'Pengkajian pasien', [
                ['Kajian untuk menegakkan diagnosis tercatat', 'erm'],
                ['Isi kajian awal lengkap', 'rj'],
                ['Kajian ulang ditulis di catatan perkembangan pasien', 'ri']
            ]],
            ['3.5', 'Rencana dan pemberian asuhan', [
                ['Rencana asuhan tercatat', 'erm'],
                ['Pelaksanaan asuhan tercatat', 'erm'],
                ['Rencana asuhan dievaluasi berkala', 'ri']
            ]],
            ['3.6', 'Promotif dan preventif', [
                ['Kegiatan promotif dan preventif berjalan berkala'],
                ['Ada bukti dan laporan kegiatannya']
            ]],
            ['3.7', 'Pasien dan pelayanan risiko tinggi', [
                ['Pasien dan pelayanan risiko tinggi sudah ditetapkan'],
                ['Pelayanannya terbukti sesuai prosedur']
            ]],
            ['3.8', 'Anestesi dan bedah', [
                ['Prosedur anestesi dan bedah sudah ada'],
                ['Dilakukan tenaga medis yang kompeten'],
                ['Jenis, dosis, dan pemantauan anestesi dicatat', 'erm'],
                ['Ada kajian sebelum pembedahan'],
                ['Ada kajian sebelum anestesi'],
                ['Pasien dipantau sesudah tindakan', 'erm']
            ]],
            ['3.9', 'Pelayanan gizi', [
                ['Petugas gizi kompeten'],
                ['Rencana asuhan gizi disusun'],
                ['Makanan diberikan tepat waktu dan dicatat'],
                ['Pasien mendapat edukasi diet dan kebersihan makanan']
            ]],
            ['3.10', 'Pemulangan dan tindak lanjut', [
                ['Rencana pulang dibuat dokter', 'ri'],
                ['Ringkasan pulang tersedia', 'ri'],
                ['Pasien mendapat penjelasan saat pulang']
            ]],
            ['3.11', 'Rujukan', [
                ['Prosedur rujukan sudah ada'],
                ['Tempat rujukan dipastikan mampu menerima'],
                ['Pasien mendapat penjelasan dan menyetujui', 'erm'],
                ['Kendaraan rujukan tersedia untuk klinik rawat inap'],
                ['Daftar jejaring rujukan tersedia']
            ]],
            ['3.12', 'Rekam medis', [
                ['Rekam medis diselenggarakan', 'erm'],
                ['Rekam medis diisi lengkap oleh pemberi asuhan', 'erm'],
                ['Ada tata cara menyimpan, meminjam, dan memusnahkan'],
                ['Kerahasiaan rekam medis dijaga', 'sistem']
            ]],
            ['3.13', 'Laboratorium', [
                ['Jenis pemeriksaan ditetapkan', 'lab'],
                ['Penanggung jawab laboratorium ada'],
                ['Rentang nilai normal ditetapkan', 'lab'],
                ['Reagen dan bahan tersedia dan disimpan benar'],
                ['Ada prosedur hasil kritis'],
                ['Ada prosedur merujuk spesimen'],
                ['Pemantapan mutu internal dan eksternal berkala']
            ]],
            ['3.14', 'Radiologi', [
                ['Prosedur radiologi sudah ada'],
                ['Ada bukti pelayanan dan keamanan radiasi']
            ]],
            ['3.15', 'Kefarmasian', [
                ['Obat dikelola tenaga kefarmasian', 'stok'],
                ['Formularium tersedia', 'master'],
                ['Prosedur pengadaan obat dijalankan', 'beli'],
                ['Resep dikaji sebelum obat diserahkan', 'resep'],
                ['Pasien mendapat informasi obat dan konseling', 'konsul'],
                ['Rekonsiliasi obat untuk pasien rawat inap'],
                ['Obat gawat darurat tersedia dan diperiksa', 'obatk'],
                ['Narkotika dan psikotropika dikelola sesuai aturan'],
                ['Penyimpanan obat benar, termasuk obat risiko tinggi', 'stok'],
                ['Obat kedaluwarsa dan rusak dipisahkan', 'stok'],
                ['Efek samping obat dicatat dan dilaporkan'],
                ['Ada prosedur kesalahan pemberian obat'],
                ['Tanpa apoteker, klinik hanya memakai obat darurat']
            ]]
        ]
    }
};

/* tingkat kelulusan: [nama, batas TKK, batas PMKP, batas PKP] dalam persen */
const TINGKAT = [['Paripurna', 80, 80, 80], ['Utama', 80, 60, 80], ['Madya', 75, 40, 75]];

/* nilai contoh tiap standar: T = terpenuhi, S = sebagian, B = belum, X = tidak dapat diterapkan */
const NILAI_CONTOH = {
    '1.1': 'TTT', '1.2': 'TSS', '1.3': 'TSTTSTTTTS', '1.4': 'TSB',
    '2.1': 'TSBSB', '2.2': 'TSTSXTTS', '2.3': 'STTBB',
    '3.1': 'TTTSTSS', '3.2': 'TT', '3.3': 'TTSS', '3.4': 'TTS', '3.5': 'TTS', '3.6': 'SB', '3.7': 'SB', '3.8': 'TTTSST',
    '3.9': 'TSSB', '3.10': 'TTS', '3.11': 'TTTTB', '3.12': 'TTST', '3.13': 'TTTTSSB', '3.14': 'XX', '3.15': 'TTTTSTTSTTSTX'
};

const contohAkre = () => {
    const nilai = {};
    Object.entries(NILAI_CONTOH).forEach(([k, v]) => [...v].forEach((x, i) => nilai[`${k}.${i + 1}`] = { s: { T: 10, S: 5, B: 0, X: 'x' }[x], c: '', pj: '', tg: '' }));
    const isi = (k, pj, hari, c) => Object.assign(nilai[k], { pj, tg: isoTgl(hari), c });
    isi('1.3.10', 'Dian Pratama', 9, 'Tensimeter dan nebulizer belum dikalibrasi tahun ini.');
    isi('1.4.3', 'Dian Pratama', 24, 'Belum ada jadwal evaluasi kontrak limbah medis.');
    isi('2.1.3', 'Sari Wulandari', 2, 'Formulir laporan insiden belum dipakai.');
    isi('2.1.5', 'Sari Wulandari', 16, '');
    isi('2.3.5', 'Sari Wulandari', 30, '');
    isi('3.6.2', 'dr. Nadia Putri', 20, '');
    isi('3.13.7', 'Rudi Hartono', 27, 'Pendaftaran pemantapan mutu eksternal belum dilakukan.');
    isi('3.15.11', 'apt. Maya Kusuma', 13, 'Formulir MESO sudah ada, belum ada catatannya.');
    /* dokumen: ep = elemen yang dibuktikan, st = 1 berlaku, 0 masih draf, exp = tanggal habis berlaku */
    const D = (n, ep, st, lalu, exp, berkas) => ({ id: 0, n, ep, st, tgl: isoTgl(-lalu), exp: exp === '' ? '' : isoTgl(exp), berkas, isi: '' });
    const dok = [
        D('Izin operasional klinik', ['1.3.1'], 1, 150, 214, 'izin-operasional.pdf'),
        D('Visi, misi, dan tujuan', ['1.1.1'], 1, 96, '', 'visi-misi.pdf'),
        D('Struktur organisasi dan uraian tugas', ['1.1.2', '1.1.3'], 1, 96, '', 'struktur-organisasi.pdf'),
        D('STR dan SIP pegawai', ['1.2.2'], 1, 60, 41, 'str-sip.pdf'),
        D('Berita acara pemeriksaan APAR', ['1.3.7'], 1, 170, 12, 'apar.pdf'),
        D('Perjanjian pengolahan limbah medis', ['1.3.5', '1.4.1'], 1, 120, 122, 'kontrak-limbah.pdf'),
        D('Berita acara kalibrasi alat', ['1.3.10'], 0, 6, '', ''),
        D('SOP identifikasi pasien', ['2.2.1'], 1, 80, '', 'sop-identifikasi.pdf'),
        D('Daftar obat risiko tinggi', ['2.2.3', '3.15.9'], 1, 44, '', 'obat-risiko-tinggi.pdf'),
        D('Laporan indikator mutu', ['2.1.2'], 0, 11, '', ''),
        D('SOP kebersihan tangan', ['2.2.6', '2.3.4'], 1, 80, '', 'sop-cuci-tangan.pdf'),
        D('SOP pendaftaran pasien', ['3.3.1'], 1, 75, '', 'sop-pendaftaran.pdf'),
        D('Formulir persetujuan tindakan', ['3.2.1'], 1, 75, '', 'persetujuan-tindakan.pdf'),
        D('Formularium klinik', ['3.15.2'], 1, 52, '', 'formularium.pdf'),
        D('SOP penyimpanan dan pemusnahan rekam medis', ['3.12.3'], 0, 18, '', '')
    ];
    dok.forEach((d, i) => d.id = i + 1);
    return { nilai, dok };
};
