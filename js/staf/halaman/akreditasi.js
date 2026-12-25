/* Akreditasi: penilaian mandiri tiap elemen, perkiraan tingkat, dan dokumen buktinya.
   Standarnya di data/akreditasi.js */

/* semua elemen dalam satu daftar: { k: kode, t: kalimat, menu, bab, std } */
const EP = Object.entries(AKRE).flatMap(([bab, x]) => x.std.flatMap(([std, , l]) => l.map(([t, menu], i) => ({ k: `${std}.${i + 1}`, t, menu, bab, std }))));
const epK = k => EP.find(e => e.k === k);
const nilaiE = k => S.akre.nilai[k];
const STE = { 10: 'Terpenuhi', 5: 'Sebagian', 0: 'Belum', x: 'Tidak berlaku' };
const lencE = s => lenc(STE[s], { 10: 'b', 5: 'n', x: 'n' }[s] || '');

/* nilai satu bab dalam persen; elemen yang tidak berlaku tidak dihitung */
const nilaiBab = bab => {
    const l = EP.filter(e => e.bab === bab && nilaiE(e.k).s !== 'x');
    return { n: l.length, v: jum(l, e => nilaiE(e.k).s) / l.length * 10 };
};
const batasT = (t, bab) => t[Object.keys(AKRE).indexOf(bab) + 1];

const tingkatK = () => {
    const v = Object.fromEntries(Object.keys(AKRE).map(b => [b, nilaiBab(b).v]));
    const i = TINGKAT.findIndex(t => Object.keys(AKRE).every(b => v[b] >= batasT(t, b)));
    /* target = tingkat di atasnya, dan bab mana yang masih kurang */
    const target = TINGKAT[i < 0 ? TINGKAT.length - 1 : i - 1];
    return { v, kini: i < 0 ? 'Belum terakreditasi' : TINGKAT[i][0], target, kurang: target ? Object.keys(AKRE).filter(b => v[b] < batasT(target, b)) : [] };
};

/* tugas yang tenggatnya kurang dari 8 hari dan dokumen yang hampir habis berlaku */
const tenggatAkre = (hari = 7) => [
    ...EP.filter(e => nilaiE(e.k).tg && nilaiE(e.k).s !== 10 && hariLagi(nilaiE(e.k).tg) <= hari).map(e => ({ n: e.t, tg: nilaiE(e.k).tg, j: 'ep', v: e.k, pj: nilaiE(e.k).pj })),
    ...S.akre.dok.filter(d => d.exp && hariLagi(d.exp) <= hari * 2).map(d => ({ n: `${d.n} habis berlaku`, tg: d.exp, j: 'dok', v: d.id, pj: '' }))
].sort((a, b) => a.tg < b.tg ? -1 : 1);

const layarRingkasA = () => {
    const t = tingkatK();
    const kode = b => AKRE[b].s;
    /* yang paling menaikkan nilai: belum dan sebagian, di bab yang masih kurang */
    const poin = e => (10 - nilaiE(e.k).s) / nilaiBab(e.bab).n * 10;
    const naik = EP.filter(e => [0, 5].includes(nilaiE(e.k).s) && (!t.kurang.length || t.kurang.includes(e.bab))).sort((a, b) => poin(b) - poin(a)).slice(0, 5);
    const dekat = tenggatAkre(30).slice(0, 5);
    return `<section>
          <p class="redup">Perkiraan tingkat akreditasi sekarang</p>
          <p class="tingkat">${t.kini}</p>
          <p>${t.target
        ? `Menuju ${t.target[0]}: ${t.kurang.map(b => `${AKRE[b].n} perlu naik ${kom(batasT(t.target, b) - t.v[b])}%`).join(', ')}.`
        : 'Semua bab sudah di atas batas tertinggi.'}</p>
        </section>
        <ul class="babA">${Object.entries(AKRE).map(([b, x]) => {
        const v = t.v[b];
        const g = t.target ? batasT(t.target, b) : 80;
        return `<li><button type="button" data-a="bukaBab" data-v="${b}"><span><b class="tebal">${x.n}</b><small>${x.std.length} standar, ${nilaiBab(b).n} elemen dinilai</small></span>
              <span class="ukur"><i style="width:${v}%"${v < g ? ' class="k"' : ''}></i><em style="left:${g}%"></em></span>
              <b class="angka besar">${kom(v)}%</b></button></li>`;
    }).join('')}</ul>
        <p class="redup kecil">Garis tegak menandai batas untuk ${t.target?.[0] || 'Paripurna'}.</p>
        <div class="dua">
          <section class="tumpuk"><h2>Paling menaikkan nilai</h2>${tbl(['Elemen', 'Keadaan', '>Naik'], naik.map(e => R([
        `${E(e.t)}<br><span class="redup kecil">${kode(e.bab)} ${e.k}</span>`, lencE(nilaiE(e.k).s), `<span class="angka">+${kom(poin(e))}%</span>`
    ], 'panel', 'ep/' + e.k, S.panel?.v === e.k)), 'Semua elemen sudah terpenuhi.')}</section>
          <section class="tumpuk"><h2>Mendekati tenggat</h2>${tbl(['Tugas', '>Tenggat'], dekat.map(x => R([
        `${E(x.n)}${x.pj ? `<br><span class="redup kecil">${E(x.pj)}</span>` : ''}`, hariLagi(x.tg) <= 7 ? `<b class="merah tebal">${kapan(x.tg)}</b>` : tglId(x.tg, pendekT)
    ], 'panel', `${x.j}/${x.v}`)), 'Tidak ada yang mendesak.')}</section>
        </div>
        <p class="redup">Standarnya mengikuti Kepmenkes HK.01.07/MENKES/1983/2022: 3 bab, 22 standar, 104 elemen. Tingkat resminya ditetapkan surveior, dan nilai di sini masih contoh.</p>`;
};

const layarNilai = () => {
    const b = D('ak.b', 'tkk');
    const f = D('ak.f', 'semua');
    const pas = e => f === 'semua' || String(nilaiE(e.k).s) === f;
    const ada = AKRE[b].std.map(([k, n]) => [k, n, EP.filter(e => e.std === k)]).filter(x => x[2].some(pas));
    return `<div class="kepalaU bab">${saring('ak.b', Object.entries(AKRE).map(([k, x]) => [k, x.n]), 'tkk')}
        <div class="baris">${saring('ak.f', [['semua', 'Semua'], ['0', 'Belum'], ['5', 'Sebagian'], ['10', 'Terpenuhi']], 'semua')}</div></div>
        <div class="stdA">${ada.map(([k, n, l]) => {
        const nilai = l.filter(e => nilaiE(e.k).s !== 'x');
        const v = nilai.length ? jum(nilai, e => nilaiE(e.k).s) / nilai.length * 10 : null;
        return `<section><header><h2>${k} ${n}</h2><b class="angka${v !== null && v < 60 ? ' merah' : ''}">${v === null ? 'Tidak berlaku' : Math.round(v) + '%'}</b></header>
              <ul>${l.filter(pas).map(e => {
            const x = nilaiE(e.k);
            const d = S.akre.dok.filter(d => d.ep.includes(e.k)).length;
            const ket = [x.pj, x.tg && x.s !== 10 && `tenggat ${tglId(x.tg, pendekT)}`, d && `${d} dokumen`].filter(Boolean).join(', ');
            return `<li><button type="button" id="ep-${e.k.replace(/\./g, '-')}" data-a="panel" data-v="ep/${e.k}" aria-pressed="${S.panel?.v === e.k}"><span class="redup angka">${e.k}</span><span>${E(e.t)}${ket ? `<small>${E(ket)}</small>` : ''}</span>${lencE(x.s)}</button></li>`;
        }).join('')}</ul></section>`;
    }).join('') || '<p class="redup">Tidak ada elemen dengan keadaan itu di bab ini.</p>'}</div>`;
};

const berlakuD = d => {
    const n = d.exp ? hariLagi(d.exp) : null;
    return !d.st ? lenc('Draf', 'n') : n === null ? 'Tidak ada batas' : n < 0 ? lenc('Habis berlaku') : n <= 45 ? `<b class="merah tebal">${n === 0 ? 'Hari ini' : n + ' hari lagi'}</b>` : tglId(d.exp);
};

const layarDok = () => {
    const q = D('ak.q').toLowerCase().trim();
    const l = S.akre.dok.filter(d => (d.n + d.ep.join(' ')).toLowerCase().includes(q)).sort((a, b) => (a.exp || '9') < (b.exp || '9') ? -1 : 1);
    return `<div style="width:min(360px,100%)">${fld('', 'ak.q', { live: 1, ph: 'Cari dokumen atau nomor elemen', x: 'aria-label="Cari dokumen"' })}</div>
        ${tbl(['Dokumen', 'Bukti untuk', 'Diperbarui', 'Berlaku sampai'], l.map(d => R([
        `<b class="tebal">${E(d.n)}</b><br><span class="redup kecil">${E(d.berkas) || 'Belum ada berkas'}</span>`, d.ep.join(', ') || '<span class="redup">Belum dipilih</span>', tglId(d.tgl), berlakuD(d)
    ], 'panel', 'dok/' + d.id, S.panel?.v == d.id)), 'Tidak ada dokumen yang cocok.')}`;
};

HAL.akreditasi = {
    sub: () => 'Standar akreditasi klinik Kemenkes',
    tab: () => [['ringkas', 'Ringkasan'], ['nilai', 'Penilaian mandiri'], ['dok', `Dokumen (${S.akre.dok.length})`]],
    alat: t => t === 'dok' ? btn('Tambah dokumen', 'panel', 'dok/baru') : t === 'nilai' ? btn('Unduh Excel', 'excelAkre', '', 'b2') : '',
    isi: t => ({ ringkas: layarRingkasA, nilai: layarNilai, dok: layarDok })[t]()
};

A.bukaBab = b => {
    S.d['ak.b'] = b;
    S.d['ak.f'] = 'semua';
    S.tab.akreditasi = 'nilai';
};

PANEL.ep = k => {
    const e = epK(k);
    const x = nilaiE(k);
    const s = D('ep.s', String(x.s));
    const d = S.akre.dok.filter(d => d.ep.includes(k));
    return [
        `${AKRE[e.bab].s} ${k}`,
        `<p class="tebal">${E(e.t)}</p>
        <div class="pilihE" role="group" aria-label="Keadaan">${[['10', 'Terpenuhi', '80% ke atas'], ['5', 'Sebagian', '20% sampai 79%'], ['0', 'Belum', 'Di bawah 20%'], ['x', 'Tidak berlaku', 'Tidak dihitung']].map(([v, t, c]) => `<button type="button" data-a="set" data-v="ep.s=${v}" aria-pressed="${s === v}"><b>${t}</b><small>${c}</small></button>`).join('')}</div>
        ${fld('Catatan', 'ep.c', { luas: 1, isi: x.c, ph: 'Yang sudah ada dan yang masih kurang' })}
        <div class="medan" style="grid-template-columns:1fr 1fr">${fld('Penanggung jawab', 'ep.pj', { isi: x.pj, pil: [['', 'Belum dipilih'], ...[...S.dok, ...S.peg].map(p => p.n)] })}${fld('Tenggat (opsional)', 'ep.tg', { tipe: 'date', isi: x.tg })}</div>
        <div>${btn('Simpan penilaian', 'simpanEp', k)}</div>
        <section><h3>Bukti</h3>${d.length ? `<ul class="antre">${d.map(x => `<li><button type="button" style="grid-template-columns:minmax(0,1fr)" data-a="panel" data-v="dok/${x.id}"><b>${E(x.n)}</b><small style="grid-column:1">${x.st ? 'Berlaku' : 'Draf'}</small></button></li>`).join('')}</ul>` : '<p class="redup">Belum ada dokumen untuk elemen ini.</p>'}
          <div class="baris">${btn('Tambah dokumen', 'panel', 'dok/baru-' + k, 'b2')}${e.menu && boleh(e.menu) ? btn(`Buka ${NM[e.menu]}`, 'buka', e.menu, 'b2') : ''}</div></section>`
    ];
};

A.simpanEp = k => {
    const x = nilaiE(k);
    const s = D('ep.s', String(x.s));
    Object.assign(x, { s: s === 'x' ? 'x' : +s, c: D('ep.c', x.c).trim(), pj: D('ep.pj', x.pj), tg: D('ep.tg', x.tg) });
    lupa('ep.');
    S.panel = null;
    kabar(`${k} tersimpan: ${STE[x.s].toLowerCase()}. ${AKRE[epK(k).bab].s} sekarang ${kom(nilaiBab(epK(k).bab).v)}%.`);
};

const POLA_SOP = n => `${n}\n\n1. Tujuan\n\n2. Ruang lingkup\n\n3. Penanggung jawab\n\n4. Langkah pelaksanaan\n\n5. Dokumen terkait`;

PANEL.dok = v => {
    const baruD = String(v).startsWith('baru');
    const d = baruD ? { n: '', ep: v.length > 5 ? [v.slice(5)] : [], st: 1, exp: '', berkas: '', isi: '' } : S.akre.dok.find(x => x.id === +v);
    const ep = D('dok.ep', d.ep.join(',')).split(',').filter(Boolean);
    /* elemen yang baru dipilih langsung masuk daftar */
    if (D('dok.tambah')) {
        ep.push(D('dok.tambah'));
        S.d['dok.ep'] = ep.join(',');
        S.d['dok.tambah'] = '';
    }
    return [
        baruD ? 'Tambah dokumen' : E(d.n),
        `${fld('Nama dokumen', 'dok.n', { isi: d.n, ph: 'Misalnya: SOP penerimaan resep' })}
        <div><span class="lab">Berkas</span><input type="file" class="sembunyi" id="berkasD"><div class="baris"><label class="btn b2" for="berkasD">Pilih berkas</label><span class="redup">${E(D('dok.berkas', d.berkas)) || 'Belum ada'}</span></div></div>
        <div class="medan" style="grid-template-columns:1fr 1fr">${fld('Keadaan', 'dok.st', { isi: String(d.st), pil: [['1', 'Berlaku'], ['0', 'Masih draf']] })}${fld('Berlaku sampai (opsional)', 'dok.exp', { tipe: 'date', isi: d.exp })}</div>
        <section><h3>Bukti untuk elemen</h3>${ep.length ? `<ul class="epD">${ep.map(k => `<li><span><b class="tebal">${k}</b> ${E(epK(k)?.t || '')}</span><button type="button" class="x" data-a="lepasEp" data-v="${v}/${k}" aria-label="Lepas ${k}">${ik('silang')}</button></li>`).join('')}</ul>` : ''}
          ${fld('', 'dok.tambah', { x: 'aria-label="Tambah elemen"', pil: [['', 'Tambah elemen'], ...EP.filter(e => !ep.includes(e.k)).map(e => [e.k, `${e.k} ${e.t}`])] })}</section>
        ${fld('Tulis isinya di sini (opsional)', 'dok.isi', { luas: 1, isi: d.isi, ph: 'Untuk SOP yang belum punya berkas', x: 'rows="8"' })}
        <div class="baris">${btn('Simpan dokumen', 'simpanDok', v)}${D('dok.isi', d.isi) ? '' : btn('Pakai kerangka SOP', 'polaSop', v, 'b2')}</div>
        <p class="redup kecil">Di versi contoh ini hanya nama berkasnya yang disimpan. Berkasnya sendiri disimpan setelah ada server.</p>`
    ];
};

A.lepasEp = v => {
    const [id, k] = v.split('/');
    const d = S.akre.dok.find(x => x.id === +id);
    S.d['dok.ep'] = D('dok.ep', (d ? d.ep : id.length > 5 ? [id.slice(5)] : []).join(',')).split(',').filter(x => x !== k).join(',');
};

A.polaSop = v => {
    const n = D('dok.n', S.akre.dok.find(x => x.id === +v)?.n || '').trim();
    S.d['dok.isi'] = POLA_SOP(n || 'Nama SOP');
};

A.simpanDok = v => {
    const l = S.akre.dok;
    const d = l.find(x => x.id === +v);
    const asal = d || { n: '', ep: v.length > 5 ? [v.slice(5)] : [], st: 1, exp: '', berkas: '', isi: '' };
    const n = D('dok.n', asal.n).trim();
    if (n.length < 3)
        return kabar('Isi nama dokumennya.'), $('f-dok-n')?.focus(), false;
    const x = {
        n, ep: D('dok.ep', asal.ep.join(',')).split(',').filter(Boolean), st: +D('dok.st', String(asal.st)), exp: D('dok.exp', asal.exp),
        berkas: D('dok.berkas', asal.berkas), isi: D('dok.isi', asal.isi).trim(), tgl: isoTgl()
    };
    d ? Object.assign(d, x) : l.push({ id: Math.max(0, ...l.map(x => x.id)) + 1, ...x });
    lupa('dok.');
    S.panel = null;
    kabar(`${n} tersimpan.`);
};

document.addEventListener('change', e => {
    if (e.target.id === 'berkasD' && e.target.files[0]) {
        S.d['dok.berkas'] = e.target.files[0].name;
        gambar();
    }
});

A.excelAkre = () => {
    unduhExcel(`Penilaian akreditasi ${isoTgl()}`, [['Bab', 34], ['Elemen', 9], ['Yang dinilai', 60], ['Keadaan', 14], ['Nilai', 8], ['Catatan', 44], ['Penanggung jawab', 24], ['Tenggat', 13], ['Dokumen', 44]], EP.map(e => {
        const x = nilaiE(e.k);
        return [AKRE[e.bab].n, e.k, e.t, STE[x.s], x.s === 'x' ? '' : x.s, x.c, x.pj, x.tg ? new Date(x.tg + 'T00:00') : '', S.akre.dok.filter(d => d.ep.includes(e.k)).map(d => d.n).join(', ')];
    }));
    return false;
};
