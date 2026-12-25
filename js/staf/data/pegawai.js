/* Data contoh pegawai: gaji, jadwal, absensi bulan ini, dan KPI. bag = gajinya ditanggung bagian mana ('dua' = dibagi rata).
   pola = shift yang biasa dijaga dari Minggu sampai Sabtu, kosong berarti libur. Dokter praktik mandiri, jadi ada di jadwal dokter.
   kpi: t = yang dinilai, target, hasil, sat = satuan, b = bobot (jumlahnya 100), kurang = 1 bila makin kecil makin baik,
   auto = hasilnya diambil dari aplikasi, st = 1 sudah diperiksa, 0 menunggu diperiksa pemilik.
   sip = nomor izin praktik untuk resep dan surat, di sini hanya contoh */

const contohPegawai = () => {
    const K = (t, target, hasil, sat, b, x) => ({ t, target, hasil, sat, b, st: 1, ...x });
    const P = (n, j, bag, pokok, tunj, riw, kpi, shift = 'pagi') => ({
        n, j, bag, pokok, tunj, pola: ['', ...Array(6).fill(shift)], riw, kpi, sip: j === 'Apoteker' ? 'contoh 06' : ''
    });
    return [
        P('Sari Wulandari', 'Perawat', 'praktik', 3800000, 500000, [92, 94, 93, 95, 96], [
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
        ], 'sore'),
        P('Yoga Permana', 'Perawat', 'praktik', 3700000, 600000, [94, 95, 97, 96, 98], [
            K('Catatan rawat inap tiap giliran jaga', 100, 98, '%', 100, { st: 0, lama: 95 })
        ]),
        P('Dian Pratama', 'Admin', 'klinik', 4000000, 400000, [88, 90, 85, 87, 86], [
            K('Dokumen akreditasi diperbarui', 90, 68, '%', 60),
            K('Laporan bulanan selesai tepat waktu', 100, 100, '%', 40)
        ], 'siang')
    ];
};

/* absensi sejak tanggal 1. m = jam masuk, p = jam pulang, jm dan jp = jarak dari apotek dalam meter,
   st = '' hadir, 'izin', atau 'sakit'. cek = 1 diterima, 0 menunggu diperiksa, 2 ditolak */
const contohAbsen = peg => {
    const l = [];
    const kini = new Date();
    const telat = [.05, 0, .13, .05, 0, 0];
    const absen = [0, 0, .05, 0, .05, 0];
    const jamS = i => contohShift().find(s => s.k === peg[i].pola[1]);
    const jm = (dasar, mnt) => {
        const [a, b] = dasar.split('.').map(Number);
        const t = a * 60 + b + mnt;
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
                    m: a < telat[i] ? jm(jamS(i).a, 7 + Math.round(a * 200)) : jm(jamS(i).a, -22 + Math.round(acak(k, i, 6) * 24)),
                    p: jm(jamS(i).b, Math.round(acak(k, i, 8) * 22)),
                    jm: 5 + Math.round(acak(k, i, 7) * 34),
                    jp: 5 + Math.round(acak(k, i, 9) * 34)
                });
            l.push(r);
        });
    }
    /* hari ini: Dian belum absen, Rudi terlambat, Yoga mengambil sampel di luar */
    ['07.41', '07.55', '08.09', kini.getHours() >= 15 ? '14.50' : '', '07.44'].forEach((m, i) => m && l.push({
        i, tgl: iso(kini), m, p: '', jm: i === 4 ? 640 : 8 + i * 3, jp: 0, st: '',
        ket: i === 4 ? 'Mengantar pasien ke rumah sakit' : '', cek: i === 4 ? 0 : 1
    }));
    return l.reverse();
};
