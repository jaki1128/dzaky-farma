/* Papan antrean: keadaan sebenarnya dari halaman staf */

let putar;
const rel = $('rel').children;
const deret = $('deret');

deret.innerHTML = [5, 6, 7, 8, 9, 10].map(n => `<span${n === 7 ? ' class="saya"' : ''}><svg><use href="#hex"/></svg><b>A-${n < 10 ? '0' : ''}${n}</b></span>`)
    .join('');

const token = [...deret.children];
token[0].classList.add('dulu');

function papan(no, layani, st, sisa, kabar) {
    const n = +no.slice(2);
    const L = +layani.slice(2);
    const aw = Math.max(1, n - 2);
    $('papan').classList.add('ada');
    $('papan').classList.remove('nanti');
    $('punya').textContent = no;
    ubah($('layani'), layani);
    deret.style.setProperty('--k', Math.max(0, Math.min(n - aw, L - aw)));
    token.forEach((e, i) => {
        e.lastElementChild.textContent = no.slice(0, 2) + String(aw + i).padStart(2, '0');
        e.classList.toggle('saya', aw + i === n);
        e.classList.toggle('dulu', aw + i === L && L !== n);
    });
    const s = { tunggu: 0, periksa: 1, lab: 1, obat: 2, kasir: 3, selesai: 4 }[st];
    [...rel].forEach((l, i) => l.className = i < s || !i ? 'lewat' : i === s ? 'kini' : '');
    $('rel').style.setProperty('--p', s ? Math.min(3, s) / 3 : sisa > 1 ? .1 : .22);
    ubah($('kabar'), kabar);
    $('nilai').hidden = st !== 'selesai';
}

const kataTunggu = s => s > 1
    ? `${s} orang lagi sebelum Anda. Masih sempat bersiap di rumah.`
    : s
        ? 'Tinggal 1 orang lagi. Silakan berangkat ke klinik.'
        : 'Setelah ini giliran Anda. Silakan tunggu di depan ruang periksa.';

const kataSt = {
    periksa: 'Giliran Anda. Silakan masuk ke ruang periksa.',
    lab: 'Menunggu hasil laboratorium. Dokter akan memanggil Anda lagi.',
    obat: 'Pemeriksaan selesai. Obat Anda sedang disiapkan apoteker.',
    kasir: 'Silakan ke kasir untuk membayar.',
    selesai: 'Kunjungan selesai. Semoga lekas sehat.'
};

function posisi(n) {
    papan('A-07', 'A-0' + n, n < 7 ? 'tunggu' : 'periksa', 7 - n, n < 7 ? kataTunggu(7 - n) : kataSt.periksa);
}

function belum(kabar, u) {
    const h = UNIT[u]?.h || 'A';
    $('papan').classList.remove('ada');
    $('papan').classList.add('nanti');
    $('punya').textContent = h + '-00';
    $('layani').textContent = antrean()?.layani?.[h] || h + '-00';
    token.forEach(e => e.classList.remove('dulu', 'saya'));
    [...rel].forEach((l, i) => l.className = '');
    $('rel').style.setProperty('--p', 0);
    $('nilai').hidden = true;
    ubah($('kabar'), kabar);
}

function lihat(kode) {
    clearInterval(putar);
    dilihat = kode = kode.trim().toUpperCase().replace(/^KD-?/, 'KD-');
    const a = antrean();
    const x = a?.kunj.find(v => v.kode === kode);
    const r = daftarSaya().find(v => v.kode === kode);
    if (x) {
        const n = +x.no.slice(2);
        const s = a.kunj.filter(v => ['tunggu', 'periksa'].includes(v.st) && v.no[0] === x.no[0] && +v.no.slice(2) < n).length;
        papan(x.no, x.st === 'periksa' ? x.no : a.layani?.[x.no[0]] || x.no.slice(0, 2) + '00', x.st, s, x.st === 'tunggu' ? kataTunggu(s) : kataSt[x.st]);
        return true;
    }
    if (r && r.tgl > iso(new Date())) {
        belum(`Anda terdaftar untuk ${panjang(new Date(r.tgl + 'T12:00'))}. Nomor antrean diberikan pada hari itu.`, r.unit);
        return true;
    }
    if (r || a?.online.includes(kode)) {
        belum('Pendaftaran sudah masuk. Nomor antrean muncul setelah loket mengonfirmasi.', r?.unit);
        return true;
    }
    if (kode === 'KD-4821') {
        let n = 5;
        posisi(n);
        putar = setInterval(() => {
            n < 7 ? posisi(++n) : clearInterval(putar);
        }, 2300);
        return true;
    }
    dilihat = '';
    return false;
}

$('form-cek').onsubmit = e => {
    e.preventDefault();
    const k = $('kode').value.trim().toUpperCase();
    if (!/^KD-?\d{4}$/.test(k)) {
        pesan('salah-kode', 'Kode terdiri dari KD dan empat angka, misalnya KD-4821.');
        return $('kode').focus();
    }
    if (lihat(k))
        pesan('salah-kode');
    else {
        pesan('salah-kode', 'Kode ini tidak ditemukan. Periksa lagi kode di tiket Anda.');
        $('kode').focus();
    }
};

function segarkan() {
    if (milik && !daftarSaya().some(x => x.kode === milik.kode))
        kosongkan();
    if (milik) {
        const x = antrean()?.kunj.find(v => v.kode === milik.kode);
        if (x) {
            if ($('bacakan').textContent !== x.no)
                nomor(x.no);
        }
        else
            ubah($('status'), milik.tgl > iso(new Date()) ? 'Nomor diberikan pada hari kunjungan' : 'Menunggu konfirmasi loket');
    }
    if (dilihat && dilihat !== 'KD-4821' || dilihat && antrean())
        lihat(dilihat);
}

{
    const k = gudang.baca('saya');
    const r = k && daftarSaya().find(x => x.kode === k && x.tgl >= iso(new Date()));
    if (r) {
        milik = r;
        $('nama').value = r.nama;
        $('wa').value = r.wa;
        const h = tgl.findIndex(d => iso(d) === r.tgl);
        if (h >= 0)
            $('hari' + h).checked = true;
        pilihHari();
        if (UNIT[r.unit])
            $('kl-' + r.unit).checked = true;
        pilihKlinik();
        catat(r.nama, r.kode);
        segarkan();
    }
}

addEventListener('storage', e => {
    if (/^dzaky\.(antre|daftar)$/.test(e.key))
        segarkan();
});

addEventListener('pageshow', e => e.persisted && segarkan());
