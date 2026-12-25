/* Analisis Pareto: obat diurutkan dari penjualan terbesar, lalu dibagi menjadi kelas A sampai E */

const KELAS = {
    A: ['Penyumbang 80% penjualan pertama', 'Stoknya diperiksa tiap minggu, jangan sampai kosong.'],
    B: ['80% sampai 90%', 'Stoknya diperiksa dua minggu sekali.'],
    C: ['90% sampai 95%', 'Cukup diperiksa sebulan sekali.'],
    D: ['5% terakhir', 'Beli secukupnya saat hampir habis.'],
    E: ['Tidak terjual di rentang ini', 'Pertimbangkan promo, retur ke pemasok, atau berhenti membeli.']
};

/* nama bulan 0 = bulan ini, 1 = bulan lalu */
const kunciBln = n => {
    const d = new Date();
    return iso(new Date(d.getFullYear(), d.getMonth() - n, 15)).slice(0, 7);
};
const lakuBln = (o, n) => jum(Array.from({ length: n }, (_, i) => o.bln?.[kunciBln(i)] || 0));

const hitungPareto = (n = +D('parb', '3'), by = D('par', 'nilai')) => {
    const l = S.obat.filter(o => !o.titip).map(o => {
        const q = Math.max(0, lakuBln(o, n));
        return { o, q, rp: q * o.h, v: by === 'nilai' ? q * o.h : q };
    }).sort((a, b) => b.v - a.v);
    const tot = jum(l, x => x.v) || 1;
    let c = 0;
    return l.map(x => {
        const s = c / tot;
        c += x.v;
        return { ...x, porsi: x.v / tot, kum: c / tot, k: !x.v ? 'E' : s < .8 ? 'A' : s < .9 ? 'B' : s < .95 ? 'C' : 'D' };
    });
};

const rentangB = n => `${bulanT(kunciBln(n - 1))} sampai ${bulanT(kunciBln(0))}`;
const bulanT = k => new Date(k + '-15T12:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
const persen = x => `${kom(x * 100)}%`;
const pilihP = () => {
    const k = D('park', 'semua');
    return hitungPareto().filter(x => k === 'semua' || x.k === k);
};

const layarPareto = () => {
    const n = +D('parb', '3');
    const by = D('par', 'nilai');
    const semua = hitungPareto();
    const k = D('park', 'semua');
    const jm = x => semua.filter(y => y.k === x).length;
    const [r, lagi] = sebagian(pilihP(), 'pareto');
    const mx = semua[0]?.v || 1;
    return `<div class="baris ujung">
          <div><p class="besar">${jm('A')} dari ${semua.length} obat menyumbang 80% penjualan</p><p class="redup">${rentangB(n)}</p></div>
          <div class="baris">${saring('parb', [['3', '3 bulan'], ['6', '6 bulan'], ['12', '12 bulan']], '3')}${saring('par', [['nilai', 'Nilai'], ['jumlah', 'Jumlah']], 'nilai')}</div></div>
        <div class="tumpuk" style="gap:8px">${saring('park', [['semua', 'Semua kelas'], ...Object.keys(KELAS).map(x => [x, `Kelas ${x} (${jm(x)})`])], 'semua')}
          <p class="redup">${k === 'semua' ? 'Kelas A paling laku, kelas E tidak terjual sama sekali.' : `${KELAS[k][0]}. ${KELAS[k][1]}`}</p></div>
        ${tbl(['Obat', 'Kelas', 'Porsi', '>Terjual', '>Penjualan', '>Kumulatif', '>Stok'], r.map(x => R([
        `<b class="tebal">${E(x.o.n)}</b><br><span class="redup kecil">${E(x.o.kat)}</span>`,
        lenc(x.k, x.k === 'A' ? 'b' : x.k === 'E' ? '' : 'n'),
        `<span class="batang"><span class="r" style="display:block;min-width:110px"><i style="width:${x.v / mx * 100}%;${x.k === 'A' ? 'background:var(--biru)' : ''}"></i></span></span>`,
        x.q ? `${N(x.q)}<br><span class="redup kecil">${E(x.o.s)}</span>` : '0',
        rp(x.rp),
        x.v ? persen(x.kum) : '',
        N(x.o.stok)
    ], 'panel', 'obat/' + x.o.id, S.panel?.v == x.o.id)), 'Tidak ada obat di kelas ini.')}${lagi}`;
};

const judulP = () => `${D('park', 'semua') === 'semua' ? 'semua kelas' : 'kelas ' + D('park')}, ${rentangB(+D('parb', '3'))}`;

A.excelPareto = () => {
    unduhExcel(`Analisis Pareto ${judulP()}`, [['Kelas', 8], ['Kode', 9], ['Obat', 32], ['Kategori', 26], ['Satuan', 10], ['Terjual', 11], ['Penjualan', 15], ['Porsi (%)', 10], ['Kumulatif (%)', 13], ['Stok', 10]], pilihP().map(x => [
        x.k, x.o.kode, x.o.n, x.o.kat, x.o.s, x.q, x.rp, Math.round(x.porsi * 1000) / 10, Math.round(x.kum * 1000) / 10, x.o.stok
    ]));
    return false;
};

A.cetakPareto = () => {
    dialog(`${kop()}<p class="besar">Analisis Pareto</p><p class="redup" style="margin-bottom:14px">${E(judulP()[0].toUpperCase() + judulP().slice(1))}, dicetak ${tglId(isoTgl())}</p>
        <table class="cetakT"><thead><tr><th>Kelas</th><th>Obat</th><th class="kn">Terjual</th><th class="kn">Penjualan</th><th class="kn">Kumulatif</th><th class="kn">Stok</th></tr></thead><tbody>${pilihP().map(x => `<tr><td>${x.k}</td><td>${E(x.o.n)}</td><td class="kn">${N(x.q)} ${E(x.o.s)}</td><td class="kn">${rp(x.rp)}</td><td class="kn">${x.v ? persen(x.kum) : ''}</td><td class="kn">${N(x.o.stok)}</td></tr>`).join('')}</tbody></table>`, 1, 'kertasD');
    return false;
};
