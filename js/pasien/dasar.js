/* Bagian yang dipakai ketiga layanan: format angka, isian, tab, dan data pasien */

const $ = i => document.getElementById(i);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = n => Math.round(n).toLocaleString('id-ID');
const rp = n => 'Rp' + N(n);
const tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* yang diumumkan halaman staf: barang yang dijual, tahap pesanan, dan balasan apoteker */
const apotek = () => gudang.baca('apotek') || {};

/* nama dan nomor diingat, supaya tidak mengetik dua kali */
const kenal = () => gudang.baca('pembeli') || gudang.daftar('daftar').find(r => r.kode === gudang.baca('saya')) || {};
const ingat = (nama, wa) => gudang.tulis('pembeli', { nama, wa });

const isian = (id, label, x = '', nilai = '') => `<div>
      <label for="${id}">${label}</label><input type="text" id="${id}" value="${E(nilai)}" aria-describedby="salah-${id}" ${x}>
      <div class="pesan"><p class="salah" id="salah-${id}" role="alert"></p></div>
    </div>`;

/* f = awalan id, karena formulir beli dan formulir tanya sama-sama meminta nama */
const isianDiri = f => {
    const k = kenal();
    return isian(f + '-nama', 'Nama', 'autocomplete="name"', k.nama) + isian(f + '-wa', 'Nomor WhatsApp', 'inputmode="tel" autocomplete="tel" placeholder="08xx xxxx xxxx"', k.wa);
};

function pesan(id, isi) {
    const p = $('salah-' + id);
    p.textContent = isi || '';
    p.parentNode.classList.toggle('ada', !!isi);
}

/* periksa nama dan nomor; hasilnya {nama, wa} atau null */
const periksaDiri = f => {
    const nama = $(f + '-nama').value.trim();
    const wa = $(f + '-wa').value.replace(/\D/g, '');
    const okN = nama.length > 2;
    const okW = waSah(wa);
    pesan(f + '-nama', okN ? '' : 'Isi nama Anda.');
    pesan(f + '-wa', okW ? '' : 'Isi nomor yang diawali 08, misalnya 0812 3456 7890.');
    if (okN && okW) {
        ingat(nama, wa);
        return { nama, wa };
    }
    $(f + (okN ? '-wa' : '-nama')).focus();
    return null;
};

document.addEventListener('input', e => {
    if ($('salah-' + e.target.id))
        pesan(e.target.id);
});

const TABS = {
    beli: ['Beli obat bebas', 'Ambil sendiri di apotek atau minta diantar. Obat keras tetap lewat resep dokter.'],
    tanya: ['Tanya apoteker', 'Soal cara minum obat, efek samping, atau obat bebas yang cocok.'],
    nilai: ['Bagaimana kunjungan Anda?', 'Tiga pertanyaan singkat, supaya pelayanan kami lebih baik.']
};

let kini = 'beli';

function bukaTab(v, fokus) {
    kini = TABS[v] ? v : 'beli';
    for (const k in TABS) {
        const t = $('t-' + k);
        t.setAttribute('aria-selected', k === kini);
        t.tabIndex = k === kini ? 0 : -1;
        $('isi-' + k).hidden = k !== kini;
    }
    [$('judul').textContent, $('anak').textContent] = TABS[kini];
    document.title = TABS[kini][0] + ' | Dzaky Farma';
    if (!tenang)
        $('isi-' + kini).animate({ opacity: [0, 1], transform: ['translateY(10px)', 'none'] }, { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (fokus)
        $('t-' + kini).focus();
    gambarBilah();
}

document.querySelector('.tabL').addEventListener('click', e => {
    const v = e.target.id?.slice(2);
    if (TABS[v]) {
        history.replaceState(null, '', '#' + v);
        bukaTab(v);
    }
});

document.querySelector('.tabL').addEventListener('keydown', e => {
    if (!/^Arrow(Left|Right)$/.test(e.key))
        return;
    const l = Object.keys(TABS);
    const v = l[(l.indexOf(kini) + (e.key === 'ArrowRight' ? 1 : l.length - 1)) % l.length];
    history.replaceState(null, '', '#' + v);
    bukaTab(v, true);
});
