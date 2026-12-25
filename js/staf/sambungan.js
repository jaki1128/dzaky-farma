/* Sambungan halaman staf dengan halaman pasien lewat penyimpanan browser.
   Dari pasien : daftar (pendaftaran), pesanan (beli obat), tanya (tanya apoteker), nilai (penilaian)
   Dari staf   : antre (nomor antrean), jadwal (dokter yang praktik), apotek (barang yang dijual, tahap pesanan, balasan apoteker) */

/* naikkan bila susunan data contoh berubah, supaya simpanan lama tidak dipakai */
const VERSI = 4;

const SENDIRI = ['pakai', 'hal', 'tab', 'panel', 'd', 'pil', 'lipat', 'kios'];

const bersama = () => {
    const b = { ...S };
    SENDIRI.forEach(k => delete b[k]);
    return b;
};

let terakhir = '';
let tunda = 0;

function simpanBrowser() {
    clearTimeout(tunda);
    const j = JSON.stringify(bersama());
    try {
        sessionStorage.setItem('dzaky.layar', JSON.stringify({ pakai: S.pakai, tab: S.tab, lipat: S.lipat }));
    }
    catch {
    }
    if (j === terakhir)
        return;
    terakhir = j;
    gudang.tulis('staf', { v: VERSI, t: Date.now(), b: JSON.parse(j) });
    const u = S.kunj.filter(k => !k.jauh && !k.ranap).sort((a, b) => a.no < b.no ? -1 : 1);
    const layani = {};
    for (const x of U4) {
        const a = u.filter(k => k.unit === x);
        layani[UNIT[x].h] = (a.find(k => k.st === 'periksa') || a.filter(k => k.st !== 'tunggu').at(-1))?.no || UNIT[x].h + '-00';
    }
    gudang.tulis('antre', {
        hari: isoTgl(),
        layani,
        kunj: u.map(k => ({ no: k.no, st: k.st, kode: k.kode || '' })),
        online: S.online.map(o => o.kode)
    });
    gudang.tulis('jadwal', S.dok.map(({ id, u, n, jad }) => ({ id, u, n, jad })));
    gudang.tulis('apotek', {
        barang: S.obat.filter(o => o.toko && bebasJual(o) && o.stok > 0).map(({ id, n, kat, g, s, h, stok }) => ({ id, n, kat, g, s, h, stok })),
        pesan: Object.fromEntries(S.pesan.map(p => [p.id, p.st])),
        obrol: Object.fromEntries(S.obrol.filter(o => !o.p).map(o => [o.id, o.isi]))
    });
}

/* ambil kiriman pasien yang belum pernah masuk; tiap kiriman punya id sendiri */
const kiriman = (kunci, sah) => gudang.daftar(kunci).filter(r => {
    if (!r || S.terima.includes(r.id || r.kode) || !sah(r))
        return false;
    S.terima.push(r.id || r.kode);
    return true;
});

const teks = (t, n) => String(t ?? '').trim().slice(0, n);

function ambilDaftar() {
    S.terima ||= [];
    const l = kiriman('daftar', r => /^KD-\d{4}$/.test(r.kode) && r.nama && r.tgl >= isoTgl());
    for (const r of l)
        S.online.unshift({
            kode: r.kode,
            unit: UNIT[r.unit] ? r.unit : '',
            nama: teks(r.nama, 60),
            lahir: isoLahir(...uraiLahir(r.lahir)),
            alamat: teks(r.alamat, 200),
            wa: teks(r.wa, 20),
            nik: nikSah(r.nik) ? r.nik : '',
            rm: /^\d{6}$/.test(r.rm) ? r.rm : '',
            dok: S.dok.find(d => d.u === r.unit && d.n === r.dok)?.n || '',
            kel: '',
            tgl: r.tgl,
            t: +r.t || Date.now(),
            kapan: ''
        });
    for (const o of S.online)
        if (o.tgl)
            o.kapan = o.tgl <= isoTgl()
                ? 'Hari ini'
                : o.tgl === isoTgl(1)
                    ? 'Besok'
                    : new Date(o.tgl + 'T12:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
    return l.map(r => ({ unit: r.unit, kabar: `Pendaftaran baru: ${r.nama}${UNIT[r.unit] ? ', ' + UNIT[r.unit].n : ''}` }));
}

function ambilPesanan() {
    S.terima ||= [];
    const boleh = i => {
        const o = Array.isArray(i) && Ob(i[0]);
        return o && o.toko && bebasJual(o) && Number.isInteger(i[1]) && i[1] > 0 && i[1] <= 500;
    };
    const l = kiriman('pesanan', r => /^ON-\d{4}$/.test(r.id) && r.nama && Array.isArray(r.isi) && r.isi.length && r.isi.every(boleh));
    for (const r of l)
        S.pesan.unshift({
            id: r.id,
            nama: teks(r.nama, 60),
            wa: teks(r.wa, 20),
            alamat: teks(r.alamat, 200),
            isi: r.isi.map(([o, q]) => [o, q]),
            st: 0,
            kirim: r.antar ? 'Diantar' : 'Ambil di apotek',
            t: +r.t || Date.now()
        });
    return l.map(r => ({ kabar: `Pesanan baru: ${r.nama}` }));
}

function ambilTanya() {
    S.terima ||= [];
    const l = kiriman('tanya', r => /^TA-\d{4}$/.test(r.obrol) && r.id && r.nama && teks(r.teks, 1));
    for (const r of l) {
        let o = S.obrol.find(x => x.id === r.obrol);
        if (!o)
            S.obrol.unshift(o = { id: r.obrol, nama: teks(r.nama, 60), wa: teks(r.wa, 20), isi: [] });
        o.isi.push([0, teks(r.teks, 600)]);
        o.t = +r.t || Date.now();
    }
    return l.map(r => ({ kabar: `Pertanyaan baru: ${r.nama}` }));
}

function ambilNilai() {
    S.terima ||= [];
    const l = kiriman('nilai', r => r.id && Array.isArray(r.nilai) && r.nilai.length === 3 && r.nilai.every(x => Number.isInteger(x) && x >= 1 && x <= 5));
    for (const r of l)
        S.survei.unshift([...r.nilai, teks(r.saran, 400)]);
    return l.map(() => ({ kabar: 'Ada penilaian baru dari pasien.' }));
}

/* kunci penyimpanan, menu yang diberi tahu, cara mengambil */
const MASUK = {
    'dzaky.daftar': ['daftar', ambilDaftar],
    'dzaky.pesanan': ['online', ambilPesanan],
    'dzaky.tanya': ['konsul', ambilTanya],
    'dzaky.nilai': ['survey', ambilNilai]
};

const ambilSemua = () => Object.values(MASUK).forEach(x => x[1]());

function muatBrowser() {
    const s = gudang.baca('staf');
    if (s?.v === VERSI && s.b?.noU && s.b.akre?.dok && Date.now() - s.t < 108e5)
        Object.assign(S, s.b);
    try {
        const l = JSON.parse(sessionStorage.getItem('dzaky.layar'));
        if (l && S.akun.some(a => a.id === l.pakai && a.aktif))
            Object.assign(S, l);
    }
    catch {
    }
}

addEventListener('storage', e => {
    if (!siap)
        return;
    const m = MASUK[e.key];
    if (m) {
        const l = m[1]();
        if (l.length) {
            gambar();
            const r = aku() && boleh(m[0]) && l.find(onU);
            r && kabar(r.kabar);
        }
    }
    else if (e.key === 'dzaky.staf') {
        const s = gudang.baca('staf');
        if (s?.v === VERSI && s.b?.noU) {
            Object.assign(S, s.b);
            dariTab = true;
            terakhir = JSON.stringify(bersama());
            gambar();
        }
    }
});

addEventListener('pagehide', () => siap && simpanBrowser());

addEventListener('pageshow', e => {
    if (e.persisted) {
        muatBrowser();
        ambilSemua();
        gambar();
    }
});

const ulangAwal = A.ulang;

A.ulang = v => {
    ['daftar', 'pesanan', 'tanya', 'nilai'].forEach(k => gudang.tulis(k, []));
    ulangAwal(v);
};
