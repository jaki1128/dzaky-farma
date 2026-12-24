/* Dashboard */

const jenisH = (o, j) => jum(hari(o).filter(x => x[6] === j), x => x[3]);
const nilaiSurvei = () => jum(S.survei, s => (s[0] + s[1] + s[2]) / 3) / S.survei.length;

const ringkasHari = () => {
    const s = S.kunj.filter(k => k.st === 'selesai').length;
    const r = S.kunj.filter(k => k.resep.length);
    return `<dl class="ringkas">
          <div>
            <dt>Pemasukan apotek</dt>
            <dd>${rp(jenisH(0, 'apotek'))}<small>kemarin ${rp(jenisH(1, 'apotek'))}</small></dd>
          </div>
          <div>
            <dt>Resep dari klinik</dt>
            <dd>${r.length}<small>${r.filter(k => k.serah).length} sudah diserahkan</small></dd>
          </div>
          <div>
            <dt>Pemasukan klinik</dt>
            <dd>${rp(jenisH(0, 'klinik'))}<small>kemarin ${rp(jenisH(1, 'klinik'))}</small></dd>
          </div>
          <div>
            <dt>Kunjungan empat klinik</dt>
            <dd>${S.kunj.length}<small>${s} selesai, ${S.kunj.length - s} masih dilayani</small></dd>
          </div>
        </dl>`;
};

const tabelKlinik = () => tbl(['Klinik', '>Kunjungan', '>Menunggu dokter', '>Resep', 'SATUSEHAT', 'BPJS'], U4.map(u => {
    const a = S.kunj.filter(k => k.unit === u);
    return R([
        `<b class="tebal">${UNIT[u].n}</b><br><span class="redup kecil">${UNIT[u].dok}</span>`,
        a.length,
        a.filter(k => ['tunggu', 'periksa'].includes(k.st)).length,
        a.filter(k => k.resep.length).length,
        lenc('Simulasi', 'n'),
        UNIT[u].bpjs ? lenc('Simulasi', 'n') : '<span class="redup">Tidak dipakai</span>'
    ], 'panel', 'klinik/' + u, S.panel?.v === u);
}));

const tiang14 = () => {
    const h = Array.from({ length: 14 }, (_, i) => 13 - i).map(o => [o, jenisH(o, 'apotek'), jenisH(o, 'klinik')]);
    const mx = Math.max(...h.map(x => x[1] + x[2]), 1);
    const p = +D('bar', 1);
    const x = h.find(y => y[0] === p);
    return `<section class="tumpuk">
          <div class="baris ujung" style="align-items:flex-end">
            <div>
              <h2>Pemasukan 14 hari</h2>
              <p class="redup">${p ? hr(p, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Hari ini, belum tutup'}: <b class="tebal" style="color:var(--tinta)">${rp(x[1] + x[2])}</b>, apotek ${rp(x[1])}, klinik ${rp(x[2])}</p>
            </div>
            <div class="kunci"><span><i style="background:var(--biru);border:0"></i>Apotek</span><span><i style="background:#8c93f0;border:0"></i>Klinik</span></div>
          </div>
          <div class="tiang">${h.map(([o, k, a]) => `<button type="button" id="b14-${o}" data-a="set" data-v="bar=${o}" aria-pressed="${o === p}" aria-label="${hr(o)}: ${rp(k + a)}"><i style="height:${a / mx * 96}%"></i><i style="height:${k / mx * 96}%"></i></button>`)
        .join('')}</div>
          <div class="sumbu">${h.map(([o]) => `<span class="${o === p ? 'u' : ''}">${hr(o, { day: 'numeric' })}</span>`).join('')}</div>
        </section>`;
};

HAL.dasbor = {
    sub: () => hr(0, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    isi() {
        const l = [...S.obat].sort((a, b) => b.jual - a.jual).slice(0, 6);
        const w = S.obat.filter(o => tipis(o) || dekatExp(o));
        const b = boleh('stok');
        return `${ringkasHari()}<section class="tumpuk">
              <h2>Empat klinik hari ini</h2>${tabelKlinik()}</section>${tiang14()}<div class="dua">
              <section class="tumpuk">
                <h2>Obat yang perlu diperhatikan</h2>${tbl(['Obat', '>Stok', '>Minimum', 'Kedaluwarsa'], w.map(o => {
            const r = [
                o.n,
                tipis(o) ? `<b class="merah tebal">${N(o.stok)}</b>` : N(o.stok),
                N(o.min),
                dekatExp(o) ? `<b class="merah tebal">${blnThn(o.exp)}</b>` : blnThn(o.exp)
            ];
            return b ? R(r, 'keObat', o.id) : r;
        }))}</section>
              <section class="tumpuk">
                <h2>Obat terlaris bulan ini</h2>
                <ul class="batang" style="--l:172px">${l.map((o, i) => `<li class="${i ? '' : 'u'}"><span>${o.n}</span><span class="r"><i style="width:${o.jual / l[0].jual * 100}%"></i></span><em>${N(o.jual)}</em></li>`)
            .join('')}</ul>
              </section></div>`;
    }
};
