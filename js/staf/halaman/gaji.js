/* Penggajian: gaji pokok ditambah tunjangan kinerja. Bagian jasa dokter dibayar terpisah di Keuangan */

const bulanG = () => isoTgl().slice(0, 7);
const sudahG = p => S.gajiBulan === bulanG() || p.dibayar === bulanG();

const slip = p => {
    const t = tunjK(S.peg.indexOf(p));
    return { ...t, bersih: p.pokok + t.v };
};

/* gaji pegawai yang bekerja untuk apotek dan klinik dibagi dua */
const catatGaji = (p, n) => catat('gaji', 'Gaji ' + p.n, p.bag === 'dua'
    ? [['gaji', Math.round(n / 2), 'apotek'], ['gaji', n - Math.round(n / 2), 'klinik'], ['bank', -n]]
    : [['gaji', n, p.bag], ['bank', -n]], { s: '' });

HAL.gaji = {
    sub: () => hr(0, { month: 'long', year: 'numeric' }),
    alat: () => btn('Unduh Excel', 'excelGaji', '', 'b2') + (S.peg.some(p => !sudahG(p)) ? btn('Bayar semua', 'gajiSemua') : ''),
    isi() {
        const l = S.peg.filter(p => !sudahG(p));
        const b = f => jum(S.peg, p => f(p) ? slip(p).bersih : 0);
        return `<dl class="ringkas"><div><dt>${l.length ? 'Belum dibayar' : 'Sudah dibayar semua'}</dt><dd>${rp(jum(l.length ? l : S.peg, p => slip(p).bersih))}<small>${l.length || S.peg.length} pegawai</small></dd></div>
              <div><dt>Ditanggung klinik</dt><dd>${rp(b(p => p.bag === 'klinik') + b(p => p.bag === 'dua') / 2)}</dd></div>
              <div><dt>Ditanggung apotek</dt><dd>${rp(b(p => p.bag === 'apotek') + b(p => p.bag === 'dua') / 2)}</dd></div></dl>
            ${tbl(['Pegawai', '>Gaji pokok', '>Tunjangan kinerja', '>Diterima', 'Keadaan'], S.peg.map((p, i) => {
            const s = slip(p);
            return R([nm(p.n, p.j), rp(p.pokok), `${rp(s.v)}<br><span class="redup kecil">nilai ${kom(s.n)}</span>`, `<b class="tebal">${rp(s.bersih)}</b>`, sudahG(p) ? lenc('Dibayar', 'b') : lenc('Belum', 'n')], 'panel', 'slip/' + i, S.panel?.v == i);
        }))}<p class="redup">Pajak dan iuran BPJS belum dihitung. Bagian jasa dokter dibayar terpisah, di Keuangan bagian Praktik dokter.</p>`;
    }
};

const isiSlip = p => {
    const s = slip(p);
    const u = U4.find(u => UNIT[u].dok === p.n);
    return dafis([
        ['Gaji pokok', rp(p.pokok)],
        [`Tunjangan kinerja<br><span class="kecil">KPI ${s.k}, absensi ${s.h}</span>`, rp(s.v)],
        ['<b class="tebal" style="color:var(--tinta)">Diterima</b>', `<b class="tebal">${rp(s.bersih)}</b>`],
        u && ['Jasa praktik, dibayar terpisah', rp(Math.max(0, -saldo('dokter', u)))]
    ]);
};

PANEL.slip = v => {
    const p = S.peg[v];
    const r = rekapA(+v);
    return [
        'Slip gaji',
        `<div class="nm">${av(p.n)}<span><b class="tebal">${E(p.n)}</b><br><span class="redup kecil">${E(p.j)}</span></span></div>${isiSlip(p)}
        ${dafis([['Hadir', `${r.hadir} dari ${r.kerja} hari`], ['Terlambat', `${r.telat} kali`], ['Izin dan sakit', `${r.izin + r.sakit} hari`]])}
        <div class="baris">${sudahG(p) ? lenc('Sudah dibayar', 'b') : btn('Tandai sudah dibayar', 'gaji', v)}${btn('Cetak slip', 'cetakSlip', v, 'b2')}</div>`
    ];
};

A.cetakSlip = v => {
    const p = S.peg[v];
    dialog(`${kop()}<p class="besar" style="text-align:center">Slip gaji</p><p class="redup" style="text-align:center;margin-bottom:20px">${hr(0, { month: 'long', year: 'numeric' })}</p>
        <div class="tumpuk">${dafis([['Nama', E(p.n)], ['Jabatan', E(p.j)]])}${isiSlip(p)}</div><div class="ttd2"><p>Diterima oleh<br><br><br>${E(p.n)}</p><p>Kendari, ${hr()}<br><br><br>Dzaky Farma</p></div>`, 1);
    return false;
};

A.gaji = v => {
    const p = S.peg[v];
    catatGaji(p, slip(p).bersih);
    p.dibayar = bulanG();
    kabar(`Gaji ${p.n} ditandai dibayar dan masuk ke Keuangan.`);
};

A.gajiSemua = () => {
    const l = S.peg.filter(p => !sudahG(p));
    const n = jum(l, p => slip(p).bersih);
    l.forEach(p => {
        catatGaji(p, slip(p).bersih);
        p.dibayar = bulanG();
    });
    S.panel = null;
    kabar(`Gaji ${l.length} pegawai ditandai dibayar, ${rp(n)}.`);
};

A.excelGaji = () => {
    unduhExcel(`Gaji ${bulanG()}`, [['Pegawai', 30], ['Jabatan', 24], ['Ditanggung', 16], ['Gaji pokok', 14], ['Nilai KPI', 10], ['Nilai absensi', 13], ['Tunjangan kinerja', 18], ['Diterima', 14], ['Keadaan', 12]], S.peg.map(p => {
        const s = slip(p);
        return [p.n, p.j, { klinik: 'Klinik', apotek: 'Apotek', dua: 'Dibagi dua' }[p.bag], p.pokok, s.k, s.h, s.v, s.bersih, sudahG(p) ? 'Dibayar' : 'Belum'];
    }));
    return false;
};
