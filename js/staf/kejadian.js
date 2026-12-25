/* Kejadian: klik, ketik, dan tombol papan ketik */

const IKAT = {
    vital: (v, k, f) => {
        Kj(k).v[f] = v;
    },
    kunj: (v, k, f) => {
        Kj(k)[f] = v;
    },
    akun: (v, i, f) => {
        S.akun.find(a => a.id === +i)[f] = v;
    },
    resep: (v, k, i, f) => {
        Kj(k).resep[i][+f] = f === '1' ? Math.max(1, parseInt(v) || 1) : v;
    },
    pasien: (v, i, f) => {
        const p = Pz(i);
        p[f] = f === 'alergi' ? (v ? [v] : []) : v;
    }
};

document.addEventListener('click', e => {
    const m = e.target.closest('#samping nav a[href]');
    const b = e.target.closest('[data-a]');
    if (b) {
        if (b.tagName === 'A')
            e.preventDefault();
        if (b.closest('#pencari'))
            $('pencari').close();
        const r = A[b.dataset.a]?.(b.dataset.v, b);
        if (r !== false)
            gambar();
    }
    else if (m) {
        e.preventDefault();
        buka(m.hash.slice(1));
    }
});

document.addEventListener('toggle', e => {
    const j = e.target.dataset?.j;
    if (j) {
        S.lipat[j] = !e.target.open;
        simpan();
    }
}, true);

/* uang yang diketik langsung diberi titik: 1500000 menjadi 1.500.000 */
const titikRibuan = t => {
    const dariKanan = t.value.slice(t.selectionStart).replace(/\D/g, '').length;
    const a = t.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    t.value = a ? N(+a) : '';
    let i = t.value.length;
    for (let n = dariKanan; n && i; i--)
        if (/\d/.test(t.value[i - 1]))
            n--;
    t.setSelectionRange(i, i);
};

document.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.rupiah)
        titikRibuan(t);
    const v = t.type === 'checkbox' ? t.checked : t.value;
    if (t.id === 'kata') {
        pilihC = 0;
        gambarCari();
        return;
    }
    if (t.dataset.b) {
        const [f, ...a] = t.dataset.b.split(':');
        IKAT[f](v, ...a);
        t.tagName === 'SELECT' || t.dataset.live ? gambar() : simpan();
        return;
    }
    const k = t.dataset.d;
    if (!k)
        return;
    S.d[k] = v;
    (t.dataset.live || t.tagName === 'SELECT' || /checkbox|radio|date/.test(t.type)) ? gambar() : simpan();
});

document.addEventListener('keydown', e => {
    const t = e.target;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && aku()) {
        e.preventDefault();
        A.cari();
        return;
    }
    if (t.id === 'kata') {
        const l = temu(t.value);
        if (/^Arrow(Up|Down)$/.test(e.key)) {
            e.preventDefault();
            pilihC = (pilihC + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % Math.max(1, l.length);
            gambarCari();
        }
        else if (e.key === 'Enter')
            $('temuan').querySelector('.kini')?.click();
        return;
    }
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
        if (document.body.classList.contains('laci'))
            document.body.classList.remove('laci');
        else if (S.panel) {
            A.tutupPanel();
            gambar();
        }
    }
    if ((e.key === 'Enter' || e.key === ' ') && t.matches?.('tr.bisa')) {
        e.preventDefault();
        t.click();
    }
    if (t.getAttribute?.('role') === 'tab' && /^Arrow(Left|Right)$/.test(e.key)) {
        const l = HAL[S.hal].tab();
        const i = l.findIndex(x => x[0] === T());
        S.tab[S.hal] = l[(i + (e.key === 'ArrowRight' ? 1 : l.length - 1)) % l.length][0];
        S.panel = null;
        gambar();
        $('t-' + T()).focus();
    }
});

addEventListener('popstate', () => {
    const h = location.hash.slice(1);
    if (aku() && NM[h]) {
        if (!boleh(h))
            kabar(`${peran0(aku())} tidak punya akses ke ${NM[h]}.`);
        S.hal = h;
        S.panel = null;
        gambar();
    }
});

$('sebagai').onchange = e => {
    S.pakai = +e.target.value;
    S.panel = null;
    const h = S.hal;
    gambar();
    const g = peran0(aku());
    kabar(h === S.hal ? `Sekarang dilihat sebagai ${g}.` : `${g} tidak punya menu ${NM[h]}, jadi kembali ke Home.`);
};

$('buka').onclick = () => {
    document.body.classList.add('laci');
    $('samping').querySelector('button').focus();
};

$('tutup').onclick = () => document.body.classList.remove('laci');

$('pencari').addEventListener('click', e => {
    if (e.target === $('pencari'))
        $('pencari').close();
});

let siap = false;

function simpan() {
    if (!siap)
        return;
    clearTimeout(tunda);
    tunda = setTimeout(simpanBrowser, 150);
}

const HAL = {};
const A = {};
const PANEL = {};
/* awalan kunci isian yang ada di panel rincian */
const PANEL_ISI = /^(p\d+\.|ps\.|bf\.|rf\.|kel\.|ml\.|m\.|rj|ob\d+\.|tr\d+\.|tb\.|pg\.|ep\.|dok\.|kp\.|ab\.|iz\.|cr\.|sj\.|dk\.|rt\.|pj\.|kf\.)/;

A.masuk = i => {
    S.pakai = +i;
    document.body.classList.add('baruMasuk');
    setTimeout(() => document.body.classList.remove('baruMasuk'), 1200);
    if (!boleh(S.hal))
        S.hal = 'home';
    alamat('#' + S.hal);
};

A.keluar = () => {
    S.pakai = null;
    S.hal = 'home';
    S.panel = null;
    alamat(location.pathname + location.search);
    document.body.classList.remove('laci');
};

A.tab = v => {
    S.tab[S.hal] = v;
    S.panel = null;
};

A.buka = v => {
    const [h, t] = v.split('/');
    buka(h, t);
    return false;
};

A.tutup = () => {
    $('dialog').close();
    return false;
};

A.cetak = () => {
    print();
    return false;
};

A.set = v => {
    const i = v.indexOf('=');
    S.d[v.slice(0, i)] = v.slice(i + 1);
};

A.panel = v => {
    const i = v.indexOf('/');
    const p = { j: v.slice(0, i), v: v.slice(i + 1) };
    /* panel lain dibuka: isian panel sebelumnya yang belum disimpan dilupakan */
    if (p.j !== S.panel?.j || p.v !== S.panel?.v)
        Object.keys(S.d).filter(k => PANEL_ISI.test(k)).forEach(k => delete S.d[k]);
    S.panel = p;
};

A.tutupPanel = () => {
    const p = S.panel;
    S.panel = null;
    if (p)
        setTimeout(() => document.getElementById(`r-panel-${(p.j + '/' + p.v).replace(/\W/g, '-')}`)?.focus({ preventScroll: true }));
};

A.cari = () => {
    document.body.classList.remove('laci');
    $('kata').value = '';
    pilihC = 0;
    gambarCari();
    $('pencari').showModal();
    $('kata').focus();
    return false;
};

A.keRj = v => {
    S.pil.rj = +v;
    const k = Kj(v);
    if (punya('dokter') && k.st === 'tunggu')
        mulaiPeriksa(k);
    buka('rj');
    return false;
};

A.keResep = v => {
    S.pil.resep = +v;
    buka('resep', 'masuk');
    return false;
};

A.keKasir = v => {
    S.pil.kasir = +v;
    buka('kasir');
    return false;
};

A.keObrol = v => {
    S.pil.obrol = v;
    buka('konsul');
    return false;
};

A.keStok = v => {
    S.d.sar = v;
    buka('stok', 'stok');
    return false;
};

A.keObat = v => {
    S.d.sar = 'semua';
    S.d.stokq = '';
    S.tab.stok = 'stok';
    S.hal = 'stok';
    alamat('#stok', 1);
    S.panel = { j: 'obat', v };
};

A.keErm = v => {
    bukaPasien(+v);
    buka('erm', 'riwayat');
    return false;
};
