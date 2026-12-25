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

$('klinik').innerHTML = U4.map(u => `<label for="kl-${u}"><input type="radio" name="klinik" id="kl-${u}" value="${u}">${UNIT[u].s}</label>`).join('');

const klinikKini = () => document.querySelector('[name=klinik]:checked')?.value || '';

function pilihKlinik() {
    const u = UNIT[klinikKini()];
    gambarDokter();
    tulis('t-klinik', u?.n, 'Belum dipilih');
    /* kalender Klinik Anak langsung membuka tahun-tahun terakhir */
    $('lahir').dataset.awal = klinikKini() === 'anak' ? new Date().getFullYear() : 1990;
    if (!$('tiket').classList.contains('jadi'))
        $('huruf').textContent = (u?.h || 'A') + '-';
    pesan('salah-klinik');
}

$('klinik').onchange = pilihKlinik;

const pilihHari = () => ubah($('t-hari'), panjang(tgl[document.querySelector('[name=hari]:checked').value]));
pilihHari();
$('hari').onchange = () => {
    pilihHari();
    gambarDokter();
};

$('nama').oninput = e => {
    tulis('t-nama', e.target.value.trim(), 'Nama Anda');
    pesan('salah-nama');
};

for (const x of ['lahir', 'alamat', 'wa', 'nik', 'rm'])
    $(x).oninput = () => pesan('salah-' + x);

const isianDaftar = () => document.querySelectorAll('#form-daftar input,#form-daftar select');

const daftarSaya = () => gudang.daftar('daftar');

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
        /* tombolnya ada di bawah formulir, sedangkan antreannya di atas */
        if (map.getBoundingClientRect().top < 0)
            map.scrollIntoView({ behavior: tenang ? 'auto' : 'smooth' });
        return;
    }
    const u = klinikKini();
    const n = $('nama').value.trim();
    const w = $('wa').value.replace(/\D/g, '');
    const lahir = tanggalDari($('lahir').value);
    const al = $('alamat').value.trim();
    const nik = $('nik').value.replace(/\D/g, '');
    const rm = $('rm').value.replace(/\D/g, '');
    /* jadwal bisa berubah selama formulirnya terbuka, jadi dokternya diperiksa lagi */
    const dulu = dokterDipilih;
    gambarDokter();
    const beda = dulu && dokterDipilih && dulu.id !== dokterDipilih.id;
    const adaD = u && dokterAda();
    /* [pesan, benar, isi pesan, kotak yang dituju] sesuai urutan di formulir */
    const cek = [
        ['klinik', u, 'Pilih klinik yang ingin Anda datangi.', 'kl-' + U4[0]],
        ['dokter', !u || dokterDipilih && !beda, beda ? 'Jadwal dokternya baru saja berubah. Periksa lagi, lalu kirim.' : adaD?.length ? 'Pilih dokternya.' : 'Pilih tanggal yang ada dokternya.', adaD?.length > 1 ? 'dr-' + adaD[0].id : 'hari1'],
        ['rm', !$('rm').value.trim() || rm.length > 0 && rm.length < 7, 'Nomor rekam medis paling banyak 6 angka, atau kosongkan.', 'rm'],
        ['nik', nikSah(nik), $('nik').value.trim() ? 'NIK harus 16 angka.' : 'Isi NIK pasien.', 'nik'],
        ['nama', n.length > 2, 'Isi nama lengkap pasien.', 'nama'],
        ['wa', waSah(w), 'Isi nomor yang diawali 08.', 'wa'],
        ['lahir', lahir, $('lahir').value.trim() ? 'Periksa lagi, misalnya 17 Agustus 1990.' : 'Pilih tanggal lahir pasien.', 'lahir'],
        ['alamat', al.length > 4, 'Isi alamat pasien.', 'alamat']
    ];
    for (const [id, ok, isi] of cek)
        pesan('salah-' + id, ok ? '' : isi);
    const salah = cek.find(x => !x[1]);
    if (salah)
        return $(salah[3]).focus();
    const l = daftarSaya();
    const a = antrean();
    const ada = k => k === 'KD-4821' || l.some(x => x.kode === k) || a && (a.online.includes(k) || a.kunj.some(x => x.kode === k));
    const kode = kodeAcak('KD-', ada);
    milik = {
        kode,
        unit: u,
        dok: dokterDipilih.n,
        rm: rm && rm.padStart(6, '0'),
        nama: n,
        lahir,
        alamat: al,
        wa: w,
        nik,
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
        setTimeout(() => nomor(UNIT[u].h + '-07'), tenang ? 0 : 700);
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
    for (const e of isianDaftar())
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
    $('kl-' + U4[0]).focus();
};

function kosongkan() {
    gudang.tulis('saya', '');
    milik = null;
    terdaftar = false;
    for (const e of isianDaftar()) {
        e.disabled = false;
        if (e.type !== 'radio')
            e.value = '';
    }
    $('kode').value = '';
    $('hari0').checked = true;
    pilihHari();
    for (const e of document.querySelectorAll('[name=klinik]'))
        e.checked = false;
    tulis('t-nama', '', 'Nama Anda');
    tulis('t-kode', '', 'Muncul di sini');
    $('tiket').classList.remove('jadi');
    $('bacakan').textContent = '';
    pilihKlinik();
    for (const d of ['d1', 'd2'])
        $(d).style.setProperty('--n', 0);
    ubah($('status'), 'Nomor antrean');
    ubah($('kirim').firstElementChild, 'Daftar berobat');
    $('lagi').hidden = true;
    $('ket-daftar').hidden = false;
}

/* link dan kode QR tiap klinik: ?klinik=anak langsung memilih Klinik Anak */
{
    const u = new URLSearchParams(location.search).get('klinik');
    if (UNIT[u]) {
        $('kl-' + u).checked = true;
        pilihKlinik();
    }
}
