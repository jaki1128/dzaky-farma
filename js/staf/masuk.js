/* Layar masuk staf */

const tugasAkun = id => {
    const s = S.pakai;
    S.pakai = id;
    const n = KERJA().filter(x => x.u >= 0).length;
    S.pakai = s;
    return n;
};

const peran = a => a.g.map(namaG).map(E).join(' dan ');

const tombolM = (a, k) => {
    const n = k ? tugasAkun(a.id) : 0;
    /* klinik dengan dua dokter punya dua akun, jadi nama dokternya ikut ditulis */
    const siapa = k && S.akun.filter(x => x.aktif && x.unit === a.unit).length > 1 ? `<small>${E(a.n)}</small>` : '';
    return `<li><button type="button" data-a="masuk" data-v="${a.id}"><b>${k ? Un(a.unit).n : peran(a)}${siapa}</b><span>${k ? (n ? n + ' menunggu' : 'Tidak ada antrean') : a.n === peran0(a) ? '' : E(a.n)}</span></button></li>`;
};

let diApotek = false;

const tampilAkun = () => {
    $('judulM').textContent = diApotek ? 'Apotek' : 'Masuk staf';
    $('balikM').hidden = $('pilihan').hidden = !diApotek;
    $('tempat').hidden = diApotek;
};

const gantiAkun = v => {
    diApotek = v;
    tampilAkun();
    main($(v ? 'pilihan' : 'tempat'), { opacity: [0, 1], transform: [`translateX(${v ? 28 : -28}px)`, 'none'] }, { duration: 300 });
    (v ? $('pilihan').querySelector('button') : $('keApotek')).focus({ preventScroll: true, focusVisible: false });
    return false;
};

A.keApotek = () => gantiAkun(true);
A.keTempat = () => gantiAkun(false);

function gambarMasuk() {
    document.title = 'Masuk staf | Dzaky Farma';
    const l = S.akun.filter(a => a.aktif && a.g.length);
    const ap = l.filter(a => !a.unit);
    $('jumlahA').textContent = ap.length + ' akun';
    $('pilihan').innerHTML = ap.map(a => tombolM(a)).join('');
    $('pilihanK').innerHTML = l.filter(a => a.unit).sort((a, b) => U4.indexOf(a.unit) - U4.indexOf(b.unit)).map(a => tombolM(a, 1)).join('');
    tampilAkun();
}

document.addEventListener('keydown', e => {
    if (aku() || !/^Arrow(Up|Down)$/.test(e.key))
        return;
    e.preventDefault();
    const b = [...document.querySelectorAll('#keApotek,#masuk li button')].filter(x => x.offsetParent);
    const i = b.indexOf(document.activeElement);
    b[i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus();
});
