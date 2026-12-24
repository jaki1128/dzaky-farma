/* Pegawai */

HAL.absensi = {
    tab: () => [['hari', 'Hari ini'], ['rekap', 'Rekap bulan ini']],
    isi(t) {
        const luas = punya('admin') || punya('pemilik');
        const l = luas ? S.peg : S.peg.filter(p => p.n === aku().n);
        return (luas
            ? ''
            : '<p class="redup">Anda melihat absensi sendiri. Absensi semua pegawai hanya terbuka untuk Admin dan Pemilik.</p>') + (t === 'rekap'
            ? tbl(['Pegawai', '>Hadir', '>Terlambat'], l.map(p => [nm(p.n, p.j), p.hadir + ' hari', p.telat + ' kali']))
            : tbl(['Pegawai', 'Masuk', 'Pulang', 'Keterangan', ''], l.map(p => [
                nm(p.n, p.j),
                p.masuk || 'Belum',
                p.pulang || 'Belum',
                !p.masuk ? lenc('Belum absen') : p.masuk > '08.00' && p.masuk < '08.30' ? lenc('Terlambat') : 'Tepat waktu',
                p.n === aku().n && !p.pulang ? btn(p.masuk ? 'Absen pulang' : 'Absen masuk', 'absen', S.peg.indexOf(p), 'b2 pas') : ''
            ])));
    }
};

const sat = (n, s) => n + (s === '%' ? '' : ' ') + s;

const slip = p => {
    const b = kpiN(p) >= 95 ? 300000 : 0;
    const t = p.telat * 25000;
    return { b, t, bersih: p.pokok + p.tunj + b - t };
};

HAL.kpi = { isi() {
        const r = S.peg.map((p, i) => [p, kpiN(p), i]).sort((a, b) => b[1] - a[1]);
        return `<p class="besar">${r.filter(x => x[1] >= 95).length} dari ${r.length} pegawai mencapai target bulan ini</p>${tbl(['Pegawai', 'Capaian', '>Nilai'], r.map(([p, n, i]) => R([
            nm(p.n, p.j),
            `<span class="batang"><span class="r" style="display:block;min-width:120px"><i style="width:${n}%;${n >= 95 ? 'background:var(--biru)' : 'background:var(--merah)'}"></i></span></span>`,
            `<b class="tebal${n < 95 ? ' merah' : ''}">${n}</b>`
        ], 'panel', 'kpi/' + i, S.panel?.v == i)))}<p class="redup">Nilai adalah rata-rata capaian dibanding target, paling tinggi 100. Ukurannya masih usulan.</p>`;
    } };

PANEL.kpi = v => {
    const p = S.peg[v];
    return [
        E(p.n),
        `<p class="redup">${p.j}, nilai <b class="tebal" style="color:var(--tinta)">${kpiN(p)}</b></p>${p.kpi.map(k => `<section>
              <p>${k[0]}</p>${dafis([
            ['Target', sat(k[1], k[3])],
            ['Capaian', k[2] < k[1] ? `<b class="merah tebal">${sat(k[2], k[3])}</b>` : sat(k[2], k[3])]
        ])}</section>`)
            .join('')}`
    ];
};

HAL.gaji = {
    sub: () => hr(0, { month: 'long', year: 'numeric' }),
    isi() {
        const l = S.peg.filter(p => !p.dibayar);
        return `<p class="besar">${l.length ? `${rp(jum(l, p => slip(p).bersih))} belum dibayar` : 'Semua gaji bulan ini sudah dibayar'}</p>${tbl(['Pegawai', '>Gaji pokok', '>Tambahan', '>Potongan', '>Diterima', 'Status'], S.peg.map((p, i) => {
            const s = slip(p);
            return R([
                nm(p.n, p.j),
                rp(p.pokok),
                rp(p.tunj + s.b),
                s.t ? rp(s.t) : '',
                `<b class="tebal">${rp(s.bersih)}</b>`,
                p.dibayar ? lenc('Dibayar', 'b') : lenc('Belum', 'n')
            ], 'panel', 'slip/' + i, S.panel?.v == i);
        }))}<p class="redup">Bonus Rp300.000 untuk KPI 95 ke atas dan potongan Rp25.000 per telat adalah contoh aturan. Pajak dan iuran BPJS belum dihitung.</p>`;
    }
};

PANEL.slip = v => {
    const p = S.peg[v];
    const s = slip(p);
    return [
        'Slip gaji',
        `<div class="nm">${av(p.n)}<span><b class="tebal">${E(p.n)}</b><br><span class="redup kecil">${p.j}</span></span></div>${dafis([
            ['Gaji pokok', rp(p.pokok)],
            ['Tunjangan', rp(p.tunj)],
            ['Bonus KPI', rp(s.b)],
            [`Terlambat ${p.telat} kali`, rp(-s.t)],
            ['Hadir', p.hadir + ' hari']
        ])}<div>
              <p class="redup">Diterima</p>
              <p class="besar">${rp(s.bersih)}</p>
            </div>
            <div>${p.dibayar ? lenc('Sudah dibayar', 'b') : btn('Tandai sudah dibayar', 'gaji', v)}</div>`
    ];
};

A.gaji = v => {
    const p = S.peg[v];
    p.dibayar = true;
    catat('Gaji ' + p.n, 0, slip(p).bersih, 'Transfer', 'keluar');
    kabar(`Gaji ${p.n} ditandai dibayar dan masuk ke keuangan.`);
};
