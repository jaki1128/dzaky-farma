/* Hitungan laporan keuangan dari buku besar. Dipakai Keuangan, Dashboard, dan Analisa bisnis */

const BAGIAN = { semua: 'Semua', klinik: 'Klinik', praktik: 'Praktik dokter', apotek: 'Apotek' };
const kelompokLR = /pendapatan|pokok|beban/;

/* catatan harian disimpan sejak tanggal 1 bulan lalu, yang lebih lama hanya ringkasan per bulan */
const awalRinci = () => {
    const d = new Date();
    return iso(new Date(d.getFullYear(), d.getMonth() - 1, 1, 12));
};
const jurnalA = (a, b) => S.jurnal.filter(r => r.tgl >= a && r.tgl <= b && r.k !== 'awal');

/* laba rugi dari sekumpulan catatan, untuk satu bagian usaha */
const hitungLR = (l, bag = 'semua') => {
    const m = {};
    l.forEach(r => r.l.forEach(x => {
        const a = x[0];
        if (kelompokLR.test(kelompok(a)) && (bag === 'semua' ? !DALAM.includes(a) : bagianL(r, x) === bag))
            m[a] = (m[a] || 0) + x[1];
    }));
    const tot = k => jum(Object.keys(m).filter(a => kelompok(a) === k), a => m[a]);
    const dapat = -tot('pendapatan');
    const pokok = tot('pokok');
    const beban = tot('beban');
    return { m, dapat, pokok, beban, biaya: pokok + beban, laba: dapat - pokok - beban };
};

/* saldo semua akun neraca sampai tanggal itu */
const neracaS = sampai => {
    const m = {};
    let laba = 0;
    S.jurnal.forEach(r => r.tgl <= sampai && r.l.forEach(([a, v]) => {
        if (kelompokLR.test(kelompok(a)))
            laba -= v;
        else
            m[a] = (m[a] || 0) + v;
    }));
    return { m, laba };
};

/* arus uang: laci, rekening, dan QRIS dihitung sebagai satu kantong uang */
const UANG = ['kas', 'bank', 'qris'];
const JENIS_A = {
    pasien: 'Pembayaran pasien klinik',
    obat: 'Penjualan obat',
    bpjs: 'Pencairan BPJS',
    lain: 'Pemasukan lain',
    pemasok: 'Pembayaran ke pemasok',
    dokter: 'Bagian dokter',
    gaji: 'Gaji pegawai',
    biaya: 'Biaya usaha',
    titip: 'Setoran barang titipan',
    prive: 'Diambil pemilik'
};
const JENIS_K = { kunj: 'pasien', lab: 'pasien', ranap: 'pasien', jual: 'obat', online: 'obat', retur: 'obat', klaim: 'bpjs', beli: 'pemasok', bayar: 'pemasok', jasaD: 'dokter', gaji: 'gaji', titip: 'titip', prive: 'prive', biaya: 'biaya', selisih: 'biaya' };

const arusUang = l => {
    const m = {};
    l.forEach(r => {
        const v = jum(r.l.filter(x => UANG.includes(x[0])), x => x[1]);
        if (!v)
            return;
        const k = r.k === 'retur' && r.l.some(x => x[0] === 'pemasok') ? 'pemasok' : JENIS_K[r.k] || (v > 0 ? 'lain' : 'biaya');
        m[k] = (m[k] || 0) + v;
    });
    return m;
};

/* pendapatan satu hari. Klinik di sini termasuk praktik dokter */
const dapatH = (o, j) => {
    const t = isoTgl(-o);
    return -jum(S.jurnal.filter(r => r.tgl === t && r.k !== 'awal'), r => jum(r.l.filter(x => kelompok(x[0]) === 'pendapatan' && x[0] !== 'dariPraktik' && (bagianL(r, x) === 'apotek') === (j === 'apotek')), x => x[1]));
};

const persenBeda = (a, b) => b ? Math.round((a - b) / Math.abs(b) * 100) : null;
const naikTurun = (a, b) => {
    const p = persenBeda(a, b);
    return p === null ? '' : p === 0 ? 'sama' : `${p > 0 ? 'naik' : 'turun'} ${Math.abs(p)}%`;
};

/* angka besar diringkas: 13,8 juta */
const juta = n => Math.abs(n) >= 1e6 ? `${n < 0 ? '−' : ''}Rp${kom(Math.abs(n) / 1e6)} juta` : rp(n);
