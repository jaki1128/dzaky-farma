/* KPI dan tunjangan kinerja. Nilai KPI = capaian tiap indikator dikali bobotnya.
   Tunjangan kinerja = tunjangan penuh x (persen KPI + persen absensi), aturannya bisa diubah pemilik */

const jajar = (n, s) => s === 'rupiah' ? rp(n) : N(n) + (s === '%' ? '' : ' ') + s;

/* penjualan apotek bulan ini dibandingkan rata-rata harian bulan lalu, dihitung sampai kemarin */
const jualKpi = () => {
    const d = new Date().getDate() - 1;
    const lalu = hitungLR([S.rekap.at(-1)], 'apotek').dapat / new Date(new Date().getFullYear(), new Date().getMonth(), 0).getDate();
    return d ? { target: Math.round(lalu * d / 1000) * 1000, hasil: hitungLR(jurnalA(isoTgl().slice(0, 8) + '01', isoTgl(-1)), 'apotek').dapat } : { target: lalu, hasil: lalu };
};

const isiK = k => k.auto === 'jual' ? { ...k, ...jualKpi() } : k;
const capai = k => {
    const { target, hasil } = isiK(k);
    return Math.round(Math.min(100, Math.max(0, k.kurang ? (hasil <= target ? 100 : target / hasil * 100) : target ? hasil / target * 100 : 100)));
};
const kpiN = p => Math.round(jum(p.kpi, k => capai(k) * k.b) / (jum(p.kpi, k => k.b) || 1));

/* tunjangan kinerja satu orang */
const tunjK = i => {
    const p = S.peg[i];
    const k = kpiN(p);
    const h = rekapA(i).nilai;
    const n = (k * S.aturanK.kpi + h * S.aturanK.hadir) / 100;
    return { k, h, n, v: Math.round(p.tunj * n / 100 / 1000) * 1000 };
};

const bulanK = o => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth() - o, 1).toLocaleDateString('id-ID', { month: 'short' });
};

const tiangK = p => `<div class="tiangK">${[...p.riw, kpiN(p)].map((v, i, l) => `<div class="${i === l.length - 1 ? 'u' : ''}"><b class="angka">${v}</b><i style="height:${Math.max(4, (v - 60) * 2)}px"></i><span>${bulanK(l.length - 1 - i)}</span></div>`).join('')}</div>`;

const daftarK = (p, i, ubah) => `<ul class="kpiL">${p.kpi.map((k, n) => {
    const x = isiK(k);
    const c = capai(k);
    return `<li><p><b class="tebal">${E(k.t)}</b><small>Target ${k.kurang ? 'paling banyak ' : ''}${E(jajar(x.target, k.sat))}, bobot ${k.b}%${k.auto ? ', dihitung otomatis' : ''}</small></p>
          <span class="ukur"><i style="width:${c}%"${c < 90 ? ' class="k"' : ''}></i></span><b class="angka">${E(jajar(x.hasil, k.sat))}</b>
          ${k.st ? '' : `<p class="tunggu">${lenc('Menunggu diperiksa', 'n')}${ubah === 'periksa' ? `<span class="baris">${btn('Terima', 'cekKpi', `${i}/${n}/1`, 'pas')}${btn('Kembalikan', 'cekKpi', `${i}/${n}/0`, 'b2 pas')}</span>` : ''}</p>`}
          ${ubah === 'isi' && !k.auto ? `<div class="isiK">${fld('Hasil bulan ini', `kp.${n}`, { ph: jajar(k.hasil, k.sat), x: 'inputmode="decimal" maxlength="12"' })}${btn('Kirim', 'isiKpi', String(n), 'b2')}</div>` : ''}</li>`;
}).join('')}</ul>`;

const layarKpiSaya = i => {
    const p = S.peg[i];
    const t = tunjK(i);
    return `<dl class="ringkas"><div><dt>Nilai KPI</dt><dd>${t.k}</dd></div><div><dt>Nilai absensi</dt><dd>${t.h}</dd></div><div><dt>Tunjangan kinerja</dt><dd>${rp(t.v)}<small>dari ${rp(p.tunj)}</small></dd></div></dl>
        <div class="dua lebarK"><section class="tumpuk"><h2>Yang dinilai bulan ini</h2>${daftarK(p, i, 'isi')}</section>
        <section class="tumpuk"><h2>Enam bulan terakhir</h2>${tiangK(p)}</section></div>`;
};

/* pegawai mengisi hasilnya sendiri, pemilik atau admin memeriksa */
A.isiKpi = n => {
    const k = S.peg[pegKu()].kpi[n];
    const v = parseFloat(D('kp.' + n).replace(/\./g, '').replace(',', '.'));
    if (isNaN(v) || v < 0)
        return kabar('Isi hasilnya dengan angka.'), false;
    if (k.st)
        k.lama = k.hasil;
    Object.assign(k, { hasil: v, st: 0 });
    lupa('kp.');
    kabar('Hasil terkirim, menunggu diperiksa.');
};

A.cekKpi = v => {
    const [i, n, c] = v.split('/').map(Number);
    const k = S.peg[i].kpi[n];
    if (!c && k.lama !== undefined)
        k.hasil = k.lama;
    k.st = 1;
    delete k.lama;
    kabar(c ? `Hasil ${S.peg[i].n} diterima.` : 'Hasilnya dikembalikan ke angka sebelumnya.');
};

const tundaK = () => jum(S.peg, p => p.kpi.filter(k => !k.st).length);

HAL.kpi = {
    sub: () => hr(0, { month: 'long', year: 'numeric' }),
    tab: () => [['nilai', 'Nilai pegawai'], ['atur', 'Cara menghitung']],
    alat: t => t === 'nilai' ? btn('Unduh Excel', 'excelKpi', '', 'b2') : '',
    isi(t) {
        if (t === 'atur') {
            const a = S.aturanK;
            const p = apoteker() || S.peg[0];
            const c = tunjK(S.peg.indexOf(p));
            return `<div class="dua"><section class="tumpuk"><h2>Tunjangan kinerja</h2>
                  <p>Tunjangan penuh tiap pegawai dikalikan nilainya. Nilai itu gabungan KPI dan absensi.</p>
                  ${fld('Bagian KPI dan absensi', 'kp.atur', { isi: String(a.kpi), pil: [50, 60, 70, 80, 90, 100].map(x => [String(x), `KPI ${x}%, absensi ${100 - x}%`]) })}
                  <div>${btn('Simpan', 'aturK')}</div></section>
                <section class="tumpuk"><h2>Contoh, ${E(p.n)}</h2>${dafis([
                ['Nilai KPI', `${c.k} × ${a.kpi}%`],
                ['Nilai absensi', `${c.h} × ${a.hadir}%`],
                ['Nilai akhir', kom(c.n)],
                ['Tunjangan penuh', rp(p.tunj)],
                ['<b class="tebal" style="color:var(--tinta)">Diterima</b>', `<b class="tebal">${rp(c.v)}</b>`]
            ])}</section></div>`;
        }
        const r = S.peg.map((p, i) => [p, i, tunjK(i)]).sort((a, b) => b[2].n - a[2].n);
        const baik = r.filter(x => x[2].n >= 90).length;
        const tunda = tundaK();
        return `<div><p class="besar">${baik} dari ${r.length} pegawai bernilai 90 ke atas</p>${tunda ? `<p class="redup" style="margin-top:6px">${tunda} hasil menunggu diperiksa, buka nama pegawainya.</p>` : ''}</div>
            ${tbl(['Pegawai', '>KPI', '>Absensi', 'Nilai akhir', '>Tunjangan kinerja'], r.map(([p, i, t]) => R([
            nm(p.n, p.j),
            t.k + (p.kpi.some(k => !k.st) ? '<br><span class="redup kecil">belum diperiksa</span>' : ''),
            t.h,
            `<span class="nilaiK"><span class="ukur"><i style="width:${t.n}%"${t.n < 90 ? ' class="k"' : ''}></i></span><b class="angka${t.n < 90 ? ' merah' : ''}">${kom(t.n)}</b></span>`,
            `${rp(t.v)}<br><span class="redup kecil">dari ${rp(p.tunj)}</span>`
        ], 'panel', 'kpi/' + i, S.panel?.v == i)))}`;
    }
};

A.aturK = () => {
    const v = +D('kp.atur', String(S.aturanK.kpi));
    S.aturanK = { kpi: v, hadir: 100 - v };
    lupa('kp.');
    kabar(`Tunjangan kinerja sekarang dihitung dari KPI ${v}% dan absensi ${100 - v}%.`);
};

const SATUAN_K = ['%', 'orang', 'kali', 'menit', 'rupiah'];

PANEL.kpi = v => {
    const p = S.peg[v];
    const b = jum(p.kpi, k => k.b);
    const u = D('kp.u');
    return [
        E(p.n),
        `<p class="redup">${E(p.j)}, nilai KPI <b class="tebal" style="color:var(--tinta)">${kpiN(p)}</b></p>${daftarK(p, v, 'periksa')}
        ${b === 100 ? '' : `<p class="merah tebal">Jumlah bobotnya ${b}%, seharusnya 100%.</p>`}
        <section><h3>Enam bulan terakhir</h3>${tiangK(p)}</section>
        ${u === ''
            ? `<div class="baris">${btn('Ubah indikator', 'set', 'kp.u=1', 'b2')}</div>`
            : `<section><h3>Ubah indikator</h3>${p.kpi.map((k, n) => `<div class="ubahK">${fld('Yang dinilai', `kp.t${n}`, { isi: k.t })}<div class="medan" style="grid-template-columns:1fr 1fr">${k.auto ? '' : fld(`Target (${k.sat})`, `kp.g${n}`, { isi: N(k.target), x: 'inputmode="numeric"' })}${fld('Bobot (%)', `kp.b${n}`, { isi: k.b, x: 'inputmode="numeric" maxlength="3"' })}</div>${btn('Hapus', 'hapusKpi', `${v}/${n}`, 'bh pas')}</div>`).join('')}
            <div>${btn('Simpan perubahan', 'ubahKpi', v)}</div></section>
            <section><h3>Indikator baru</h3>${fld('Yang dinilai', 'kp.nt', { ph: 'Misalnya: keluhan pasien dijawab hari itu' })}<div class="medan" style="grid-template-columns:1fr 1fr">${fld('Target', 'kp.ng', { ph: '90', x: 'inputmode="numeric"' })}${fld('Satuan', 'kp.ns', { pil: SATUAN_K })}${fld('Bobot (%)', 'kp.nb', { ph: '20', x: 'inputmode="numeric" maxlength="3"' })}${fld('Lebih baik bila', 'kp.nk', { pil: [['', 'Makin besar'], ['1', 'Makin kecil']] })}</div><div>${btn('Tambah indikator', 'tambahKpi', v, 'b2')}</div></section>`}`
    ];
};

A.ubahKpi = v => {
    const p = S.peg[v];
    const l = p.kpi.map((k, n) => ({ ...k, t: D(`kp.t${n}`, k.t).trim() || k.t, b: +String(D(`kp.b${n}`, k.b)).replace(/\D/g, ''), target: k.auto ? k.target : +String(D(`kp.g${n}`, String(k.target))).replace(/\D/g, '') }));
    const b = jum(l, k => k.b);
    if (b !== 100)
        return kabar(`Jumlah bobotnya ${b}%, harus 100%.`), false;
    p.kpi = l;
    lupa('kp.');
    kabar(`Indikator ${p.n} tersimpan.`);
};

A.hapusKpi = v => {
    const [i, n] = v.split('/').map(Number);
    if (S.peg[i].kpi.length < 2)
        return kabar('Minimal harus ada satu indikator.'), false;
    S.peg[i].kpi.splice(n, 1);
    lupa('kp.');
    S.d['kp.u'] = '1';
    kabar('Indikator dihapus. Sesuaikan bobotnya supaya jumlahnya 100%.');
};

A.tambahKpi = v => {
    const t = D('kp.nt').trim();
    const g = angkaD('kp.ng');
    const b = angkaD('kp.nb');
    if (t.length < 4 || !g || !b)
        return kabar('Isi yang dinilai, targetnya, dan bobotnya.'), false;
    const kecil = D('kp.nk') === '1';
    S.peg[v].kpi.push({ t, target: g, hasil: kecil ? g : 0, sat: D('kp.ns', '%'), b, st: 1, ...(kecil ? { kurang: 1 } : {}) });
    lupa('kp.');
    S.d['kp.u'] = '1';
    kabar('Indikator ditambahkan. Sesuaikan bobotnya supaya jumlahnya 100%.');
};

A.excelKpi = () => {
    unduhExcel(`KPI ${isoTgl().slice(0, 7)}`, [['Pegawai', 30], ['Jabatan', 24], ['Indikator', 44], ['Target', 14], ['Hasil', 14], ['Satuan', 10], ['Bobot (%)', 11], ['Capaian', 10], ['Nilai KPI', 10], ['Nilai absensi', 13], ['Tunjangan kinerja', 18]], S.peg.flatMap((p, i) => {
        const t = tunjK(i);
        return p.kpi.map((k, n) => {
            const x = isiK(k);
            return [p.n, p.j, k.t, x.target, x.hasil, k.sat, k.b, capai(k), n ? '' : t.k, n ? '' : t.h, n ? '' : t.v];
        });
    }));
    return false;
};
