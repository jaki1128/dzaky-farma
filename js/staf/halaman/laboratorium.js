/* Laboratorium */

HAL.lab = { isi() {
        const a = S.kunj.filter(k => k.st === 'lab');
        const k = a.find(x => x.id === S.pil.lab) || a[0];
        const s = S.kunj.filter(k => Object.keys(k.hasil).length);
        const jadi = s.length
            ? `<section class="tumpuk">
                  <h2>Hasil hari ini</h2>${s.map(k => `<h3 class="redup">${k.no} ${E(Pz(k.p).nama)}</h3>${tabelHasil(k, Pz(k.p))}`).join('')}</section>`
            : '';
        if (punya('dokter') || !k)
            return (a.length
                ? `<section class="tumpuk">
                      <h2>Sedang dikerjakan</h2>${tbl(['Pasien', 'Pemeriksaan', '>Menunggu'], a.map(k => [nm(Pz(k.p).nama, k.no), k.uji.map(u => UJI[u][0]).join(', '), lama(k.sejak)]))}</section>`
                : '') + jadi || kosong('Tidak ada permintaan lab', 'Permintaan muncul di sini saat dokter mengirim pasien ke laboratorium.');
        const p = Pz(k.p);
        const u = k.uji.filter(u => !k.hasil[u]);
        return `<div class="lajur dl">
              <div>
                <h2>Permintaan (${a.length})</h2>
                <ul class="antre">${a.map(x => `<li><button type="button" data-a="pilihLab" data-v="${x.id}" aria-pressed="${x === k}"><span class="no">${x.no}</span><b>${E(Pz(x.p).nama)}</b><small>${lama(x.sejak)}, ${Un(x.unit).s}</small></button></li>`)
            .join('')}</ul>
              </div>
              <section class="tumpuk" style="gap:26px">
                <div class="kepalaP" style="padding:0">${av(p.nama, 'g')}<div>
                    <p class="besar">${E(p.nama)}</p>
                    <p class="redup">${p.jk === 'P' ? 'Perempuan' : 'Laki-laki'}, ${umur(p)} tahun, diminta ${E(k.dok)}, ${Un(k.unit).n}</p>
                  </div>
                </div>${tbl(['Pemeriksaan', 'Hasil', 'Satuan', 'Rujukan', 'Keterangan'], u.map(x => {
            const f = 'h' + k.id + x;
            const z = nilaiUji(x, D(f), p.jk);
            return [
                UJI[x][0],
                fld('', f, { live: 1, x: `inputmode="decimal" style="width:96px" aria-label="Hasil ${UJI[x][0]}"` }),
                UJI[x][1],
                z.r,
                z.s && z.s !== 'Normal' ? lenc(z.s) : z.s
            ];
        }))}<div class="baris">${btn('Kirim hasil ke dokter', 'kirimLab', k.id)}<span class="redup kecil">Nilai rujukan di sini contoh, nanti mengikuti alat laboratorium klinik.</span></div>${jadi}</section></div>`;
    } };

A.pilihLab = v => {
    S.pil.lab = +v;
};

A.kirimLab = v => {
    const k = Kj(v);
    const u = k.uji.filter(u => !k.hasil[u]);
    if (u.some(x => isNaN(parseFloat(D('h' + v + x)))))
        return kabar('Isi semua hasil dengan angka.'), false;
    u.forEach(x => k.hasil[x] = D('h' + v + x));
    pindah(k, 'periksa');
    kabar(`Hasil ${Pz(k.p).nama} sudah masuk ke layar dokter.`);
};
