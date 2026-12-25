/* Klinik rawat jalan */

const cepat = (l, a) => l.length ? `<div class="cepat"><span class="redup kecil">Sering dipakai</span>${l.map(([v, t, x = '']) => `<button type="button" data-a="${a}" data-v="${v}" ${x}>${E(t)}</button>`).join('')}</div>` : '';

/* pencarian diagnosis, dipakai halaman periksa dan Resep online */
const isianDx = k => {
    const i = k.id;
    if (k.dx)
        return `<div class="baris ujung" style="min-height:42px"><span><b class="tebal">${k.dx}</b> ${icd(k.dx)[1]}</span>${btn('Ganti', 'pilihDx', i + '/', 'b2 pas')}</div>`;
    const q = D('dxq' + i).toLowerCase();
    const l = q.length > 1 ? ICD.filter(x => (x[0] + x[1]).toLowerCase().includes(q)).slice(0, 5) : [];
    return `${fld('', 'dxq' + i, { live: 1, ph: 'Nama penyakit atau kode ICD-10', x: 'aria-label="Cari diagnosis"' })}${l.length
        ? `<div class="usul">${l.map(x => `<button type="button" data-a="pilihDx" data-v="${i}/${x[0]}"><span class="redup angka" style="min-width:46px">${x[0]}</span><span style="margin:0">${x[1]}</span></button>`).join('')}</div>`
        : q.length > 1 ? '<p class="redup">Tidak ada di daftar contoh.</p>' : cepat(SERING[k.unit].dx.map(x => [`${i}/${x}`, icd(x)[1].replace(/ \(.*/, '')]), 'pilihDx')}`;
};

/* daftar obat di resep beserta pencariannya. Obat pemicu alergi dan yang habis tidak bisa dipilih */
const isianResep = (k, p) => {
    const i = k.id;
    const q = D('oq' + i);
    const l = temuObat(q, o => !/alkes|lain/.test(o.g) && !k.resep.some(r => r[0] === o.id), 5);
    const mati = o => larang(p, o) || !o.stok ? 'disabled' : '';
    return `${k.resep.length
        ? `<ul class="resepL">${k.resep.map((r, n) => {
            const o = Ob(r[0]);
            return `<li><p><b class="tebal">${E(o.n)}</b><br><span class="redup kecil">${GOL[o.g]}</span></p>
                  <div class="jml">${fld('', `rs${n}q`, { b: `resep:${i}:${n}:1`, isi: r[1], tipe: 'number', x: `min="1" aria-label="Jumlah ${E(o.n)}"` })}<span>${E(o.s)}</span></div>
                  <button type="button" class="x" data-a="hapusResep" data-v="${i}/${n}" aria-label="Hapus ${E(o.n)}">${ik('silang')}</button>
                  ${fld('', `rs${n}a`, { b: `resep:${i}:${n}:2`, isi: r[2], ph: 'Aturan pakai', kls: 'atrn', x: `list="aturan" aria-label="Aturan pakai ${E(o.n)}"` })}</li>`;
        }).join('')}</ul>`
        : ''}${fld('', 'oq' + i, { live: 1, ph: 'Ketik nama obat, stok apotek langsung terlihat', x: 'aria-label="Cari obat"' })}${l.length
        ? `<div class="usul">${l.map(o => `<button type="button" data-a="tambahResep" data-v="${i}/${o.id}" ${mati(o)}><span>${E(o.n)}</span><span class="redup kecil" style="margin:0">${GOL[o.g]}</span>${larang(p, o) ? lenc('Alergi ' + o.al) : `<span class="redup kecil">stok apotek ${N(o.stok)}</span>`}</button>`).join('')}</div>`
        : q.trim().length > 1 ? '<p class="redup">Obat itu tidak ada di apotek.</p>' : cepat(SERING[k.unit].obat.filter(o => !k.resep.some(r => r[0] === o)).map(o => [`${i}/${o}`, Ob(o).n, mati(Ob(o))]), 'tambahResep')}<datalist id="aturan">${ATURAN.map(x => `<option value="${x}">`).join('')}</datalist>`;
};

/* surat sakit: dokter memilih lama istirahat, suratnya langsung jadi. Yang diajukan perawat tinggal diverifikasi */
const suratRj = k => {
    const s = S.surat.find(x => x.kunj === k.id && x.j === 'Keterangan sakit');
    const isi = s && `<span>Istirahat ${s.h} hari, nomor ${s.no}${s.st ? '' : `<br><span class="redup kecil">Diajukan ${E(s.oleh)}, belum diverifikasi</span>`}</span>`;
    return s
        ? `<div class="baris ujung" style="min-height:42px">${isi}${s.st ? btn('Lihat surat', 'lihatSurat', s.no, 'b2 pas') : punya('dokter') ? btn('Verifikasi', 'verifSurat', s.no, 'pas') : ''}</div>`
        : `<div class="baris ujung">${saring('sk' + k.id, ['1', '2', '3', '5'].map(x => [x, x + ' hari']), '1')}${btn(punya('dokter') ? 'Verifikasi dan buat surat' : 'Ajukan ke dokter', 'suratSakit', k.id, 'b2')}</div>`;
};

HAL.rj = {
    sub: () => 'Rawat jalan' + (unitKu() ? ', ' + Un(unitKu()).n : ''),
    isi() {
        const krm = kU().filter(x => x.resep.length && ['obat', 'kasir', 'selesai'].includes(x.st)).sort((a, b) => !!a.serah - !!b.serah || b.sejak - a.sejak);
        const krmL = krm.length
            ? `<h2 style="margin-top:22px">Resep terkirim</h2>
                <ul class="krm">${krm.map(x => `<li><span class="no">${x.no}</span><b><button type="button" class="taut" data-a="lihatResep" data-v="${x.id}">${E(Pz(x.p).nama)}</button></b><small>${x.serah ? 'Obat diserahkan ' + x.serah : x.st === 'kasir' ? 'Menunggu dibayar' : 'Disiapkan apotek'}</small></li>`)
                .join('')}</ul>`
            : '';
        const a = kU().filter(k => ['tunggu', 'periksa'].includes(k.st));
        const k = a.find(x => x.id === S.pil.rj) || a.find(x => x.st === 'periksa') || a[0];
        if (!k)
            return kosong('Tidak ada pasien menunggu', 'Pasien muncul di sini setelah didaftarkan di loket, online, atau anjungan.') + (krm.length ? `<section style="max-width:420px">${krmL}</section>` : '');
        const p = Pz(k.p);
        const i = k.id;
        const pr = !boleh('dx');
        const belum = !pr && k.st === 'tunggu';
        const l = S.lalu.filter(x => x[0] === p.id && lihatRm(x[5]));
        const bh = bahan(k);
        const adaR = k.resep.length;
        const ada = Object.keys(k.hasil).length;
        const b = (t, h, c = '') => `<div class="bagian ${c}"><h3>${t}</h3><div class="tumpuk">${h}</div></div>`;
        return `<div class="lajur dl">
              <div>
                <h2>Antrean (${a.length})</h2>
                <ul class="antre">${a.map(x => `<li><button type="button" id="q-${x.id}" data-a="pilihRj" data-v="${x.id}" aria-pressed="${x === k}"><span class="no">${x.no}</span><b>${E(Pz(x.p).nama)}</b><small>${Object.keys(x.hasil).length ? 'Hasil lab sudah ada' : x.st === 'periksa' ? 'Sedang diperiksa' : lama(x.sejak)}${unitKu() ? '' : ', ' + Un(x.unit).s}</small></button></li>`)
            .join('')}</ul>${krmL}</div>
<section class="rincian">
                <div class="kepalaP">
                  <div>
                    <p class="nama">${E(p.nama)}</p>
                    <p class="redup">${k.no}, ${p.jk === 'P' ? 'perempuan' : 'laki-laki'}, ${usia(p)}, ${jm(k)}</p>
                  </div>${alergi(p)}${boleh('erm') ? btn('Buka rekam medis', 'keErm', p.id, 'b2') : ''}</div>
                <div class="lintas">${tahap(k)}</div>${l.length
            ? `<p class="lalu"><span class="redup">Kunjungan sebelumnya, ${hr(l[0][1], { day: 'numeric', month: 'long', year: 'numeric' })}</span><br>${l[0][3]}, ${dx(l[0][2])}${unitKu() && l[0][5] === unitKu() ? '' : `, ${Un(l[0][5]).n}`}</p>`
            : ''}
${b('Keluhan', fld('', 'rj.kel', { b: `kunj:${i}:kel`, isi: k.kel, luas: 1, ph: 'Apa yang dirasakan pasien', x: 'aria-label="Keluhan"' }))}
${b('Tanda vital', `<div class="medan vital">${[['td', 'Tekanan darah', '120/80'], ['suhu', 'Suhu (°C)', '36,5'], ['nadi', 'Nadi', '80'], ['bb', 'Berat (kg)', '60']].map(([x, y, z]) => fld(y, 'rj.' + x, { b: `vital:${i}:${x}`, isi: k.v[x], ph: z }))
            .join('')}</div>`)}
${belum
            ? `<div class="aksibawah"><span class="redup" style="margin-right:auto">Setelah dipanggil, isi diagnosis dan resep.</span>${btn(`Panggil ${k.no}`, 'panggil', i)}</div>`
            : pr
            ? `${k.st === 'periksa' ? b('Surat sakit', suratRj(k)) : ''}<div class="aksibawah"><span class="redup" style="margin-right:auto">${boleh('dx') ? 'Diagnosis dan resep diisi dokter.' : 'Diagnosis dan resep tidak dibuka untuk grup ini.'}</span>${btn('Simpan tanda vital', 'vital', i)}</div>`
            : `
${b('Pemeriksaan', fld('', 'rj.fisik', {
                b: `kunj:${i}:fisik`,
                isi: k.fisik,
                luas: 1,
                ph: 'Temuan pemeriksaan fisik',
                x: 'aria-label="Pemeriksaan fisik"'
            }))}
${ada ? b('Hasil lab', tabelHasil(k, p), 'lebar') : ''}
${b('Diagnosis', isianDx(k), 'b-dx')}
${b('Tindakan', `<div class="baris" style="gap:0 20px">${S.tarif.map((t, n) => t[4] || t[2] && !t[2].includes(k.unit)
                ? ''
                : `<label class="cek"><input type="checkbox" id="t${n}" data-a="tind" data-v="${i}/${n}"${k.tind.includes(n) ? ' checked' : ''}>${E(t[0])}</label>`)
                .join('')}</div>${bh.length
                ? `<p class="redup bahan">Dipotong dari stok ${Un(k.unit).n}: ${bh.map(([o, q]) => stK(k.unit, o) < q ? `<b class="merah">${E(Ob(o).n)} ${q}, sisa ${stK(k.unit, o)}</b>` : `${E(Ob(o).n)} ${q}`)
                    .join(', ')}.</p>`
                : ''}`)}
${b('Minta lab', `<div class="baris" style="gap:0 20px">${Object.entries(UJI).map(([u, x]) => `<label class="cek"><input type="checkbox" id="u${u}" data-a="mintaLab" data-v="${i}/${u}"${k.uji.includes(u) ? ' checked' : ''}${k.hasil[u] ? ' disabled' : ''}>${x[0]}</label>`)
                .join('')}</div>`)}
${b('Resep online ke apotek', isianResep(k, p), 'lebar')}
${b('Surat sakit', suratRj(k))}
<div class="aksibawah"><p class="utk"><b>${k.no} ${E(p.nama)}</b><span class="redup">Biaya sementara ${rp(total(k))}</span></p>${k.uji.some(u => !k.hasil[u])
                ? btn('Kirim ke laboratorium', 'keLab', i)
                : btn(adaR ? 'Kirim resep ke apotek' : 'Selesai periksa', 'selesaiRj', i)}</div>`}</section>
</div>`;
    } };

A.pilihRj = v => {
    S.pil.rj = +v;
};

A.panggil = v => {
    const k = Kj(v);
    pindah(k, 'periksa');
    S.pil.rj = k.id;
    kabar(`${k.no} ${Pz(k.p).nama} dipanggil. HP pasien ikut memberi tahu.`);
};

A.vital = () => kabar('Tanda vital tersimpan, dokter sudah bisa melihatnya.');

A.pilihDx = v => {
    const [k, c] = v.split('/');
    Kj(k).dx = c;
    S.d['dxq' + k] = '';
};

A.tind = v => {
    const [k, i] = v.split('/').map(Number);
    const a = Kj(k).tind;
    const n = a.indexOf(i);
    n < 0 ? a.push(i) : a.splice(n, 1);
};

A.mintaLab = v => {
    const [k, u] = v.split('/');
    const a = Kj(k).uji;
    const n = a.indexOf(u);
    n < 0 ? a.push(u) : a.splice(n, 1);
};

A.tambahResep = v => {
    const [k, o] = v.split('/');
    Kj(k).resep.push([+o, ...(Ob(o).s === 'botol' ? [1, '3 x 1 sendok takar'] : [10, '3 x 1 sesudah makan'])]);
    S.d['oq' + k] = '';
};

A.hapusResep = v => {
    const [k, i] = v.split('/');
    Kj(k).resep.splice(i, 1);
};

A.keLab = v => {
    const k = Kj(v);
    pindah(k, 'lab');
    S.pil.rj = null;
    kabar(`${Pz(k.p).nama} diarahkan ke laboratorium.`);
};

A.selesaiRj = v => {
    const k = Kj(v);
    const r = k.resep.find(r => r[1] > Ob(r[0]).stok);
    if (!k.dx)
        return kabar('Pilih diagnosis dulu.'), $('f-dxq' + v)?.scrollIntoView({ block: 'center' }), $('f-dxq' + v)?.focus({ preventScroll: true }), false;
    if (r)
        return kabar(`Stok ${Ob(r[0]).n} tinggal ${Ob(r[0]).stok}.`), false;
    const bh = bahan(k);
    const kb = bh.find(([o, q]) => stK(k.unit, o) < q);
    if (kb)
        return kabar(`Stok ${Ob(kb[0]).n} di ${Un(k.unit).n} kurang. Minta dulu ke apotek.`), false;
    bh.forEach(([o, q]) => pakaiK(k.unit, o, q, k.tind.filter(t => S.tarif[t][3]?.some(x => x[0] === o)).map(t => S.tarif[t][0]).join(', ') + ' ' + k.no));
    S.pil.rj = null;
    const la = lanjut(k);
    kabar(k.resep.length
        ? `Resep ${Pz(k.p).nama} terkirim ke apotek. Berikutnya: ${la}.`
        : `${Pz(k.p).nama} selesai diperiksa. Berikutnya: ${la}.`);
};
