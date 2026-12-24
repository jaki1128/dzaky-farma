/* Laporan analisa bisnis */

HAL.bisnis = {
    sub: () => 'Enam bulan terakhir',
    isi() {
        const b = S.bisnis;
        const L = { apotek: 'Apotek', klinik: 'Klinik', lab: 'Laboratorium', online: 'Penjualan online' };
        const ks = Object.keys(L);
        const tt = b.apotek.map((_, i) => jum(ks, k => b[k][i]));
        const lb = tt.map((t, i) => t - b.biaya[i]);
        const g = ks.map(k => [L[k], b[k][5] - b[k][0]]).sort((x, y) => y[1] - x[1])[0];
        const bl = i => {
            const d = new Date();
            d.setDate(1);
            d.setMonth(d.getMonth() - 5 + i);
            return d.toLocaleDateString('id-ID', { month: 'short' });
        };
        const mr = Math.max(...S.ramai);
        const X = i => 40 + i * 128;
        const Y = v => 214 - v / 80 * 200;
        const gr = a => a.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join('');
        return `<p class="besar" style="max-width:34ch">Laba kotor naik dari ${lb[0]} juta menjadi ${lb[5]} juta, paling banyak dari ${g[0].toLowerCase()}</p>
<section class="tumpuk">
              <div class="baris ujung">
                <h2>Pemasukan dan biaya (juta rupiah)</h2>
                <div class="kunci"><span><i style="background:var(--biru);border:0"></i>Pemasukan</span><span><i style="background:#a4a8c4;border:0"></i>Biaya</span><span><i style="background:var(--muda);border:0"></i>Laba kotor</span></div>
              </div><svg class="grafik" viewBox="0 0 740 244" role="img" aria-label="Pemasukan naik dari ${tt[0]} ke ${tt[5]} juta, biaya dari ${b.biaya[0]} ke ${b.biaya[5]} juta">${[0, 20, 40, 60, 80].map(v => `<line class="g" x1="34" x2="712" y1="${Y(v)}" y2="${Y(v)}"/><text x="24" y="${Y(v) + 4}" text-anchor="end">${v}</text>`)
            .join('')}<path d="${gr(tt)}${b.biaya.map((v, i) => `L${X(5 - i)} ${Y(b.biaya[5 - i])}`).join('')}Z" fill="#ecedff"/><path d="${gr(b.biaya)}" fill="none" stroke="#a4a8c4" stroke-width="2.500" stroke-linejoin="round"/><path d="${gr(tt)}" fill="none" stroke="#2727dd" stroke-width="3" stroke-linejoin="round"/>${tt.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="#2727dd"/><text x="${X(i)}" y="${Y(v) - 12}" text-anchor="middle" style="fill:var(--tinta);font-weight:600">${v}</text><text x="${X(i)}" y="${Y(b.biaya[i]) + 20}" text-anchor="middle">${b.biaya[i]}</text><text x="${X(i)}" y="238" text-anchor="middle">${bl(i)}</text>`)
            .join('')}</svg></section>
<div class="dua" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
              <section class="tumpuk">
                <h2>Sumber pemasukan bulan ini</h2>
                <ul class="batang">${ks.map((k, i) => `<li class="${i ? '' : 'u'}"><span>${L[k]}</span><span class="r"><i style="width:${b[k][5] / b.apotek[5] * 100}%"></i></span><em>${b[k][5]} jt, ${Math.round(b[k][5] / tt[5] * 100)}%</em></li>`)
            .join('')}</ul>
              </section>
              <section class="tumpuk">
                <h2>Jam paling ramai</h2>
                <ul class="batang" style="--l:52px">${S.ramai.map((n, i) => `<li class="${n === mr ? 'u' : ''}"><span class="angka">${String(8 + i).padStart(2, '0')}.00</span><span class="r"><i style="width:${n / mr * 100}%"></i></span><em>${n} pasien</em></li>`)
            .join('')}</ul>
              </section></div>`;
    }
};
