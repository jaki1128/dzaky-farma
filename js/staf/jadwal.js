/* Shift, jadwal jaga pegawai, jadwal dokter, dan nomor antrean yang diblok. Halamannya di halaman/jadwal.js */

/* jam jaga. apt = 1 dipakai shift penjualan di apotek */
const contohShift = () => [
    { k: 'pagi', n: 'Pagi', a: '08.00', b: '15.00', apt: 1 },
    { k: 'siang', n: 'Siang', a: '10.00', b: '17.00', apt: 0 },
    { k: 'sore', n: 'Sore', a: '15.00', b: '22.00', apt: 1 },
    { k: 'malam', n: 'Malam', a: '16.00', b: '22.00', apt: 0 }
];

/* nomor yang tidak diberikan otomatis, dipakai loket untuk pasien khusus */
const BLOK = { umum: [1, 2], anak: [1, 2, 7], tht: [1, 5], gigi: [1] };

const hariKe = t => new Date(t + 'T12:00').getDay();

/* shift pegawai ke-i pada tanggal t: yang diatur untuk tanggal itu, atau kebiasaannya. Kosong = libur */
const shiftP = (i, t) => S.jaga[t]?.[i] ?? S.peg[i].pola[hariKe(t)] ?? '';
const shiftK = k => S.shiftJ.find(x => x.k === k);
/* [masuk, pulang], atau null bila libur */
const jadP = (i, t = isoTgl()) => {
    const s = shiftK(shiftP(i, t));
    return s ? [s.a, s.b] : null;
};
const jadTeks = (i, t) => {
    const s = shiftK(shiftP(i, t));
    return s ? `${E(s.n)}, ${s.a} sampai ${s.b}` : 'Libur';
};

/* shift penjualan yang sedang berjalan menurut jamnya */
const shiftJual = () => S.shiftJ.filter(x => x.apt);
const shiftKini = () => {
    const l = shiftJual();
    return l.find(x => jam() < x.b) || l.at(-1);
};

const dokU = u => S.dok.filter(d => d.u === u);
const namaDok = u => dokU(u).map(d => E(d.n)).join('<br>');
/* dokter untuk pasien yang datang sekarang: yang sedang praktik, yang praktik hari ini, lalu siapa pun di klinik itu */
const dokKini = u => {
    const l = dokterHari(S.dok, u, isoTgl());
    const h = new Date().getDay();
    return (l.find(d => jam() < d.jad[h][1]) || l.at(-1) || dokU(u)[0]).n;
};

const nomorA = (u, n) => `${Un(u).h}-${String(n).padStart(2, '0')}`;
const terpakaiA = u => new Set(S.kunj.filter(k => k.unit === u && k.no[0] === Un(u).h).map(k => +k.no.slice(2)));
/* nomor berikutnya, melewati yang diblok dan yang sudah dipakai */
const nomorNanti = u => {
    const pakai = terpakaiA(u);
    let n = 1;
    while (S.blok[u].includes(n) || pakai.has(n) || n <= S.noU[u])
        n++;
    return n;
};
const nomorKhusus = u => S.blok[u].filter(n => !terpakaiA(u).has(n));
