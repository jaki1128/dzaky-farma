/* Keuangan: ringkasan, laporan, buku besar, serta hutang dan piutang.
   Klinik, praktik dokter, dan apotek dihitung terpisah. Hitungannya di laporan.js */

const bagU = () => D('ku.b', 'semua');

/* rentang yang dipilih: { a, b, n: tulisannya, banding: rentang pembandingnya } */
const rentang = () => {
    const p = D('ku.r', 'bulan');
    const kini = new Date();
    const H = (y, m, d) => iso(new Date(y, m, d, 12));
    const [th, bl, tg] = [kini.getFullYear(), kini.getMonth(), kini.getDate()];
    const ini = isoTgl();
    const bulanL = H(th, bl - 1, Math.min(tg, new Date(th, bl, 0).getDate()));
    if (p === 'hari')
        return { a: ini, b: ini, n: 'hari ini', banding: [isoTgl(-1), isoTgl(-1), 'kemarin'] };
    if (p === '7')
        return { a: isoTgl(-6), b: ini, n: '7 hari terakhir', banding: [isoTgl(-13), isoTgl(-7), '7 hari sebelumnya'] };
    if (p === 'lalu')
        return { a: H(th, bl - 1, 1), b: H(th, bl, 0), n: new Date(th, bl - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }), bulan: 1 };
    if (p === 'pilih') {
        const a = D('uA', awalRinci()) || awalRinci();
        const b = D('uB', ini) || ini;
        return { a: a < b ? a : b, b: a < b ? b : a, n: `${tglId(a < b ? a : b, pendekT)} sampai ${tglId(a < b ? b : a, pendekT)}` };
    }
    return { a: H(th, bl, 1), b: ini, n: 'bulan ini', banding: [H(th, bl - 1, 1), bulanL, `1 sampai ${tglId(bulanL, pendekT)}`] };
};

const pilihRentang = () => `<div class="baris">${saring('ku.r', [['hari', 'Hari ini'], ['7', '7 hari'], ['bulan', 'Bulan ini'], ['lalu', 'Bulan lalu'], ['pilih', 'Pilih tanggal']], 'bulan')}${D('ku.r') === 'pilih'
    ? `<span class="baris tglU">${fld('', 'uA', { tipe: 'date', isi: awalRinci(), x: `min="${awalRinci()}" max="${isoTgl()}" aria-label="Dari tanggal"` })}<span class="redup">sampai</span>${fld('', 'uB', { tipe: 'date', isi: isoTgl(), x: `min="${awalRinci()}" max="${isoTgl()}" aria-label="Sampai tanggal"` })}</span>`
    : ''}</div>`;

const kepalaU = () => `<div class="kepalaU">${saring('ku.b', Object.entries(BAGIAN), 'semua')}${pilihRentang()}</div>`;

/* perbandingan dengan rentang sebelumnya. balik = 1 bila naik berarti kurang baik */
const bandingU = (kini, dulu, nama, balik) => {
    const t = naikTurun(kini, dulu);
    if (!t)
        return '';
    const buruk = t !== 'sama' && (kini < dulu) !== !!balik;
    return `<small class="${buruk && Math.abs(persenBeda(kini, dulu)) >= 5 ? 'merah' : ''}">${t} dari ${nama}</small>`;
};

/* satu batang: ke mana perginya setiap Rp100.000 */
const RINCI_U = [
    ['Harga beli obat', ['hpp', 'setoran'], '#2727dd'],
    ['Bagian dokter', ['bagiDokter'], '#5b63e6'],
    ['Bagian klinik', ['bagiKlinik'], '#8c93f0'],
    ['Bahan tindakan', ['bahan'], '#8c93f0'],
    ['Gaji pegawai', ['gaji'], '#b9bff0'],
    ['Biaya lain', ['listrik', 'rawat', 'atk', 'promosi', 'selisih', 'bebanLain'], '#dcdffa']
];

const batangSeratus = h => {
    if (h.dapat <= 0)
        return '';
    const l = RINCI_U.map(([n, a, w]) => [n, jum(a, x => h.m[x] || 0), w]).filter(x => x[1] > 0);
    if (h.laba > 0)
        l.push(['Laba', h.laba, '#efc325']);
    const t = jum(l, x => x[1]);
    return `<section class="tumpuk">
          <h2>Dari setiap Rp100.000 yang masuk</h2>
          <div class="seratus" role="img" aria-label="${l.map(x => `${x[0]} ${rp(x[1] / h.dapat * 1e5)}`).join(', ')}">${l.map(x => `<i style="flex:${x[1] / t};background:${x[2]}"></i>`).join('')}</div>
          <ul class="kunciS">${l.map(x => `<li><i style="background:${x[2]}"></i><span>${x[0]}</span><b class="angka">${rp(Math.round(x[1] / h.dapat * 1e3) * 100)}</b></li>`).join('')}</ul>
          ${h.laba < 0 ? `<p class="merah tebal">Biayanya lebih besar ${rp(-h.laba)} dari pendapatan.</p>` : ''}
        </section>`;
};

/* pendapatan per hari di rentang itu */
const tiangU = (r, bag) => {
    const m = {};
    jurnalA(r.a, r.b).forEach(x => (m[x.tgl] ||= []).push(x));
    const l = [];
    for (let t = r.a; t <= r.b && l.length < 62; t = tambahHari(t, 1))
        l.push([t, hitungLR(m[t] || [], bag).dapat]);
    if (l.length < 3)
        return '';
    const mx = Math.max(...l.map(x => x[1]), 1);
    const p = l.find(x => x[0] === D('ku.h')) || l.reduce((a, b) => b[1] > a[1] ? b : a);
    return `<section class="tumpuk">
          <div><h2>Pendapatan per hari</h2>
          <p class="redup">${tglId(p[0], { weekday: 'long', day: 'numeric', month: 'long' })}: <b class="tebal" style="color:var(--tinta)">${rp(p[1])}</b>${p[1] === mx && !D('ku.h') ? ', yang paling ramai' : ''}</p></div>
          <div class="tiang${l.length > 20 ? ' rapat' : ''}">${l.map(([t, v]) => `<button type="button" id="tu-${t}" data-a="set" data-v="ku.h=${t}" aria-pressed="${t === p[0]}" aria-label="${tglId(t)}: ${rp(v)}"><i style="height:${v / mx * 96}%"></i></button>`).join('')}</div>
          <div class="sumbu">${l.map(([t], i) => `<span class="${t === p[0] ? 'u' : ''}">${l.length <= 16 || t === p[0] || i % 5 === 0 && Math.abs(i - l.indexOf(p)) > 1 ? +t.slice(8) : ''}</span>`).join('')}</div>
        </section>`;
};

/* lima pemeriksaan sederhana untuk seluruh usaha. b = 1 baik, 0 perlu diperhatikan */
const sehatU = () => {
    const s = neracaS(isoTgl()).m;
    const bln = S.rekap.at(-1);
    const l = hitungLR([bln]);
    const uang = jum(UANG, a => s[a] || 0);
    const hutang = -((s.pemasok || 0) + (s.titipan || 0) + (s.dokter || 0));
    const sebulan = l.biaya;
    const tahan = uang / sebulan;
    const untung = l.laba / l.dapat * 100;
    const usaha = l.beban / l.dapat * 100;
    const stokH = (s.stok || 0) / ((l.m.hpp || 1) / 30);
    const nb = new Date(bln.bln + '-15T12:00').toLocaleDateString('id-ID', { month: 'long' });
    return [
        [tahan >= 1, `Uang yang ada cukup untuk ${kom(tahan)} bulan biaya`, tahan >= 3 ? 'Sudah aman untuk keadaan mendadak.' : tahan >= 1 ? 'Sebaiknya disiapkan sampai 3 bulan.' : 'Kurang dari sebulan, tahan dulu belanja yang bisa ditunda.'],
        [uang >= hutang, `Hutang ${juta(hutang)}, uangnya ${juta(uang)}`, uang >= hutang ? 'Semua hutang bisa dibayar dari uang yang ada.' : 'Uangnya belum cukup untuk melunasi semua hutang.'],
        [untung >= 5, `Laba ${nb} ${kom(untung)}% dari pendapatan`, untung >= 5 ? 'Usahanya untung setelah semua biaya dibayar.' : 'Tipis, periksa harga jual dan biaya usaha.'],
        [usaha <= 35, `Gaji dan biaya usaha ${kom(usaha)}% dari pendapatan`, usaha <= 35 ? 'Masih wajar.' : 'Di atas 35%, cari biaya yang bisa dikurangi.'],
        [stokH <= 60, `Stok obat cukup untuk ${Math.round(stokH)} hari penjualan`, stokH <= 60 ? 'Uang yang tersimpan di stok masih wajar.' : 'Terlalu banyak uang tertahan di rak.']
    ];
};

const layarRingkas = (r, bag) => {
    if (bag === 'praktik')
        return layarPraktik(r);
    const h = hitungLR(jurnalA(r.a, r.b), bag);
    const d = r.banding ? hitungLR(jurnalA(r.banding[0], r.banding[1]), bag) : r.bulan ? hitungLR([S.rekap.at(-2)], bag) : null;
    const nd = r.banding?.[2] || (r.bulan ? new Date(S.rekap.at(-2).bln + '-15T12:00').toLocaleDateString('id-ID', { month: 'long' }) : '');
    const gajiB = D('ku.r', 'bulan') === 'bulan' && !h.m.gaji && S.peg.some(p => !sudahG(p));
    return `<dl class="ringkas">
          <div><dt>Pendapatan</dt><dd>${rp(h.dapat)}${d ? bandingU(h.dapat, d.dapat, nd) : ''}</dd></div>
          <div><dt>Biaya</dt><dd>${rp(h.biaya)}${d ? bandingU(h.biaya, d.biaya, nd, 1) : ''}</dd></div>
          <div><dt>${h.laba < 0 ? 'Rugi' : 'Laba'}</dt><dd>${rp(h.laba)}${d ? bandingU(h.laba, d.laba, nd) : ''}</dd></div>
        </dl>${gajiB ? '<p class="redup">Gaji pegawai bulan ini belum dibayar, jadi belum ikut mengurangi laba.</p>' : ''}
        <div class="dua lebarK">${batangSeratus(h)}${tiangU(r, bag)}</div>
        ${bag === 'semua' ? `<section class="tumpuk"><h2>Keadaan keuangan sekarang</h2><ul class="sehat">${sehatU().map(([b, j, k]) => `<li class="${b ? '' : 'awas'}">${ik(b ? 'cek' : 'seru')}<p><b class="tebal">${j}</b><br><span class="redup">${k}</span></p></li>`).join('')}</ul></section>` : ''}`;
};

/* hutang dan piutang, masing-masing dengan tombol untuk menyelesaikannya */
const layarHutang = () => {
    const f = S.beli.filter(x => sisaF(x) > 0).sort((a, b) => a.jt < b.jt ? -1 : 1);
    const t = S.obat.filter(o => o.titip && sisaSetor(o) > 0);
    const d = U4.map(u => [u, -saldo('dokter', u)]).filter(x => x[1] > 0);
    const bp = saldo('bpjs');
    const qr = saldo('qris');
    const hut = jum(f, sisaF) + jum(d, x => x[1]) - saldo('titipan');
    return `<dl class="ringkas">
          <div><dt>Harus dibayar</dt><dd>${rp(hut)}</dd></div>
          <div><dt>Akan diterima</dt><dd>${rp(bp + qr)}</dd></div>
        </dl>
        <div class="dua lebarK">
          <section class="tumpuk"><h2>Harus dibayar</h2>
            ${tbl(['Kepada', 'Kapan', '>Jumlah'], [
        ...f.map(x => R([`<b class="tebal">${E(S.pemasok[x.pem].n)}</b><br><span class="redup kecil">Faktur ${E(x.faktur)}</span>`, hariLagi(x.jt) <= 3 ? `<b class="merah tebal">${kapanJt(x)}</b>` : tglId(x.jt, pendekT), rp(sisaF(x))], boleh('beli') ? 'bukaFaktur' : '', x.no)),
        ...d.map(([u, v]) => R([`<b class="tebal">${E(UNIT[u].dok)}</b><br><span class="redup kecil">Bagian dokter</span>`, 'Akhir bulan', rp(v)], 'panel', 'bayarDok/' + u, S.panel?.v === u)),
        ...t.map(o => [`<b class="tebal">${E(o.titip.pem)}</b><br><span class="redup kecil">Titipan ${E(o.n)}</span>`, 'Akhir bulan', rp(sisaSetor(o) * o.b)])
    ], 'Tidak ada hutang.')}
          </section>
          <section class="tumpuk"><h2>Akan diterima</h2>
            ${tbl(['Dari', '>Jumlah', ''], [
        bp > 0 && [`<b class="tebal">BPJS Kesehatan</b><br><span class="redup kecil">Klaim pasien umum dan gigi</span>`, rp(bp), btn('Sudah cair', 'panel', 'cair/bpjs', 'b2 pas')],
        qr > 0 && [`<b class="tebal">Penyedia QRIS</b><br><span class="redup kecil">Biasanya cair hari berikutnya</span>`, rp(qr), btn('Sudah cair', 'panel', 'cair/qris', 'b2 pas')]
    ].filter(Boolean), 'Tidak ada yang ditunggu.')}
          </section></div>`;
};

PANEL.cair = v => [
    v === 'bpjs' ? 'Klaim BPJS cair' : 'QRIS masuk rekening',
    `<p class="redup">Tercatat ${rp(saldo(v))} yang belum cair. Isi jumlah yang benar-benar masuk ke rekening.</p>
    ${fld('Masuk ke rekening (Rp)', 'cr.n', { rp: 1, isi: N(saldo(v)) })}
    <div>${btn('Simpan', 'cair', v)}</div>`
];

A.cair = v => {
    const s = saldo(v);
    const n = angkaD('cr.n', N(s));
    if (!n || n > s)
        return kabar(`Isi jumlahnya, paling banyak ${rp(s)}.`), false;
    catat('klaim', v === 'bpjs' ? 'Klaim BPJS cair' : 'QRIS masuk rekening', [['bank', n], [v, -n]], { b: 'klinik', s: '' });
    lupa('cr.');
    S.panel = null;
    kabar(`${rp(n)} masuk ke rekening.`);
};

/* jenis pengeluaran: [akun, tulisan] */
const JENIS_KELUAR = [['atk', 'Nota dan alat tulis'], ['rawat', 'Kebersihan dan perawatan'], ['listrik', 'Listrik, air, dan internet'], ['promosi', 'Promosi'], ['bebanLain', 'Biaya lain']];

PANEL.keluar = v => {
    const j = D('kel.j', 'atk');
    return [
        'Catat pengeluaran',
        `${fld('Untuk apa', 'kel.t', { ph: 'Misalnya: beli kertas nota' })}
        ${fld('Jenis', 'kel.j', { pil: [...JENIS_KELUAR, ...(kelola() ? [['prive', 'Diambil pemilik']] : [])] })}
        <div class="medan" style="grid-template-columns:1fr 1fr">${j === 'prive' ? '' : fld('Biaya bagian', 'kel.b', { pil: [['apotek', 'Apotek'], ['klinik', 'Klinik']] })}${fld('Dibayar dari', 'kel.c', { isi: v === 'Tunai' ? 'Tunai' : 'Transfer', pil: [['Tunai', 'Uang di laci'], ['Transfer', 'Rekening bank']] })}</div>
        ${fld('Jumlah (Rp)', 'kel.n', { ph: '50.000', rp: 1 })}
        <div>${btn('Simpan', 'keluarkan', v)}</div>`
    ];
};

A.keluarkan = v => {
    const t = D('kel.t').trim();
    const n = angkaD('kel.n');
    const j = D('kel.j', 'atk');
    const c = D('kel.c', v === 'Tunai' ? 'Tunai' : 'Transfer');
    if (!t || !n)
        return kabar('Isi keperluan dan jumlahnya.'), false;
    if (c === 'Tunai' && !S.shift.t)
        return kabar('Buka shift dulu, uangnya diambil dari laci.'), false;
    if (c === 'Tunai' && n > saldo('kas'))
        return kabar(`Uang di laci tinggal ${rp(saldo('kas'))}.`), false;
    catat(j === 'prive' ? 'prive' : 'biaya', t, [j === 'prive' ? [j, n] : [j, n, D('kel.b', 'apotek')], [KAS[c], -n]]);
    lupa('kel.');
    S.panel = null;
    kabar(`${rp(n)} tercatat keluar dari ${c === 'Tunai' ? 'laci' : 'rekening'}.`);
};

HAL.keuangan = {
    sub: () => 'Klinik, praktik dokter, dan apotek dihitung terpisah',
    tab: () => [['ringkas', 'Ringkasan'], ['laporan', 'Laporan'], ['buku', 'Buku besar'], ['hutang', 'Hutang dan piutang']],
    alat: t => (/laporan|buku/.test(t) ? btn('Unduh Excel', 'excelUang', t, 'b2') : '') + btn('Catat pengeluaran', 'panel', 'keluar/Transfer'),
    isi(t) {
        const r = rentang();
        const b = bagU();
        return t === 'hutang' ? layarHutang() : kepalaU() + { ringkas: layarRingkas, laporan: layarLaporan, buku: layarBuku }[t](r, b);
    }
};
