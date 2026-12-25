/* Pemasaran */

const POLA = {
    kontrol: [
        'Pengingat kontrol',
        'Halo {nama}, sudah waktunya kontrol di Dzaky Farma. Balas pesan ini untuk memilih jadwal.'
    ],
    libur: ['Jadwal libur', 'Halo {nama}, Dzaky Farma tutup pada 1 Januari dan buka kembali 2 Januari pukul 08.00.'],
    promo: [
        'Promo vitamin',
        'Halo {nama}, minggu ini Vitamin C 500 mg diskon untuk anggota. Tunjukkan pesan ini di apotek.'
    ]
};

const segmen = {
    semua: ['Semua pasien', () => true],
    lama: ['Lebih dari 30 hari tidak datang', p => S.lalu.some(l => l[0] === p.id && l[1] > 30) && !S.kunj.some(k => k.p === p.id)],
    anggota: ['Anggota membership', p => p.poin > 0]
};

HAL.wa = {
    tab: () => [['tulis', 'Tulis pesan'], ['oto', `Otomatis H+1 dan H+3 (${jatuhT().length})`], ['riwayat', 'Riwayat']],
    isi(t) {
        if (t === 'oto')
            return layarOto();
        if (t === 'riwayat')
            return tbl(['Pesan', 'Dikirim', '>Penerima', '>Terbaca'], S.waRiwayat.map(w => [`<b class="tebal">${E(w[0])}</b>`, w[1], N(w[2]), typeof w[3] === 'number' ? N(w[3]) : w[3]]));
        const s = D('wa.s', 'semua');
        const k = S.pasien.filter(segmen[s][1]);
        const y = k.filter(p => p.setuju);
        const pl = D('wa.p', 'kontrol');
        const x = D('wa.t.' + pl, POLA[pl][1]);
        return `<div class="dua">
              <section class="tumpuk" style="gap:18px">${fld('Penerima', 'wa.s', { pil: Object.entries(segmen).map(([a, b]) => [a, b[0]]) })}<p><b class="tebal">${y.length} pasien</b> akan menerima.${k.length - y.length ? ` ${k.length - y.length} dilewati karena belum setuju menerima promosi.` : ''}</p>${fld('Pola pesan', 'wa.p', { pil: Object.entries(POLA).map(([a, b]) => [a, b[0]]) })}${fld('Isi pesan', 'wa.t.' + pl, { luas: 1, live: 1, isi: POLA[pl][1] })}<p class="redup kecil">{nama} diganti nama pasien. Jangan menulis diagnosis atau hasil lab di pesan promosi.</p>
                <div>${btn('Jadwalkan pengiriman', 'kirimWa', '', '', y.length && x.trim() ? '' : 'disabled')}</div>
              </section>
              <section class="tumpuk">
                <h2>Yang dilihat pasien</h2>
                <div class="obrol">
                  <p style="max-width:100%">${E(x.replaceAll('{nama}', y[0]?.nama || 'Nama pasien'))}</p>
                </div>
              </section></div>`;
    }
};

A.kirimWa = () => {
    const y = S.pasien.filter(segmen[D('wa.s', 'semua')][1]).filter(p => p.setuju).length;
    S.waRiwayat.unshift([POLA[D('wa.p', 'kontrol')][0], 'Dijadwalkan besok 09.00', y, 'Belum']);
    S.tab.wa = 'riwayat';
    kabar('Tersimpan sebagai jadwal contoh. Belum ada pesan yang benar-benar terkirim.');
};

const TANYA = ['Pelayanan petugas', 'Lama menunggu', 'Kebersihan klinik'];

HAL.survey = {
    tab: () => [['hasil', 'Hasil'], ['isi', 'Isi survey']],
    isi(t) {
        if (t === 'isi')
            return `<section class="tumpuk" style="max-width:520px;gap:22px">
                  <p class="besar">Bagaimana kunjungan Anda hari ini?</p>${TANYA.map((q, i) => `<div>
                  <p class="lab">${q}</p>
                  <div class="bintang">${[1, 2, 3, 4, 5].map(n => `<button type="button" id="b${i}${n}" class="${n <= (+D('sv' + i, 0)) ? 'on' : ''}" data-a="set" data-v="sv${i}=${n}" aria-label="${q}: ${n} dari 5"><svg><use href="#hex"/></svg></button>`)
                .join('')}</div>
                </div>`)
                .join('')}${fld('Saran (boleh kosong)', 'svt', { luas: 1 })}<div>${btn('Kirim jawaban', 'survei')}</div>
                </section>`;
        const r = TANYA.map((q, i) => [q, jum(S.survei, s => s[i]) / S.survei.length]);
        const lo = [...r].sort((a, b) => a[1] - b[1])[0][0];
        return `<p class="besar">Paling perlu dibenahi: ${lo.toLowerCase()}</p>
            <div class="dua">
              <ul class="batang" style="--l:160px">${r.map(x => `<li class="${x[0] === lo ? 'u' : ''}"><span>${x[0]}</span><span class="r"><i style="width:${x[1] * 20}%"></i></span><em>${kom(x[1])} dari 5</em></li>`)
            .join('')}</ul>
              <section class="tumpuk">
                <h2>Saran pasien</h2>
                <ul class="riwayat">${S.survei.filter(s => s[3]).map(s => `<li>${E(s[3])}</li>`).join('')}</ul>
              </section></div>`;
    }
};

A.survei = () => {
    const s = [0, 1, 2].map(i => +D('sv' + i, 0));
    if (s.some(x => !x))
        return kabar('Beri nilai untuk ketiga pertanyaan.'), false;
    S.survei.unshift([...s, D('svt').trim()]);
    ['sv0', 'sv1', 'sv2', 'svt'].forEach(k => delete S.d[k]);
    S.tab.survey = 'hasil';
    kabar('Terima kasih, jawaban Anda tersimpan.');
};
