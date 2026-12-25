/* Buku besar: daftar akun, cara mencatat, dan hitungan laporan keuangan.
   Setiap catatan berisi l = [[akun, nilai, bagian]]. Nilai positif = debit, negatif = kredit, jumlahnya selalu nol */

const jum = (a, f = x => x) => a.reduce((t, x) => t + f(x), 0);

/* [kode, nama, kelompok, bagian]. Bagian kosong berarti mengikuti catatannya */
const AKUN = {
    kas: ['1101', 'Uang di laci', 'aset'],
    bank: ['1102', 'Rekening bank', 'aset'],
    qris: ['1103', 'QRIS belum cair', 'aset'],
    bpjs: ['1201', 'Tagihan ke BPJS', 'aset'],
    stok: ['1301', 'Persediaan obat', 'aset'],
    alat: ['1501', 'Peralatan', 'aset'],
    pemasok: ['2101', 'Hutang ke pemasok', 'hutang'],
    titipan: ['2102', 'Hutang barang titipan', 'hutang'],
    dokter: ['2103', 'Bagian dokter belum dibayar', 'hutang'],
    modal: ['3101', 'Modal pemilik', 'modal'],
    prive: ['3102', 'Diambil pemilik', 'modal'],
    laba: ['3103', 'Laba bulan-bulan sebelumnya', 'modal'],
    obat: ['4101', 'Penjualan obat', 'pendapatan', 'apotek'],
    online: ['4102', 'Penjualan online', 'pendapatan', 'apotek'],
    jualTitip: ['4103', 'Barang titipan', 'pendapatan', 'apotek'],
    jasa: ['4201', 'Jasa periksa', 'pendapatan', 'praktik'],
    tindakan: ['4202', 'Tindakan', 'pendapatan', 'praktik'],
    dariPraktik: ['4301', 'Bagian klinik dari praktik dokter', 'pendapatan', 'klinik'],
    lab: ['4302', 'Laboratorium', 'pendapatan', 'klinik'],
    ranap: ['4303', 'Rawat inap', 'pendapatan', 'klinik'],
    lain: ['4901', 'Pendapatan lain', 'pendapatan'],
    hpp: ['5101', 'Harga beli obat yang terjual', 'pokok', 'apotek'],
    setoran: ['5102', 'Setoran ke pemilik titipan', 'pokok', 'apotek'],
    bagiDokter: ['5201', 'Bagian dokter', 'pokok', 'praktik'],
    bagiKlinik: ['5202', 'Bagian klinik', 'pokok', 'praktik'],
    bahan: ['5301', 'Obat dan alat untuk tindakan', 'pokok', 'klinik'],
    gaji: ['6101', 'Gaji pegawai', 'beban'],
    listrik: ['6102', 'Listrik, air, dan internet', 'beban'],
    rawat: ['6103', 'Kebersihan dan perawatan', 'beban'],
    atk: ['6104', 'Nota dan alat tulis', 'beban'],
    promosi: ['6105', 'Promosi', 'beban'],
    selisih: ['6106', 'Selisih kas dan stok', 'beban'],
    bebanLain: ['6109', 'Biaya lain', 'beban']
};

const KELOMPOK = {
    aset: 'Harta',
    hutang: 'Hutang',
    modal: 'Modal',
    pendapatan: 'Pendapatan',
    pokok: 'Biaya langsung',
    beban: 'Biaya usaha'
};

/* uangnya masuk ke mana menurut cara bayarnya */
const KAS = { Tunai: 'kas', QRIS: 'qris', Debit: 'bank', Transfer: 'bank', BPJS: 'bpjs' };

/* akun yang hanya memindahkan bagian dari praktik ke klinik, tidak ikut dihitung saat semua bagian dijumlahkan */
const DALAM = ['bagiKlinik', 'dariPraktik'];

const bagianL = (r, x) => x[2] || AKUN[x[0]][3] || r.b || 'klinik';
const kelompok = a => AKUN[a][2];

/* harga bersih satu baris nota: d = potongan untuk baris itu */
const nilaiB = r => r.q * r.h - (r.d || 0);

/* isi catatan untuk satu nota apotek: uang, pendapatan, dan harga pokoknya */
const isiNota = (n, cari, akun = 'obat') => {
    const l = n.isi.map(r => [r, cari(r.o)]);
    const titip = jum(l.filter(([, o]) => o.titip), ([r]) => nilaiB(r));
    const setor = jum(l.filter(([, o]) => o.titip), ([r, o]) => r.q * o.b);
    const pokok = Math.round(jum(l.filter(([, o]) => !o.titip), ([r, o]) => r.q * o.b));
    return [
        [KAS[n.cara], n.total],
        [akun, titip - n.total],
        ['jualTitip', -titip],
        ['hpp', pokok],
        ['stok', -pokok],
        ['setoran', setor],
        ['titipan', -setor]
    ].filter(x => x[1]);
};

/* isi catatan untuk tagihan klinik: b = [[tulisan, nilai, akun]], bagi = persen untuk dokter */
const isiTagihan = (b, cara, bagi) => {
    const m = {};
    b.forEach(([, v, a = 'jasa']) => m[a] = (m[a] || 0) + v);
    const j = (m.jasa || 0) + (m.tindakan || 0);
    const d = Math.round(j * bagi / 100);
    return [
        [KAS[cara], jum(b, x => x[1])],
        ...Object.entries(m).map(([a, v]) => [a, -v]),
        ['bagiDokter', d],
        ['dokter', -d],
        ['bagiKlinik', j - d],
        ['dariPraktik', d - j]
    ].filter(x => x[1]);
};
