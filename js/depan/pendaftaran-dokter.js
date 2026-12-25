/* Dokter yang praktik pada klinik dan tanggal yang dipilih pasien. Jadwalnya diatur staf di menu Shift dan jadwal */

const daftarDokter = () => {
    const sah = d => d && UNIT[d.u] && typeof d.n === 'string' && d.jad && Object.values(d.jad).every(j => Array.isArray(j) && j.length === 2);
    const l = gudang.daftar('jadwal').filter(sah);
    return l.length ? l : DOKTER;
};

const tglKunjungan = () => iso(tgl[document.querySelector('[name=hari]:checked').value]);

/* yang jam praktiknya hari ini sudah lewat tidak ikut ditawarkan */
const dokterAda = () => {
    const t = tglKunjungan();
    const l = dokterHari(daftarDokter(), klinikKini(), t);
    const jam = new Date().toTimeString().slice(0, 5).replace(':', '.');
    return t > iso(new Date()) ? l : l.filter(d => jam < d.jad[new Date().getDay()][1]);
};

let dokterDipilih = null;

function gambarDokter() {
    const u = klinikKini();
    const l = u ? dokterAda() : [];
    dokterDipilih = l.find(d => d.id === dokterDipilih?.id) || (l.length === 1 ? l[0] : null);
    const baris = (d, isi) => {
        const b = document.createElement(isi ? 'label' : 'p');
        const n = document.createElement('b');
        const j = document.createElement('span');
        n.textContent = d.n;
        j.textContent = 'Praktik ' + jamDokter(d, tglKunjungan());
        if (isi)
            b.append(isi);
        b.append(n, j);
        return b;
    };
    $('dokter').replaceChildren(...l.map(d => {
        if (l.length === 1)
            return baris(d);
        const r = Object.assign(document.createElement('input'), { type: 'radio', name: 'dokter', id: 'dr-' + d.id, value: d.id, checked: d === dokterDipilih });
        return baris(d, r);
    }));
    if (!l.length)
        $('dokter').textContent = !u ? 'Pilih klinik untuk melihat dokternya.' : dokterHari(daftarDokter(), u, tglKunjungan()).length ? 'Jam praktik hari ini sudah selesai. Pilih tanggal lain.' : 'Tidak ada dokter yang praktik di tanggal ini. Pilih tanggal lain.';
    tulisDokter();
    $('catatan-bpjs').hidden = !UNIT[u]?.bpjs;
}

function tulisDokter() {
    tulis('t-dokter', dokterDipilih?.n, klinikKini() ? 'Belum dipilih' : 'Mengikuti klinik');
    pesan('salah-dokter');
}

$('dokter').onchange = e => {
    dokterDipilih = daftarDokter().find(d => d.id === +e.target.value);
    tulisDokter();
};

$('jkn-android').href = MOBILE_JKN.android;
$('jkn-iphone').href = MOBILE_JKN.iphone;
