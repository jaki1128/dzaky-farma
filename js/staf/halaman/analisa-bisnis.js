/* Analisa bisnis: arah usaha, obat yang menguntungkan dan yang menahan uang, dan keramaian klinik.
   Semua angkanya dihitung dari buku besar, stok, dan kunjungan */

const namaBln = (b, p = { month: 'long' }) => new Date(b + '-15T12:00').toLocaleDateString('id-ID', p);

/* satu tiang tiap bulan: bagian bawah biaya, sisanya laba. Bulan yang rugi, kelebihan biayanya merah */
const grafikB = l => {
    const mx = Math.max(...l.map(x => Math.max(x.dapat, x.biaya)));
    const t = (v, d = 0) => kom(v / 1e6, d);
    return `<div class="tiangB" role="img" aria-label="${l.map(x => `${namaBln(x.bln)}: pendapatan ${t(x.dapat)} juta, ${x.laba < 0 ? 'rugi' : 'laba'} ${t(Math.abs(x.laba), 1)} juta`).join('; ')}">${l.map(x => `<div><b class="angka">${t(x.dapat)}</b>
          <span class="tg" style="height:${Math.max(x.dapat, x.biaya) / mx * 210}px"><i class="${x.laba < 0 ? 'r' : 'l'}" style="flex:${Math.abs(x.laba)}"></i><i style="flex:${Math.min(x.dapat, x.biaya)}"></i></span>
          <span>${namaBln(x.bln, { month: 'short' })}</span><small class="angka${x.laba < 0 ? ' merah' : ''}"><span>${x.laba < 0 ? 'rugi' : 'laba'} </span>${t(Math.abs(x.laba), 1)}</small></div>`).join('')}</div>`;
};

const layarArah = () => {
    const l = S.rekap.map(r => ({ bln: r.bln, ...hitungLR([r]) }));
    const [a, z] = [l[0], l.at(-1)];
    const b = l.at(-2);
    const sumber = [['Obat di apotek', ['obat', 'jualTitip']], ['Penjualan online', ['online']], ['Periksa dan tindakan', ['jasa', 'tindakan']], ['Laboratorium', ['lab']], ['Rawat inap', ['ranap']], ['Lain-lain', ['lain']]]
        .map(([n, k]) => [n, -jum(k, x => z.m[x] || 0), -jum(k, x => b.m[x] || 0)]).filter(x => x[1]).sort((p, q) => q[1] - p[1]);
    const naik = [...sumber].sort((p, q) => (q[1] - q[2]) - (p[1] - p[2]))[0];
    return `<p class="besar" style="max-width:38ch">Laba ${namaBln(z.bln)} ${juta(z.laba)}, ${naikTurun(z.laba, b.laba)} dari ${namaBln(b.bln)}. Kenaikan terbesar dari ${naik[0].toLowerCase()}.</p>
        <section class="tumpuk">
          <div class="baris ujung"><h2>Pendapatan tiap bulan (juta rupiah)</h2>
            <div class="kunci"><span><i style="background:var(--biru);border:0"></i>Laba</span><span><i style="background:#c9ceef;border:0"></i>Dipakai untuk biaya</span></div></div>
          ${grafikB(l)}
        </section>
        <div class="dua lebarK">
          <section class="tumpuk"><h2>Sumber pendapatan ${namaBln(z.bln)}</h2>
            <ul class="batang" style="--l:190px">${sumber.map((x, i) => `<li class="${i ? '' : 'u'}"><span>${x[0]}</span><span class="r"><i style="width:${x[1] / sumber[0][1] * 100}%"></i></span><em>${juta(x[1])}</em></li>`).join('')}</ul></section>
          <section class="tumpuk"><h2>Tiap bulan</h2>${tbl(['Bulan', '>Pendapatan', '>Laba'], [...l].reverse().map(x => [namaBln(x.bln), juta(x.dapat), `${juta(x.laba)}<br><span class="redup kecil">${kom(x.laba / x.dapat * 100)}%</span>`]))}</section>
        </div>
        <p class="redup">Bulan yang sedang berjalan belum dihitung. ${a.laba > 0 ? `Sejak ${namaBln(a.bln)}, laba ${naikTurun(z.laba, a.laba)}.` : ''}</p>`;
};

/* untung satu obat selama 30 hari, dan berapa hari stoknya cukup */
const untung30 = o => (o.h - o.b) * o.jual;

const layarObatB = () => {
    const l = S.obat.filter(o => !o.titip);
    const top = [...l].filter(o => o.jual).sort((a, b) => untung30(b) - untung30(a)).slice(0, 8);
    const semua = jum(l, untung30);
    /* yang tidak pernah terjual dihitung paling lama */
    const lamaH = o => cukupHari(o) ?? 9999;
    const diam = l.filter(o => o.stok > 0).sort((a, b) => lamaH(b) - lamaH(a)).slice(0, 7);
    const tahan = diam.filter(o => lamaH(o) > 60).length;
    const tipisU = l.filter(o => o.h && (o.h - (o.ba || o.b)) / o.h < .15).slice(0, 6);
    const porsi = Math.round(jum(top.slice(0, 5), untung30) / semua * 100);
    return `<p class="besar" style="max-width:38ch">Lima obat teratas memberi ${porsi}% untung penjualan obat</p>
        <div class="dua lebarK">
          <section class="tumpuk"><h2>Paling menguntungkan, 30 hari</h2>
            <ul class="batang" style="--l:200px">${top.map((o, i) => `<li class="${i ? '' : 'u'}"><span>${E(o.n)}</span><span class="r"><i style="width:${untung30(o) / untung30(top[0]) * 100}%"></i></span><em>${juta(untung30(o))}</em></li>`).join('')}</ul></section>
          <section class="tumpuk"><h2>Paling lama habisnya</h2>
            ${tbl(['Obat', '>Cukup untuk', '>Nilai stok'], diam.map(o => [`<b class="tebal">${E(o.n)}</b><br><span class="redup kecil">${N(o.stok)} ${E(o.s)}</span>`, lamaH(o) > 60 ? `<b class="merah tebal">${o.jual ? `${N(lamaH(o))} hari` : 'Tidak terjual'}</b>` : `${N(lamaH(o))} hari`, rp(o.stok * o.b)]))}
            <p class="redup">${tahan ? `${tahan} obat cukup untuk lebih dari 60 hari. Tahan dulu pembeliannya, uangnya tertahan di rak.` : 'Semua stok habis dalam 60 hari, tidak ada uang yang tertahan di rak.'}</p></section>
        </div>
        ${tipisU.length ? `<section class="tumpuk"><h2>Untungnya tipis</h2>${tbl(['Obat', '>Harga beli', '>Harga jual', '>Untung'], tipisU.map(o => [`<b class="tebal">${E(o.n)}</b>`, rp(o.ba), rp(o.h), `<b class="merah tebal">${untungO(o)}%</b>`]))}</section>` : ''}`;
};

const layarKlinikB = () => {
    const r = { a: isoTgl().slice(0, 8) + '01', b: isoTgl() };
    const d = new Date();
    const lalu = { a: awalRinci(), b: iso(new Date(d.getFullYear(), d.getMonth() - 1, Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth(), 0).getDate()), 12)) };
    const l = U4.map(u => [u, hitungPraktik(u, r), hitungPraktik(u, lalu)]);
    const mr = Math.max(...S.ramai);
    const p = jum(l, x => x[1].pasien);
    const pl = jum(l, x => x[2].pasien);
    const pucuk = 8 + S.ramai.indexOf(mr);
    return `<p class="besar" style="max-width:38ch">${N(p)} kunjungan bulan ini, ${naikTurun(p, pl)} dari tanggal yang sama bulan lalu</p>
        <div class="dua lebarK">
          <section class="tumpuk"><h2>Kunjungan tiap klinik</h2>${tbl(['Klinik', '>Bulan ini', '>Bulan lalu', '>Rata-rata bayar'], l.map(([u, x, y]) => [`<b class="tebal">${UNIT[u].n}</b><br><span class="redup kecil">${UNIT[u].dok}</span>`, N(x.pasien), N(y.pasien), x.pasien ? rp((x.jasa + x.tindakan) / x.pasien) : '']))}<p class="redup">Rata-rata bayar hanya jasa periksa dan tindakan, tanpa obat.</p></section>
          <section class="tumpuk"><h2>Jam paling ramai</h2>
            <ul class="batang" style="--l:52px">${S.ramai.map((n, i) => `<li class="${n === mr ? 'u' : ''}"><span class="angka">${String(8 + i).padStart(2, '0')}.00</span><span class="r"><i style="width:${n / mr * 100}%"></i></span><em>${n} pasien</em></li>`).join('')}</ul>
            <p class="redup">Tambah petugas pendaftaran sekitar pukul ${String(pucuk).padStart(2, '0')}.00.</p></section>
        </div>`;
};

HAL.bisnis = {
    sub: () => 'Dari catatan enam bulan terakhir',
    tab: () => [['arah', 'Arah usaha'], ['obat', 'Obat'], ['klinik', 'Klinik']],
    isi: t => ({ arah: layarArah, obat: layarObatB, klinik: layarKlinikB })[t]()
};
