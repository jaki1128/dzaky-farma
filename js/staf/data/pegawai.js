/* Data contoh pegawai: gaji, jadwal, absensi bulan ini, dan KPI. bag = gajinya ditanggung bagian mana ('dua' = dibagi rata).
   kpi: t = yang dinilai, target, hasil, sat = satuan, b = bobot (jumlahnya 100), kurang = 1 bila makin kecil makin baik,
   auto = hasilnya diambil dari aplikasi, st = 1 sudah diperiksa, 0 menunggu diperiksa pemilik.
   sip = nomor izin praktik untuk resep dan surat, di sini hanya contoh */

const contohPegawai = () => {
    const K = (t, target, hasil, sat, b, x) => ({ t, target, hasil, sat, b, st: 1, ...x });
    let sip = 0;
    const P = (n, j, bag, pokok, tunj, riw, kpi, x) => ({
        n, j, bag, pokok, tunj, jad: ['08.00', '16.00'], riw, kpi,
        sip: /Dokter|Apoteker/.test(j) ? 'contoh ' + String(++sip).padStart(2, '0') : '', ...x
    });
    return [
        P('dr. Nadia Putri', 'Dokter umum', 'klinik', 2000000, 1000000, [95, 96, 98, 97, 99], [
            K('Rekam medis lengkap di hari yang sama', 95, 97, '%', 60),
            K('Pasien diperiksa per hari', 10, 11, 'orang', 40)
        ]),
        P('dr. Citra Ayu, Sp.A', 'Dokter anak', 'klinik', 2000000, 1000000, [94, 97, 95, 98, 97], [
            K('Rekam medis lengkap di hari yang sama', 95, 96, '%', 100)
        ]),
        P('dr. Farid Anwar, Sp.THT-KL', 'Dokter THT', 'klinik', 2000000, 1000000, [97, 95, 96, 94, 96], [
            K('Rekam medis lengkap di hari yang sama', 95, 92, '%', 100)
        ]),
        P('drg. Bayu Saputra', 'Dokter gigi', 'klinik', 2000000, 1000000, [96, 97, 97, 98, 98], [
            K('Rekam medis lengkap di hari yang sama', 95, 98, '%', 100)
        ]),
        P('Sari Wulandari', 'Perawat', 'klinik', 3800000, 500000, [92, 94, 93, 95, 96], [
            K('Tanda vital tercatat sebelum pasien ke dokter', 95, 91, '%', 50),
            K('Catatan rawat inap tiap giliran jaga', 100, 96, '%', 50)
        ]),
        P('apt. Maya Kusuma', 'Apoteker', 'apotek', 4800000, 750000, [90, 93, 92, 94, 95], [
            K('Resep selesai dalam 15 menit', 90, 82, '%', 40),
            K('Stok cocok saat opname', 98, 99, '%', 30),
            K('Penjualan apotek bulan ini', 0, 0, 'rupiah', 30, { auto: 'jual' })
        ]),
        P('Rudi Hartono', 'Analis laboratorium', 'klinik', 3700000, 400000, [93, 91, 92, 90, 93], [
            K('Hasil lab keluar dalam 60 menit', 90, 88, '%', 100)
        ]),
        P('Lina Astuti', 'Kasir dan pendaftaran', 'dua', 3500000, 400000, [95, 97, 96, 98, 99], [
            K('Pendaftaran selesai dalam 5 menit', 90, 93, '%', 50),
            K('Selisih uang kas sebulan', 10000, 2000, 'rupiah', 50, { kurang: 1 })
        ]),
        P('Yoga Permana', 'Perawat', 'klinik', 3700000, 600000, [94, 95, 97, 96, 98], [
            K('Catatan rawat inap tiap giliran jaga', 100, 98, '%', 100, { st: 0, lama: 95 })
        ]),
        P('Dian Pratama', 'Admin', 'klinik', 4000000, 400000, [88, 90, 85, 87, 86], [
            K('Dokumen akreditasi diperbarui', 90, 68, '%', 60),
            K('Laporan bulanan selesai tepat waktu', 100, 100, '%', 40)
        ])
    ];
};

/* absensi sejak tanggal 1. m = jam masuk, p = jam pulang, jm dan jp = jarak dari apotek dalam meter,
   st = '' hadir, 'izin', atau 'sakit'. cek = 1 diterima, 0 menunggu diperiksa, 2 ditolak */
const contohAbsen = peg => {
    const l = [];
    const kini = new Date();
    const telat = [0, 0, .05, 0, .05, 0, .13, .05, 0, 0];
    const absen = [0, .04, .08, 0, 0, 0, .05, 0, .05, 0];
    const jm = (dasar, mnt) => {
        const t = dasar * 60 + mnt;
        return `${String(Math.floor(t / 60)).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`;
    };
    for (let d = kini.getDate() - 1; d >= 1; d--) {
        const t = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() - d, 12);
        if (!t.getDay())
            continue;
        const k = Math.round(t / 864e5);
        peg.forEach((p, i) => {
            const a = acak(k, i, 5);
            const r = { i, tgl: iso(t), m: '', p: '', jm: 0, jp: 0, st: '', ket: '', cek: 1 };
            if (a > 1 - absen[i])
                Object.assign(r, a > 1 - absen[i] / 2 ? { st: 'sakit', ket: 'Demam' } : { st: 'izin', ket: 'Keperluan keluarga' });
            else
                Object.assign(r, {
                    m: a < telat[i] ? jm(8, 7 + Math.round(a * 200)) : jm(7, 38 + Math.round(acak(k, i, 6) * 24)),
                    p: jm(16, Math.round(acak(k, i, 8) * 22)),
                    jm: 5 + Math.round(acak(k, i, 7) * 34),
                    jp: 5 + Math.round(acak(k, i, 9) * 34)
                });
            l.push(r);
        });
    }
    /* hari ini: Dian belum absen, Rudi terlambat, Yoga mengambil sampel di luar */
    const masuk = ['07.48', '07.52', '07.57', '07.44', '07.41', '07.55', '08.09', '07.50', '07.44'];
    masuk.forEach((m, i) => l.push({
        i, tgl: iso(kini), m, p: '', jm: i === 8 ? 640 : 8 + i * 3, jp: 0, st: '',
        ket: i === 8 ? 'Mengantar pasien ke rumah sakit' : '', cek: i === 8 ? 0 : 1
    }));
    return l.reverse();
};
