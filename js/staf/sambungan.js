/* Sambungan dengan halaman depan lewat penyimpanan browser.
   dzaky.daftar : pendaftaran yang diisi pasien di halaman depan */

const gudang = {
    baca(k) {
        try {
            return JSON.parse(localStorage.getItem('dzaky.' + k));
        }
        catch {
            return null;
        }
    },
    tulis(k, v) {
        try {
            localStorage.setItem('dzaky.' + k, JSON.stringify(v));
        }
        catch {
        }
    }
};

const isoTgl = (o = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + o);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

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
    gudang.tulis('staf', { t: Date.now(), b: JSON.parse(j) });
    const u = [...S.kunj].sort((a, b) => a.no < b.no ? -1 : 1);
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
}

function ambilDaftar() {
    const l = gudang.baca('daftar');
    S.terima = S.terima || [];
    let baruMasuk = null;
    if (Array.isArray(l))
        for (const r of l) {
            if (!r || !/^KD-\d{4}$/.test(r.kode) || !r.nama || r.tgl < isoTgl() || S.terima.includes(r.kode))
                continue;
            S.terima.push(r.kode);
            S.online.unshift({
                kode: r.kode,
                nama: String(r.nama).slice(0, 60),
                wa: String(r.wa).slice(0, 20),
                kel: 'Belum diisi',
                tgl: r.tgl,
                t: +r.t || Date.now(),
                kapan: ''
            });
            baruMasuk = r;
        }
    for (const o of S.online)
        if (o.tgl)
            o.kapan = o.tgl <= isoTgl()
                ? 'Hari ini'
                : o.tgl === isoTgl(1)
                    ? 'Besok'
                    : new Date(o.tgl + 'T12:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
    return baruMasuk;
}

function muatBrowser() {
    const s = gudang.baca('staf');
    if (s?.b?.noU && s.b.shift && Date.now() - s.t < 108e5)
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
    if (e.key === 'dzaky.daftar') {
        const r = ambilDaftar();
        if (r) {
            gambar();
            aku() && boleh('daftar') && kabar(`Pendaftaran online baru: ${r.nama}`);
        }
    }
    else if (e.key === 'dzaky.staf') {
        const s = gudang.baca('staf');
        if (s?.b?.noU) {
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
        ambilDaftar();
        gambar();
    }
});

const ulangAwal = A.ulang;

A.ulang = v => {
    gudang.tulis('daftar', []);
    ulangAwal(v);
};
