/* Klinik rawat inap */

const JT = { infus: 'Infus', obat: 'Obat', vital: 'Pemantauan' };

HAL.ri = {
    sub: () => unitKu() ? `Rawat inap ${Un(unitKu()).n}` : 'Rawat inap empat klinik',
    isi() {
        const h = new Date().getHours();
        const ks = Array.from({ length: 12 }, (_, i) => i - 5);
        const is = S.kamar.map((b, i) => [b, i]).filter(x => x[0].p && milikku(x[0]));
        const ko = S.kamar.map((b, i) => [b, i]).filter(x => !x[0].p);
        const j = o => String((h + o + 24) % 24).padStart(2, '0') + '.00';
        const tl = telatT();
        return `<div class="baris ujung">
              <p>${is.length
            ? `${is.length} pasien dirawat, ${ko.length} tempat tidur kosong`
            : 'Belum ada pasien rawat inap dari klinik ini'}${!is.length
            ? ''
            : tl.length ? `, <b class="merah tebal">${tl.length} tugas terlambat</b>` : ', tidak ada tugas terlambat'}</p>
              <div class="kunci"><span><i style="background:var(--biru);border:0"></i>Selesai</span><span><i style="background:var(--merah);border:0"></i>Terlambat</span><span><i style="background:var(--emas);border:0"></i>Jam ini</span><span><i></i>Nanti</span></div>
            </div>
${is.length
            ? `<div class="gulir">
                  <table class="bangsal">
                    <thead>
                      <tr>
                        <th>Tempat tidur</th>${ks.map(o => `<th class="${o ? '' : 'kini'}">${j(o).slice(0, 2)}</th>`).join('')}</tr>
                    </thead>
                    <tbody>${is.map(([b, i]) => `<tr class="org">
                  <td><button type="button" id="r-panel-inap-${i}" data-a="panel" data-v="inap/${i}">${E(Pz(b.p).nama)}</button><br><span class="kecil">${b.n}, hari ke-${b.hari}${unitKu() ? '' : ', ' + Un(b.unit).s}</span></td>${ks.map(o => `<td class="${o ? '' : 'kini'}"></td>`).join('')}</tr>${Object.keys(JT).map(t => b.tugas.some(x => x[0] === t)
                ? `<tr>
                      <td>${JT[t]}</td>${ks.map(o => `<td class="${o ? '' : 'kini'}">${b.tugas.map((x, n) => x[0] === t && x[2] === o
                    ? (s => `<button type="button" class="sel ${s}" id="tg-${i}-${n}" data-a="tugas" data-v="${i}/${n}" title="${x[1]}, ${j(o)}" aria-label="${x[1]} pukul ${j(o)}, ${{ l: 'selesai', t: 'terlambat', s: 'jam ini' }[s] || 'nanti'}"><i>${s === 'l' ? ik('cek') : s === 't' ? ik('seru') : ''}</i></button>`)(x[3] ? 'l' : o < 0 ? 't' : o ? '' : 's')
                    : '')
                    .join('')}</td>`)
                    .join('')}</tr>`
                : '')
                .join('')}`)
                .join('')}</tbody>
                  </table>
                </div>`
            : ''}
<section class="tumpuk">
              <h2>Tempat tidur kosong</h2>
              <div class="baris">${ko.map(([b, i]) => btn(`${b.n}, tempatkan pasien`, 'panel', 'tempat/' + i, 'b2')).join('') || '<p class="redup">Semua terisi.</p>'}</div>
            </section>`;
    }
};

A.tugas = v => {
    const [i, n] = v.split('/');
    const b = S.kamar[i];
    const t = b.tugas[n];
    t[3] = t[3] ? 0 : 1;
    kabar(t[3] ? `${t[1]} untuk ${Pz(b.p).nama} dicatat pukul ${jam()} oleh ${aku().n}.` : `${t[1]} dibatalkan.`);
};

PANEL.inap = v => {
    const b = S.kamar[v];
    if (!b.p)
        return [b.n, '<p class="redup">Pasien sudah pulang.</p>'];
    const p = Pz(b.p);
    return [
        E(p.nama),
        `${p.alergi.length ? `<div>${alergi(p)}</div>` : ''}${dafis([
            ['Klinik', Un(b.unit).n],
            ['Tempat tidur', b.n],
            ['Lama dirawat', b.hari + ' hari'],
            ['Diagnosis', dx(b.dx)],
            ['Biaya kamar', `${b.hari} × ${rp(S.tarifKamar)}`],
            ['Sementara', `<b class="tebal">${rp(b.hari * S.tarifKamar)}</b>`]
        ])}<section>
              <h3>Catatan perkembangan</h3>
              <ul class="riwayat">${b.cat.map(c => `<li>
              <p class="t">${mnt(lampau(c[0])) >= 1440 ? hr(Math.floor(c[0] / 1440), { day: 'numeric', month: 'short' }) + ' ' : ''}${pukul(lampau(c[0]))}, ${E(c[1])}</p>
              <p>${E(c[2])}</p>
            </li>`)
            .join('')}</ul>${fld('Tambah catatan', 'ri.cat', { luas: 1, ph: 'Keadaan pasien, tindakan, rencana berikutnya' })}<div>${btn('Simpan catatan', 'catatRi', v, 'b2')}</div>
            </section>
            <div>${btn('Pulangkan pasien', 'pulang', v)}</div>`
    ];
};

A.catatRi = v => {
    const t = D('ri.cat').trim();
    if (!t)
        return kabar('Tulis catatannya dulu.'), false;
    S.kamar[v].cat.push([0, aku().n, t]);
    S.d['ri.cat'] = '';
    kabar('Catatan tersimpan.');
};

const bebasInap = () => S.pasien.filter(x => !S.kamar.some(k => k.p === x.id));

PANEL.tempat = v => S.kamar[v].p
    ? PANEL.inap(v)
    : [
        'Tempatkan di ' + S.kamar[v].n,
        `${fld('Pasien', 'ri.p', { pil: bebasInap().map(x => [x.id, `${x.nama}, RM ${x.rm}`]) })}${unitKu() ? '' : fld('Klinik', 'ri.u', { pil: U4.map(u => [u, UNIT[u].n]) })}${boleh('dx') ? fld('Diagnosis masuk', 'ri.dx', { pil: ICD.map(x => [x[0], x[0] + ' ' + x[1]]) }) : ''}<p class="redup">Tarif kamar ${rp(S.tarifKamar)} per hari.</p>
            <div>${btn('Tempatkan', 'tempati', v)}</div>`
    ];

A.tempati = v => {
    const b = S.kamar[v];
    const id = +D('ri.p', bebasInap()[0].id);
    Object.assign(b, {
        p: id,
        unit: unitKu() || D('ri.u', 'umum'),
        hari: 1,
        dx: D('ri.dx', boleh('dx') ? ICD[0][0] : ''),
        cat: [[0, aku().n, 'Pasien masuk rawat inap.']],
        tugas: [['vital', 'Tanda vital', 0, 0], ['vital', 'Tanda vital', 4, 0]]
    });
    delete S.d['ri.p'];
    S.panel = null;
    kabar(`${Pz(id).nama} masuk ${b.n}.`);
};

A.pulang = v => {
    const b = S.kamar[v];
    daftarkan(Pz(b.p), {
        no: 'RI-' + (+v + 1),
        unit: b.unit,
        asal: 'Rawat inap',
        st: 'kasir',
        kel: 'Rawat inap ' + b.n,
        dx: b.dx,
        ranap: true,
        rinci: [[`Kamar ${b.n}, ${b.hari} hari`, b.hari * S.tarifKamar, 'ranap'], ['Kunjungan dokter rawat inap', 50000 * b.hari, 'jasa']]
    });
    kabar(`${Pz(b.p).nama} pulang, tagihannya sudah di kasir.`);
    S.kamar[v] = { n: b.n };
    S.panel = null;
};
