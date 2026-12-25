/* Resep masuk dari empat klinik */

const meter = o => `<span class="meter${tipis(o) ? ' m' : ''}" aria-hidden="true"><i style="width:${Math.min(100, o.stok / (o.min * 3) * 100)}%"></i></span>`;

HAL.resep = {
    tab: () => [['masuk', `Menunggu (${S.kunj.filter(k => k.st === 'obat').length})`], ['selesai', 'Sudah diserahkan']],
    isi(t) {
        if (t === 'selesai')
            return tbl(['Pasien', 'Klinik', 'Obat', '>Diserahkan'], S.kunj.filter(k => k.serah).map(k => R([
                nm(Pz(k.p).nama, k.no),
                `${Un(k.unit).s}<br><span class="redup kecil">${E(k.dok)}</span>`,
                k.resep.map(r => `${E(Ob(r[0]).n)} × ${r[1]}`).join('<br>') + (bedaR(k) ? `<br><span class="redup kecil">${E(bedaR(k))}</span>` : ''),
                k.serah
            ], 'panel', 'kunj/' + k.id, S.panel?.v == k.id)), 'Belum ada resep yang diserahkan hari ini.');
        const f = D('ru', 'semua');
        const semua = S.kunj.filter(k => k.st === 'obat').sort((a, b) => a.sejak - b.sejak);
        const a = semua.filter(k => f === 'semua' || k.unit === f);
        const k = a.find(x => x.id === S.pil.resep) || a[0];
        const pilih = `<div class="saring rapat" role="group" aria-label="Saring klinik">${[['semua', 'Semua', semua.length], ...U4.map(u => [u, UNIT[u].s, semua.filter(k => k.unit === u).length])].map(([v, n, j]) => `<button type="button" data-a="set" data-v="ru=${v}" aria-pressed="${f === v}" aria-label="${n}, ${j} resep">${n}</button>`)
            .join('')}</div>`;
        if (!k)
            return `<div style="max-width:520px">${pilih}</div>` + kosong(f === 'semua' ? 'Tidak ada resep menunggu' : `Tidak ada resep dari ${Un(f).n}`, 'Resep muncul di sini begitu dokter mengirimnya, dari klinik atau dari rumah.');
        const p = Pz(k.p);
        const kurang = k.resep.filter(r => Ob(r[0]).stok < r[1]);
        const al = k.resep.filter(r => larang(p, Ob(r[0])));
        return `<div class="lajur dl">
              <div>${pilih}<ul class="antre">${a.map(x => `<li><button type="button" id="rs-${x.id}" data-a="pilihResep" data-v="${x.id}" aria-pressed="${x === k}"><span class="no">${x.no}</span><b>${E(Pz(x.p).nama)}</b><small>${Un(x.unit).n}, ${lama(x.sejak)}</small></button></li>`)
            .join('')}</ul>
              </div>
              <section class="rincian">
                <div class="kepalaP">
                  <div>
                    <p class="nama">${E(p.nama)}</p>
                    <p class="redup">${k.no}, ${usia(p)}, ${E(jm(k))}</p>
                  </div>${alergi(p)}<span class="baris">${btn('Lihat resep', 'lihatResep', k.id, 'b2 pas')}${btn('Cetak etiket', 'etiket', k.id, 'b2 pas')}</span></div>
                <p class="asal">${E(k.dok)}, ${Un(k.unit).n}<span class="redup">, ${k.jauh ? 'ditulis dari luar klinik' : 'dikirim'} ${pukul(k.sejak)}</span></p>${k.jauh ? `<p><b class="tebal">${E(k.ambil)}</b>${k.cat ? `. Catatan dokter: ${E(k.cat)}` : ''}</p>` : ''}
                <p class="redup tanyaP">Tanyakan ke pasien obat mana yang diambil. Hapus centangnya bila tidak diambil, atau kurangi jumlahnya.</p>
                ${obatResep(k, p)}${al.length
            ? `<p class="merah tebal" role="alert">Resep ini memuat ${al.map(r => E(Ob(r[0]).n)).join(', ')}, pemicu alergi pasien. Hubungi dokter.</p>`
            : p.alergi.length ? '<p class="redup">Tidak ada obat pemicu alergi di resep ini.</p>' : ''}<div class="aksibawah"><div class="tumpuk" style="gap:0"><b class="tebal angka" id="totalR">${totalR(k)}</b>${k.resep.length ? `<label class="cek"><input type="checkbox" id="f-jelas" data-d="jelas${k.id}"${D('jelas' + k.id) ? ' checked' : ''}>Sudah dikonfirmasi dan dijelaskan ke pasien</label>` : '<span class="redup">Pasien tidak mengambil obat apa pun.</span>'}</div>${btn(k.resep.length ? 'Serahkan obat' : 'Selesai tanpa obat', 'serah', k.id, '', `id="tombolSerah"${kurang.length || al.length || k.resep.length && !D('jelas' + k.id) ? ' disabled' : ''}`)}</div>
              </section></div>`;
    }
};

A.pilihResep = v => {
    S.pil.resep = +v;
};

A.serah = v => {
    const k = Kj(v);
    if (!k.resep.length) {
        S.log.unshift([jam(), aku().n, `Resep ${k.no} tidak diambil pasien`]);
        kabar(`${Pz(k.p).nama} tidak mengambil obat. Berikutnya: ${lanjut(k)}.`);
        return;
    }
    const nilai = jum(k.resep, ([i, q]) => nilaiS(Ob(i), q));
    k.resep.forEach(([i, q]) => hitungLaku(Ob(i), q));
    if (bedaR(k))
        S.log.unshift([jam(), aku().n, `Resep ${k.no} dikonfirmasi ke pasien. ${bedaR(k)}`]);
    k.resep.forEach(([i, q]) => stok(Ob(i), -q, `Resep ${k.no}, ${Un(k.unit).n}`));
    catat('serah', `Obat resep ${k.no}`, [['hpp', nilai], ['stok', -nilai]], { no: k.no, b: 'apotek' });
    k.serah = jam();
    kabar(`Obat ${Pz(k.p).nama} diserahkan. Berikutnya: ${lanjut(k)}.`);
};
