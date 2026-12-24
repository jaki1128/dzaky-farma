/* Beli obat bebas: daftar barang, keranjang, dan tahap pesanan */

/* dipakai bila halaman staf belum pernah dibuka di browser ini */
const BARANG_CONTOH = [
    { id: 1, n: 'Paracetamol 500 mg', kat: 'Pereda nyeri dan demam', g: 'bebas', s: 'tablet', h: 500, stok: 420 },
    { id: 3, n: 'CTM 4 mg', kat: 'Alergi', g: 'terbatas', s: 'tablet', h: 300, stok: 260 },
    { id: 4, n: 'Ibuprofen 200 mg', kat: 'Pereda nyeri dan demam', g: 'terbatas', s: 'tablet', h: 700, stok: 64 },
    { id: 5, n: 'Vitamin C 500 mg', kat: 'Vitamin', g: 'bebas', s: 'tablet', h: 400, stok: 350 },
    { id: 6, n: 'Oralit 200 ml', kat: 'Cairan', g: 'bebas', s: 'saset', h: 1500, stok: 38 },
    { id: 11, n: 'OBH sirup 100 ml', kat: 'Batuk', g: 'bebas', s: 'botol', h: 14000, stok: 26 },
    { id: 13, n: 'Paracetamol sirup 60 ml', kat: 'Pereda nyeri dan demam', g: 'bebas', s: 'botol', h: 9500, stok: 34 }
];

const GOLONGAN = { bebas: 'Obat bebas', terbatas: 'Bebas terbatas', lain: '' };
const barang = () => apotek().barang?.length ? apotek().barang : BARANG_CONTOH;
const kemasan = b => /tablet|kapsul/.test(b.s) ? 10 : 1;
const perKemasan = b => kemasan(b) > 1 ? `per ${kemasan(b)} ${b.s}` : `per ${b.s}`;

let ranjang = {};
let antar = false;
const isiRanjang = () => barang().filter(b => ranjang[b.id]).map(b => ({ ...b, q: Math.min(ranjang[b.id], Math.floor(b.stok / kemasan(b))) })).filter(b => b.q);
const jumlahnya = l => l.reduce((t, b) => t + b.q * kemasan(b) * b.h, 0);

const pengatur = (b, q) => {
    const penuh = (q + 1) * kemasan(b) > b.stok;
    return q
        ? `<span class="atur"><button type="button" data-kurang="${b.id}" aria-label="Kurangi ${E(b.n)}">−</button><b>${q}</b><button type="button" data-tambah="${b.id}" aria-label="Tambah ${E(b.n)}"${penuh ? ' disabled' : ''}>+</button></span>`
        : `<button type="button" class="tb" data-tambah="${b.id}" aria-label="Tambah ${E(b.n)}">Tambah</button>`;
};

function gambarBarang() {
    const q = $('cari').value.trim().toLowerCase();
    const l = barang().filter(b => (b.n + ' ' + b.kat).toLowerCase().includes(q));
    $('barang').innerHTML = l.map(b => `<li class="${ranjang[b.id] ? 'ada' : ''}">
          <div><b>${b.g === 'lain' ? '' : `<i class="g-${b.g}" title="${GOLONGAN[b.g]}"></i>`}${E(b.n)}</b><small>${E(b.kat)}</small></div>
          <div class="hr"><b>${rp(b.h * kemasan(b))}</b><small>${perKemasan(b)}</small></div>
          ${pengatur(b, ranjang[b.id] || 0)}
        </li>`).join('') || '<li class="nihil">Tidak ada obat dengan nama itu. Coba tanyakan ke apoteker.</li>';
}

const TAHAP = ['Diterima', 'Disiapkan', 'Diantar', 'Selesai'];
const pesananTerakhir = () => gudang.daftar('pesanan').find(p => p.id === gudang.baca('pesananku'));

const kartuTahap = p => {
    const st = apotek().pesan?.[p.id] ?? 0;
    const kata = [
        'Pesanan sudah masuk. Apoteker akan menyiapkannya.',
        'Apoteker sedang menyiapkan obat Anda.',
        p.antar ? 'Obat Anda sedang diantar.' : 'Obat Anda siap diambil di apotek.',
        'Pesanan selesai. Semoga lekas sehat.'
    ][st];
    return `<div class="kartuP">
          <h2>Pesanan ${p.id}</h2>
          <p class="kataT">${kata}</p>
          <ol class="tahapP">${TAHAP.map((t, i) => `<li class="${i < st || st === 3 ? 'l' : i === st ? 'k' : ''}"><svg aria-hidden="true"><use href="#hex"/></svg>${i === 2 && !p.antar ? 'Siap diambil' : t}</li>`).join('')}</ol>
          <ul class="rinci">${p.nota.map(b => `<li><span>${E(b[0])}</span><span>${rp(b[1])}</span></li>`).join('')}<li class="tot"><span>Total</span><span>${rp(p.nota.reduce((t, b) => t + b[1], 0))}</span></li></ul>
          <button type="button" class="tombol" id="lagiP">Pesan lagi</button>
        </div>`;
};

function gambarPesanan() {
    const p = pesananTerakhir();
    const k = $('pesananku');
    if (p) {
        k.innerHTML = kartuTahap(p);
        return;
    }
    const l = isiRanjang();
    if (!l.length) {
        k.innerHTML = '<div class="kartuP sepi"><h2>Pesanan Anda</h2><p>Belum ada obat dipilih. Tekan "Tambah" pada obat yang Anda perlukan.</p></div>';
        return;
    }
    /* isian tidak digambar ulang saat jumlah berubah, supaya ketikan tidak hilang */
    const rinci = `${l.map(b => `<li><span>${E(b.n)}<small>${b.q * kemasan(b)} ${b.s}</small></span><span>${rp(b.q * kemasan(b) * b.h)}</span></li>`).join('')}<li class="tot"><span>Total</span><span>${rp(jumlahnya(l))}</span></li>`;
    if ($('form-beli')) {
        $('rinci').innerHTML = rinci;
        return;
    }
    k.innerHTML = `<form class="kartuP isi" id="form-beli" novalidate>
          <h2>Pesanan Anda</h2>
          <ul class="rinci" id="rinci">${rinci}</ul>
          <fieldset>
            <legend>Cara menerima</legend>
            <div class="hari duaP">
              <label for="ambil"><input type="radio" name="antar" id="ambil" value=""${antar ? '' : ' checked'}>Ambil sendiri</label>
              <label for="diantar"><input type="radio" name="antar" id="diantar" value="1"${antar ? ' checked' : ''}>Diantar</label>
            </div>
          </fieldset>
          ${isianDiri('beli')}
          <div id="tempat"${antar ? '' : ' hidden'}>${isian('alamat', 'Alamat lengkap', 'autocomplete="street-address" placeholder="Jalan, nomor rumah, patokan"')}</div>
          <button class="tombol">Kirim pesanan</button>
          <p class="kecil">Bayar dengan QRIS saat obat Anda terima.</p>
        </form>`;
}

/* di HP, ringkasan keranjang selalu terlihat di bawah layar */
function gambarBilah() {
    const l = pesananTerakhir() ? [] : isiRanjang();
    const b = $('bilah');
    b.hidden = kini !== 'beli' || !l.length;
    b.innerHTML = `<span><b>${rp(jumlahnya(l))}</b>${l.reduce((t, x) => t + x.q, 0)} barang</span><button type="button" class="tombol" id="keForm">Lanjut pesan</button>`;
}

const gambarBeli = () => {
    gambarBarang();
    gambarPesanan();
    gambarBilah();
};

$('cari').oninput = gambarBarang;

$('isi-beli').addEventListener('click', e => {
    const t = e.target.dataset;
    const id = t.tambah || t.kurang;
    if (id) {
        if (pesananTerakhir())
            gudang.tulis('pesananku', '');
        ranjang[id] = Math.max(0, (ranjang[id] || 0) + (t.tambah ? 1 : -1));
        gambarBeli();
        document.querySelector(`#barang [data-${t.tambah ? 'tambah' : 'kurang'}="${id}"]:not(:disabled), #barang [data-tambah="${id}"]`)?.focus({ preventScroll: true });
    }
    else if (e.target.id === 'lagiP') {
        gudang.tulis('pesananku', '');
        ranjang = {};
        gambarBeli();
        $('cari').focus();
    }
});

$('isi-beli').addEventListener('change', e => {
    if (e.target.name === 'antar') {
        antar = !!e.target.value;
        $('tempat').hidden = !antar;
    }
});

$('bilah').onclick = e => {
    if (e.target.id === 'keForm')
        $('pesananku').scrollIntoView({ behavior: tenang ? 'auto' : 'smooth', block: 'start' });
};

$('isi-beli').addEventListener('submit', e => {
    e.preventDefault();
    const d = periksaDiri('beli');
    if (!d)
        return;
    const alamat = $('alamat').value.trim();
    if (antar && alamat.length < 8) {
        pesan('alamat', 'Isi alamat lengkap supaya kurir tidak salah.');
        return $('alamat').focus();
    }
    const l = isiRanjang();
    const semua = gudang.daftar('pesanan');
    const id = kodeAcak('ON-', k => semua.some(p => p.id === k));
    semua.push({
        id,
        ...d,
        antar,
        alamat: antar ? alamat : '',
        isi: l.map(b => [b.id, b.q * kemasan(b)]),
        nota: l.map(b => [`${b.n} × ${b.q * kemasan(b)}`, b.q * kemasan(b) * b.h]),
        t: Date.now()
    });
    gudang.tulis('pesanan', semua);
    gudang.tulis('pesananku', id);
    ranjang = {};
    gambarBeli();
    $('pesananku').scrollIntoView({ behavior: tenang ? 'auto' : 'smooth', block: 'start' });
});

/* bilah bawah menyingkir saat formulir pesanan sudah terlihat */
if ('IntersectionObserver' in window)
    new IntersectionObserver(l => $('bilah').classList.toggle('turun', l[0].isIntersecting), { rootMargin: '0px 0px -120px' }).observe($('pesananku'));
