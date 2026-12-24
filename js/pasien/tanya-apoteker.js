/* Tanya apoteker: pasien menulis, apoteker membalas dari menu Konsultasi Apoteker */

const obrolku = () => gudang.baca('obrolku') || '';

/* pesan pasien ditambah balasan apoteker, urut seperti di layar staf */
const isiObrol = () => {
    const sendiri = gudang.daftar('tanya').filter(r => r.obrol === obrolku());
    const staf = apotek().obrol?.[obrolku()] || [];
    const masuk = staf.filter(x => !x[0]).length;
    return [...staf, ...sendiri.slice(masuk).map(r => [0, r.teks])];
};

const isianTanya = l => `<label for="teks">${l}</label>
      <textarea id="teks" rows="3" maxlength="600" aria-describedby="salah-teks" placeholder="Misalnya: obat batuk ini boleh diminum bersama vitamin C?"></textarea>
      <div class="pesan"><p class="salah" id="salah-teks" role="alert"></p></div>`;

function gambarTanya() {
    const l = obrolku() ? isiObrol() : [];
    const w = $('percakapan');
    if (!l.length) {
        w.innerHTML = `<form class="isi" id="form-tanya" novalidate><div>${isianTanya('Pertanyaan Anda')}</div><div class="duaI">${isianDiri('tanya')}</div><button class="tombol">Kirim pertanyaan</button></form>`;
        return;
    }
    const gelembung = l.map(x => `<p class="${x[0] ? 'dia' : ''}"><small>${x[0] ? 'Apoteker' : 'Anda'}</small>${E(x[1])}</p>`).join('') + (l.at(-1)[0] ? '' : '<p class="tunggu">Menunggu jawaban apoteker. Halaman ini boleh ditinggal.</p>');
    if ($('gelembung')) {
        $('gelembung').innerHTML = gelembung;
        return;
    }
    w.innerHTML = `<div class="gelembung" id="gelembung" aria-live="polite">${gelembung}</div>
        <form class="isi" id="form-tanya" novalidate><div>${isianTanya('Tulis lagi')}</div>
          <div class="barisT"><button class="tombol">Kirim</button><button type="button" id="mulaiBaru">Mulai pertanyaan baru</button></div>
        </form>`;
}

$('isi-tanya').addEventListener('submit', e => {
    e.preventDefault();
    const t = $('teks').value.trim();
    pesan('teks', t.length > 4 ? '' : 'Tulis pertanyaan Anda dulu.');
    if (t.length <= 4)
        return $('teks').focus();
    const d = $('tanya-nama') ? periksaDiri('tanya') : kenal();
    if (!d)
        return;
    const semua = gudang.daftar('tanya');
    let o = obrolku();
    if (!o) {
        o = kodeAcak('TA-', k => semua.some(r => r.obrol === k));
        gudang.tulis('obrolku', o);
    }
    semua.push({ id: `${o}-${semua.length + 1}`, obrol: o, nama: d.nama, wa: d.wa, t: Date.now(), teks: t });
    gudang.tulis('tanya', semua);
    $('teks').value = '';
    gambarTanya();
});

$('isi-tanya').addEventListener('click', e => {
    if (e.target.id === 'mulaiBaru') {
        gudang.tulis('obrolku', '');
        $('percakapan').innerHTML = '';
        gambarTanya();
        $('teks').focus();
    }
});
