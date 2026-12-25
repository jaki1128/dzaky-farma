/* Praktik dokter: jasa periksa dan tindakan tiap klinik */

const hitungPraktik = (u, r) => {
    const l = jurnalA(r.a, r.b).filter(x => x.u === u && x.k === 'kunj');
    const n = a => -jum(l, x => nilaiA(x, a));
    return { pasien: jum(l, x => x.n || 0), jasa: n('jasa'), tindakan: n('tindakan') };
};

const tabelPraktik = r => `<section class="tumpuk"><h2>Tiap klinik</h2>
      ${tbl(['Klinik', '>Pasien', '>Jasa periksa', '>Tindakan', '>Jumlah'], U4.map(u => {
        const x = hitungPraktik(u, r);
        return [`<b class="tebal">${UNIT[u].n}</b><br><span class="redup kecil">${namaDok(u)}</span>`, N(x.pasien), rp(x.jasa), x.tindakan ? rp(x.tindakan) : '', `<b class="tebal">${rp(x.jasa + x.tindakan)}</b>`];
    }))}</section>`;
