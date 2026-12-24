/* Akreditasi */

const KEL = {
    tkk: 'Tata Kelola Klinik',
    pmkp: 'Mutu dan Keselamatan Pasien',
    pkp: 'Penyelenggaraan Kesehatan Perseorangan'
};

const DOK = ['Belum ada', 'Draf', 'Lengkap'];

HAL.akreditasi = {
    tab: () => Object.entries(KEL),
    isi(t) {
        const a = S.akre[t];
        const s = Object.values(S.akre).flat();
        const n = a.filter(x => x[1] === 2).length;
        const m = s.filter(x => x[1] === 2).length;
        return `<dl class="ringkas">
              <div>
                <dt>Kelompok ini</dt>
                <dd>${n} dari ${a.length}<small>dokumen lengkap</small></dd>
              </div>
              <div>
                <dt>Semua kelompok</dt>
                <dd>${Math.round(m / s.length * 100)}%<small>${m} dari ${s.length} dokumen</small></dd>
              </div>
            </dl>${tbl(['Dokumen', 'Status', 'Terakhir diubah'], a.map((x, i) => R([`<b class="tebal">${x[0]}</b>`, lenc(DOK[x[1]], ['', 'n', 'b'][x[1]]), x[3] || (x[1] ? hr(9 + i * 3) : '')], 'panel', 'dok/' + t + '/' + i, S.panel?.v === t + '/' + i)))}<p class="redup">Daftar dokumen di sini contoh, belum seluruh elemen penilaian resmi.</p>`;
    }
};

PANEL.dok = v => {
    const [t, i] = v.split('/');
    const x = S.akre[t][i];
    const k = 'dok.' + t + i;
    return [
        x[0],
        `<div>${lenc(DOK[x[1]], ['', 'n', 'b'][x[1]])}</div>${fld('Isi draf', k, {
            luas: 1,
            x: 'rows="12"',
            isi: x[2] ?? (x[1] ? `${x[0]}\n\n1. Tujuan\n2. Ruang lingkup\n3. Penanggung jawab\n4. Langkah pelaksanaan` : ''),
            ph: 'Mulai menulis draf dokumen'
        })}<div class="baris">${btn('Simpan draf', 'dok', v + '/1', 'b2')}${btn('Tandai lengkap', 'dok', v + '/2')}</div>`
    ];
};

A.dok = v => {
    const [t, i, s] = v.split('/');
    const x = S.akre[t][i];
    const isi = S.d['dok.' + t + i] ?? x[2];
    if (isi !== undefined)
        x[2] = isi;
    if (!x[1] && !String(isi || '').trim())
        return kabar('Tulis drafnya dulu.'), false;
    x[1] = +s;
    x[3] = hr();
    S.panel = null;
    kabar(`${x[0]}: ${DOK[s].toLowerCase()}.`);
};
