/* Formulir pendaftaran dan sambungan ke halaman staf */

for (const d of ['d1', 'd2'])
    $(d).firstElementChild.innerHTML = Array.from({ length: 10 }, (_, n) => `<i>${n}</i>`).join('');

const tgl = [0, 1, 2].map(i => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
});

const pendek = d => d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
const panjang = d => d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });

$('hari').innerHTML = tgl.map((d, i) => `<label for="hari${i}"><input type="radio" name="hari" id="hari${i}" value="${i}"${i ? '' : ' checked'}>${i ? i === 1 ? 'Besok' : pendek(d) : 'Hari ini'}</label>`)
    .join('');

const tulis = (id, v, kosong) => {
    const e = $(id);
    e.textContent = v || kosong;
    e.classList.toggle('kosong', !v);
};

const pilihHari = () => ubah($('t-hari'), panjang(tgl[document.querySelector('[name=hari]:checked').value]));
pilihHari();
$('hari').onchange = pilihHari;

$('nama').oninput = e => {
    tulis('t-nama', e.target.value.trim(), 'Nama Anda');
    pesan('salah-nama');
};

$('wa').oninput = () => pesan('salah-wa');

/* tersambung dengan halaman staf lewat penyimpanan browser; nanti diganti basis data */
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
            return true;
        }
        catch {
            return false;
        }
    }
};

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const daftarSaya = () => {
    const l = gudang.baca('daftar');
    return Array.isArray(l) ? l : [];
};

const antrean = () => {
    const a = gudang.baca('antre');
    return a && a.hari === iso(new Date()) && Array.isArray(a.kunj) ? a : null;
};

let terdaftar = false;
let milik = null;
let dilihat = '';

$('form-daftar').onsubmit = e => {
    e.preventDefault();
    if (terdaftar) {
        pilih(1);
        lihat($('kode').value);
        return;
    }
    const n = $('nama').value.trim();
    const w = $('wa').value.replace(/\D/g, '');
    const okN = n.length > 2;
    const okW = /^(08|628)\d{7,11}$/.test(w);
    pesan('salah-nama', okN ? '' : 'Isi nama lengkap Anda.');
    pesan('salah-wa', okW ? '' : 'Isi nomor yang diawali 08, misalnya 0812 3456 7890.');
    if (!okN)
        return $('nama').focus();
    if (!okW)
        return $('wa').focus();
    const l = daftarSaya();
    const a = antrean();
    const ada = k => k === 'KD-4821' || l.some(x => x.kode === k) || a && (a.online.includes(k) || a.kunj.some(x => x.kode === k));
    let kode;
    do
        kode = 'KD-' + (1000 + Math.floor(Math.random() * 9000));
    while (ada(kode));
    milik = {
        kode,
        nama: n,
        wa: w,
        tgl: iso(tgl[document.querySelector('[name=hari]:checked').value]),
        t: Date.now()
    };
    l.push(milik);
    const tersimpan = gudang.tulis('daftar', l);
    gudang.tulis('saya', kode);
    catat(n, kode);
    if (tersimpan)
        segarkan();
    else {
        ubah($('status'), 'Menunggu konfirmasi loket');
        setTimeout(nomor, tenang ? 0 : 700);
    }
};

function catat(n, kode) {
    terdaftar = true;
    document.querySelectorAll('[data-nama]').forEach(e => e.textContent = n);
    tulis('t-nama', n, '');
    tulis('t-kode', kode);
    $('kode').value = kode;
    ubah($('kirim').firstElementChild, 'Cek antrean saya');
    $('lagi').hidden = false;
    $('ket-daftar').hidden = true;
    for (const e of document.querySelectorAll('#nama,#wa,[name=hari]'))
        e.disabled = true;
}

function nomor(no = 'A-07') {
    $('huruf').textContent = no.slice(0, 2);
    const a = no.slice(2).padStart(2, '0').slice(-2);
    ubah($('status'), 'Nomor antrean Anda');
    $('tiket').classList.add('jadi');
    $('d1').style.setProperty('--n', +a[0]);
    $('d2').style.setProperty('--n', +a[1]);
    $('bacakan').textContent = no;
}

$('lagi').onclick = () => {
    kosongkan();
    $('nama').focus();
};

function kosongkan() {
    gudang.tulis('saya', '');
    milik = null;
    terdaftar = false;
    for (const e of document.querySelectorAll('#nama,#wa,[name=hari]'))
        e.disabled = false;
    $('nama').value = $('wa').value = $('kode').value = '';
    $('hari0').checked = true;
    pilihHari();
    tulis('t-nama', '', 'Nama Anda');
    tulis('t-kode', '', 'Muncul di sini');
    $('tiket').classList.remove('jadi');
    $('bacakan').textContent = '';
    $('huruf').textContent = 'A-';
    for (const d of ['d1', 'd2'])
        $(d).style.setProperty('--n', 0);
    ubah($('status'), 'Nomor antrean');
    ubah($('kirim').firstElementChild, 'Daftar berobat');
    $('lagi').hidden = true;
    $('ket-daftar').hidden = false;
}
