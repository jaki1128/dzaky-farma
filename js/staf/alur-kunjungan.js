/* Alur kunjungan: loket, dokter, apotek, kasir */

/* rincian tagihan: [tulisan, nilai, akun pendapatannya] */
const biaya = k => {
    if (k.ranap)
        return k.rinci;
    if (k.tetap)
        return k.tetap;
    const js = S.tarif.find(t => t[4] && t[2].includes(k.unit));
    /* resep yang ditulis dokter dari rumah: jasa konsultasinya boleh kosong */
    const b = k.jauh ? k.jasaJ ? [['Konsultasi jarak jauh', k.jasaJ, 'jasa']] : [] : [[js[0], js[1], 'jasa']];
    k.tind.forEach(t => b.push([S.tarif[t][0], S.tarif[t][1], 'tindakan']));
    k.uji.forEach(u => b.push(['Lab: ' + UJI[u][0], UJI[u][3], 'lab']));
    k.resep.forEach(([o, q]) => b.push([`${Ob(o).n} × ${q}`, Ob(o).h * q, 'obat']));
    return b;
};

const total = k => jum(biaya(k), x => x[1]);

const pindah = (k, s) => {
    k.st = s;
    k.sejak = Date.now();
};

const lanjut = k => {
    const ob = k.resep.length && !k.serah;
    const by = !k.bayar;
    pindah(k, S.bayarDulu ? (by ? 'kasir' : ob ? 'obat' : 'selesai') : (ob ? 'obat' : by ? 'kasir' : 'selesai'));
    return ST[k.st].toLowerCase();
};

const langkah = k => k.ranap
    ? ['Rawat inap', 'Kasir']
    : k.jauh ? ['Dokter', ...(S.bayarDulu ? ['Kasir', 'Obat'] : ['Obat', 'Kasir'])]
    : ['Daftar', 'Dokter', ...(k.uji.length ? ['Lab'] : []), ...(S.bayarDulu ? ['Kasir', 'Obat'] : ['Obat', 'Kasir'])];

const posisi = k => k.st === 'selesai'
    ? 99
    : langkah(k).indexOf({ tunggu: 'Dokter', periksa: 'Dokter', lab: 'Lab', obat: 'Obat', kasir: 'Kasir' }[k.st]);

const jalur = k => {
    const l = langkah(k);
    const p = posisi(k);
    const w = 22;
    return `<svg class="jalur" width="${(l.length - 1) * w + 16}" height="16" aria-hidden="true">${l.slice(1).map((_, i) => `<line class="${i < p ? 'l' : ''}" x1="${i * w + 8}" x2="${(i + 1) * w + 8}" y1="8" y2="8"/>`).join('')}${l.map((_, i) => `<use href="#hex" class="${i < p ? 'l' : i === p ? 'k' : ''}" x="${i * w + 2}" y="1.300" width="12" height="13.400"/>`)
        .join('')}</svg>`;
};

const tahap = k => {
    const p = posisi(k);
    return `<ul class="tahap">${langkah(k).map((n, i) => `<li class="${i < p ? 'l' : i === p ? 'k' : ''}"><svg aria-hidden="true"><use href="#hex"/></svg><span>${n}</span><span class="kecil">${i === 0 ? pukul(k.t) : i < p ? 'selesai' : i === p ? (k.st === 'periksa' ? 'diperiksa' : 'menunggu') : ''}</span></li>`)
        .join('')}</ul>`;
};

const bahan = k => {
    const m = {};
    k.tind.forEach(t => (S.tarif[t][3] || []).forEach(([o, q]) => m[o] = (m[o] || 0) + q));
    return Object.entries(m).map(([o, q]) => [+o, q]);
};

const stK = (u, o) => S.stokK[u]?.[o]?.[0] || 0;

const pakaiK = (u, o, q, ket) => {
    (S.stokK[u][o] ||= [0, 5])[0] -= q;
    S.pemakaian.unshift([jam(), u, o, q, ket]);
};

const tipisK = u => Object.entries(S.stokK[u]).filter(([, x]) => x[0] < x[1]).map(([o]) => +o);
const larang = (p, o) => o.al && p.alergi.includes(o.al);
const blnThn = e => e ? new Date(e + '-01T00:00').toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) : 'Belum ada';
const dekatExp = o => o.stok > 0 && !!o.exp && (new Date(o.exp + '-01') - new Date()) / 864e5 < 92;
const tipis = o => o.stok < o.min;

const daftarkan = (p, x) => {
    const u = x.unit || unitKu() || 'umum';
    const k = {
        id: Date.now() + S.kunj.length,
        unit: u,
        no: x.no || nomorA(u, S.noU[u] = nomorNanti(u)),
        p: p.id,
        t: Date.now(),
        sejak: Date.now(),
        asal: 'Loket',
        dok: dokKini(u),
        st: 'tunggu',
        kel: '',
        v: {},
        fisik: '',
        dx: '',
        tind: [],
        resep: [],
        uji: [],
        hasil: {},
        ...x
    };
    S.kunj.push(k);
    return k;
};

/* dokter yang memanggil pasiennya menjadi dokter pemeriksa, karena satu klinik bisa punya dua dokter */
const mulaiPeriksa = k => {
    pindah(k, 'periksa');
    if (S.dok.some(d => d.n === aku().n))
        k.dok = aku().n;
};

const rmNanti = () => String(Math.max(...S.pasien.map(p => +p.rm)) + 1).padStart(6, '0');

/* alasan NIK ditolak, atau kosong bila boleh dipakai. Bayi memakai NIK ibunya sampai punya NIK sendiri */
const bayi = tl => !!tl && tl > isoTgl(-366);
const salahNik = (nik, tl, p) => !nik ? 'Isi NIK pasien. Bayi yang belum punya NIK memakai NIK ibunya.'
    : !nikSah(nik) ? 'NIK harus 16 angka.'
    : !bayi(tl) && S.pasien.some(x => x !== p && x.nik === nik && !bayi(x.tl)) ? 'NIK ini sudah terdaftar. Cari pasiennya di data yang ada.' : '';
const nikP = p => !p.nik ? 'Belum ada' : `•••• ${p.nik.slice(-4)}${bayi(p.tl) && S.pasien.some(x => x !== p && x.nik === p.nik) ? ', NIK ibu' : ''}`;

const baru = (nama, wa, x = {}) => {
    const p = {
        id: Math.max(...S.pasien.map(p => p.id)) + 1,
        rm: rmNanti(),
        nama,
        wa,
        jk: 'L',
        lahir: 0,
        tl: '',
        alamat: '',
        nik: '',
        alergi: [],
        jamin: 'Umum',
        bpjs: '',
        setuju: false,
        poin: 0,
        ...x
    };
    S.pasien.push(p);
    return p;
};

/* pasien yang mendaftar online: pakai rekam medis lama bila nama dan nomornya sama */
const pasienOnline = o => {
    const rata = t => String(t).toLowerCase().replace(/[^a-z0-9]/g, '');
    const wa = t => rata(t).replace(/^62/, '0');
    const isi = { tl: o.lahir || '', lahir: +(o.lahir || '').slice(0, 4), alamat: o.alamat || '', nik: o.nik || '' };
    /* pasien lama bila namanya sama, dan NIK atau nomor WhatsApp-nya sama. Tanggal lahir beda berarti orang lain */
    const p = S.pasien.find(p => rata(p.nama) === rata(o.nama)
        && (o.nik && p.nik === o.nik || wa(p.wa) === wa(o.wa) && (!p.tl || !o.lahir || p.tl === o.lahir) || o.rm === p.rm && o.lahir && p.tl === o.lahir));
    if (!bayi(isi.tl) && S.pasien.some(x => x !== p && x.nik && x.nik === isi.nik && !bayi(x.tl)))
        isi.nik = '';
    if (!p)
        return baru(o.nama, o.wa, isi);
    if (!p.tl && isi.tl)
        Object.assign(p, { tl: isi.tl, lahir: isi.lahir });
    p.alamat ||= isi.alamat;
    p.nik ||= isi.nik;
    return p;
};

const dx = k => !k ? '' : boleh('dx') ? `${k} ${icd(k)?.[1] || ''}` : 'Hanya untuk akun klinik';
const telatT = () => S.kamar.flatMap((b, i) => (b.tugas || []).map((t, j) => ({ b, i, j, t }))).filter(x => !x.t[3] && x.t[2] < 0 && milikku(x.b));

/* pekerjaan yang menunggu, disaring menurut hak akses */
const APT = ['resep', 'jual', 'beli', 'titip', 'stok', 'online', 'konsul', 'kasir'];
const onU = o => !unitKu() || !o.unit || o.unit === unitKu();
/* faktur pembelian: sisa yang belum dibayar, dan yang jatuh tempo dalam 3 hari */
const sisaF = f => f.total - jum(f.bayar, b => b[1]) - jum(f.retur, r => r.nilai);
const dekatJt = f => sisaF(f) > 0 && hariLagi(f.jt) <= 3;
const sisaSetor = o => o.titip.laku - o.titip.setor;
const isiPo = x => x.isi.map(([o, q]) => `${Ob(o).n} × ${N(q)}`).join(', ');
const totPo = x => jum(x.isi, r => r[1] * r[2]);
const kapan = t => {
    const n = hariLagi(t);
    return n < 0 ? `lewat ${-n} hari` : n === 0 ? 'hari ini' : n === 1 ? 'besok' : `${n} hari lagi`;
};
const kapanJt = f => kapan(f.jt);
/* Admin dan Pemilik mengurus pegawai lain */
const kelola = () => punya('admin') || punya('pemilik');

const KERJA = () => {
    const r = [];
    const uk = unitKu();
    const k = (m, j, ket, w, aksi, a, v, x = {}) => boleh(m) && r.push({ m, j, ket, w, aksi, a, v, pr: !uk && (x.u >= 0) && APT.includes(m) ? 1 : 0, ...x });
    const A = kU();
    const dr = x => uk ? '' : Un(x.unit).n + ', ';
    telatT().forEach(({ b, i, j, t }) => k('ri', `${t[1]} untuk ${Pz(b.p).nama}`, dr(b) + b.n, `terlambat ${-t[2]} jam`, 'Buka', 'buka', 'ri', { u: 1e5 - t[2] }));
    A.filter(x => ['tunggu', 'periksa'].includes(x.st)).forEach(x => k('rj', `${x.no} ${Pz(x.p).nama}`, dr(x) + (Object.keys(x.hasil).length ? 'hasil lab sudah ada' : x.kel), x.st === 'periksa' ? 'sedang diperiksa' : lama(x.sejak), punya('dokter') ? x.st === 'periksa' ? 'Lanjut periksa' : 'Panggil' : 'Buka', 'keRj', x.id, { u: mnt(x.sejak) }));
    if (punya('dokter'))
        S.surat.filter(s => !s.st && milikku(s)).forEach(s => k('erm', `Surat sakit ${Pz(s.p).nama}`, `${s.h} hari, diajukan ${s.oleh}`, s.jam, 'Verifikasi', 'verifSurat', s.no, { u: 1 }));
    A.filter(x => x.st === 'lab').forEach(x => k('lab', `${x.no} ${Pz(x.p).nama}`, dr(x) + x.uji.map(u => UJI[u][0]).join(', '), lama(x.sejak), 'Isi hasil', 'buka', 'lab', { u: mnt(x.sejak) }));
    A.filter(x => x.st === 'obat').forEach(x => k('resep', `Resep ${x.no} ${Pz(x.p).nama}`, `${Un(x.unit).n}, ${x.jauh ? 'ditulis dari luar klinik, ' : ''}${x.resep.map(r => Ob(r[0]).n).join(', ')}`, lama(x.sejak), 'Siapkan', 'keResep', x.id, { u: mnt(x.sejak) }));
    A.filter(x => x.st === 'kasir').forEach(x => k('kasir', `Tagihan ${x.no} ${Pz(x.p).nama}`, dr(x) + rp(total(x)), lama(x.sejak), 'Terima', 'keKasir', x.id, { u: mnt(x.sejak) }));
    S.online.filter(o => o.kapan === 'Hari ini' && onU(o)).forEach(o => k('daftar', `Daftar online ${o.nama}`, (uk ? '' : (o.unit ? Un(o.unit).n : 'Klinik belum dipilih') + ', ') + o.kel, lama(o.t), uk || o.unit ? 'Konfirmasi' : 'Buka', uk || o.unit ? 'konfirmasi' : 'buka', uk || o.unit ? o.kode : 'daftar/online', { u: mnt(o.t) }));
    S.minta.filter(m => !m.st).forEach(m => k('stok', `Permintaan obat ${Un(m.unit).n}`, m.isi.map(([o, q]) => `${Ob(o).n} × ${q}`).join(', '), lama(m.t), 'Buka', 'buka', 'stok/klinik', { u: mnt(m.t) }));
    S.obrol.forEach(o => !o.isi.at(-1)[0] && k('konsul', `Pertanyaan ${namaO(o)}`, o.isi.at(-1)[1], lama(o.t), 'Jawab', 'keObrol', o.id, { u: mnt(o.t) }));
    S.pesan.filter(p => !p.st).forEach(p => k('online', `Pesanan ${p.id} ${p.nama}`, p.kirim, lama(p.t), 'Siapkan', 'buka', 'online/pesanan', { u: mnt(p.t) }));
    if (uk) {
        const l = tipisK(uk);
        const ada = S.minta.some(m => m.unit === uk && !m.st);
        if (l.length && !ada)
            k('obatk', `${l.length} obat klinik menipis`, l.map(o => Ob(o).n).join(', '), '', 'Minta', 'keMinta', uk, { u: -1 });
    }
    const t = perlu();
    if (t.length)
        k('beli', `${t.length} obat perlu dipesan`, t.map(o => o.n).join(', '), '', 'Pesan', 'buka', 'beli/perlu', { u: -1 });
    S.beli.filter(dekatJt).sort((a, b) => a.jt < b.jt ? -1 : 1).forEach(f => k('beli', `Faktur ${f.faktur} ${hariLagi(f.jt) < 0 ? 'lewat jatuh tempo' : 'jatuh tempo'}`, `${S.pemasok[f.pem].n}, ${rp(sisaF(f))}`, kapanJt(f), 'Buka', 'bukaFaktur', f.no, { u: -1.5 }));
    if (kelola())
        S.absen.filter(a => !a.cek).forEach(a => k('absensi', a.st === 'izin' ? `Izin ${S.peg[a.i].n}` : a.st === 'sakit' ? `${S.peg[a.i].n} sakit` : `Absen ${S.peg[a.i].n} di luar area`, a.ket ? `"${a.ket}"` : 'tanpa keterangan', a.m || tglId(a.tgl, pendekT), 'Periksa', 'buka', 'absensi/hari', { u: -1.2 }));
    const kp = tundaK();
    if (kp)
        k('kpi', `${kp} hasil KPI menunggu diperiksa`, S.peg.filter(p => p.kpi.some(x => !x.st)).map(p => p.n).join(', '), '', 'Periksa', 'buka', 'kpi', { u: -1.3 });
    const g = S.peg.filter(p => !sudahG(p));
    if (g.length)
        k('gaji', `${g.length} gaji bulan ini belum dibayar`, rp(jum(g, p => slip(p).bersih)), '', 'Buka', 'buka', 'gaji', { u: -2 });
    const d = tenggatAkre();
    if (d.length)
        k('akreditasi', d.length > 1 ? `${d.length} tugas akreditasi mendekati tenggat` : 'Satu tugas akreditasi mendekati tenggat', d.slice(0, 2).map(x => x.n).join(', '), kapan(d[0].tg), 'Buka', 'buka', 'akreditasi', { u: -3 });
    return r.sort((a, b) => b.pr - a.pr || b.u - a.u);
};
