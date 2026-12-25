/* E-Rekam medik */

const bukaPasien = i => {
    S.pil.erm = i;
    S.log.unshift([jam(), aku().n, 'Membuka rekam medis ' + Pz(i).rm]);
};

HAL.erm = {
    sub: () => unitKu() && !Pz(S.pil.erm) ? `Pasien ${Un(unitKu()).n}` : '',
    tab: () => Pz(S.pil.erm) ? [['riwayat', 'Riwayat'], ['hasil', 'Hasil lab'], ['surat', 'Surat']] : [],
    alat: () => Pz(S.pil.erm) ? btn('Semua pasien', 'tutupErm', '', 'b2') : '',
    isi(t) {
        const p = Pz(S.pil.erm);
        if (!p) {
            const q = D('erm').toLowerCase();
            return `<div style="max-width:380px">${fld('', 'erm', { live: 1, ph: 'Cari nama atau nomor rekam medis', x: 'aria-label="Cari pasien"' })}</div>${tbl(['Pasien', 'Umur', 'Penjamin', 'Alergi', 'Kunjungan terakhir'], pasienU().filter(x => (x.nama + x.rm).toLowerCase().includes(q)).map(x => {
                const k = S.kunj.find(k => k.p === x.id && lihatRm(k.unit));
                const l = S.lalu.find(l => l[0] === x.id && lihatRm(l[5]));
                return R([nm(x.nama, 'RM ' + x.rm), usia(x), x.jamin, alergi(x), k ? 'Hari ini' : l ? hr(l[1]) : 'Belum ada'], 'keErm', x.id);
            }), 'Tidak ada pasien dengan nama itu.')}${unitKu() && !S.rmBersama
                ? `<p class="redup">Hanya pasien yang pernah ke ${Un(unitKu()).n}. Rekam medis tiap klinik terpisah, tetapi alergi obat terlihat di semua klinik.</p>`
                : ''}`;
        }
        const kj = S.kunj.filter(k => k.p === p.id && lihatRm(k.unit));
        const l = S.lalu.filter(x => x[0] === p.id && lihatRm(x[5]));
        const k0 = kj.at(-1);
        return `<div class="lajur ps">
              <section>
                <div class="kepalaP">${av(p.nama, 'g')}<div>
                    <p class="besar">${E(p.nama)}</p>
                    <p class="redup">RM ${p.rm}, ${p.jk === 'P' ? 'perempuan' : 'laki-laki'}, ${usia(p)}</p>
                  </div>${alergi(p)}</div>
${t === 'riwayat'
            ? `<ul class="riwayat">${kj.map(k => `<li>
                  <p class="t">Hari ini, ${pukul(k.t)}, ${Un(k.unit).n}, ${E(k.dok)}</p>
                  <p class="tebal">${E(k.kel) || 'Keluhan belum dicatat'}</p>
                  <p class="redup">Diagnosis: ${dx(k.dx) || 'belum diisi'}</p>${k.v.td
                ? `<p class="redup">Tekanan darah ${E(k.v.td)}, suhu ${E(k.v.suhu || '')} °C, nadi ${E(k.v.nadi || '')}, berat ${E(k.v.bb || '')} kg</p>`
                : ''}${k.resep.length ? `<p class="redup">Obat: ${k.resep.map(r => `${Ob(r[0]).n} (${E(r[2])})`).join(', ')}</p>` : ''}</li>`)
                .join('')}${l.map(x => `<li>
                      <p class="t">${hr(x[1])}, ${Un(x[5]).n}, ${Un(x[5]).dok}</p>
                      <p class="tebal">${x[3]}</p>
                      <p class="redup">Diagnosis: ${dx(x[2])}</p>
                      <p class="redup">Obat: ${x[4]}</p>
                    </li>`)
                .join('') || (kj.length ? '' : '<li class="redup">Belum ada kunjungan.</li>')}</ul>`
            : t === 'hasil'
                ? (kj.some(k => Object.keys(k.hasil).length)
                    ? kj.map(k => tabelHasil(k, p)).join('')
                    : '<p class="redup">Belum ada hasil lab. Hasil muncul di sini setelah laboratorium mengirimnya.</p>')
                : `<div class="tumpuk" style="gap:20px">
                      <div class="medan">${fld('Jenis surat', 's.jenis', { pil: ['Keterangan sakit', 'Keterangan sehat', 'Rujukan', 'Persetujuan tindakan', 'Penolakan tindakan'] })}${D('s.jenis', 'Keterangan sakit') === 'Keterangan sakit'
                    ? fld('Lama istirahat', 's.hari', { pil: ['1', '2', '3'].map(x => [x, x + ' hari']) })
                    : fld(D('s.jenis') === 'Rujukan' ? 'Dirujuk ke' : /tindakan/.test(D('s.jenis')) ? 'Nama tindakan' : 'Keperluan', 's.untuk')}</div>
                      <div>${btn('Buat surat', 'surat', p.id)}</div>${tbl(['Nomor', 'Jenis', 'Dibuat'], S.surat.filter(s => s.p === p.id).map(s => R([s.no, s.j, s.jam], 'lihatSurat', s.no)), 'Belum ada surat untuk pasien ini.')}</div>`}</section>
<aside class="tumpuk" style="gap:24px">
                <section class="tumpuk">
                  <div class="baris ujung">
                    <h2 style="padding:0">Data pasien</h2>${btn('Ubah', 'panel', 'pasien/' + p.id, 'b2 pas')}</div>${dafis([
            ['Penjamin', p.jamin],
            p.bpjs && ['Nomor BPJS', E(p.bpjs)],
            ['NIK', p.nik ? '•••• ' + p.nik.slice(-4) : 'Belum ada'],
            ['WhatsApp', E(p.wa)],
            ['Lahir', lahirP(p)],
            ['Alamat', E(p.alamat) || 'Belum diisi'],
            ['Promosi WA', p.setuju ? 'Bersedia' : 'Tidak bersedia'],
            p.poin && ['Poin anggota', N(p.poin)]
        ])}</section>${k0 ? `<section class="tumpuk"><h2 style="padding:0">Hari ini, ${k0.no}</h2>${tahap(k0)}</section>` : ''}</aside>
            </div>`;
    }
};

A.tutupErm = () => {
    S.pil.erm = null;
    S.panel = null;
};

PANEL.pasien = v => {
    const p = Pz(v);
    const b = (l, f, x = {}) => fld(l, `p${p.id}.${f}`, { isi: f === 'alergi' ? p.alergi[0] || '' : p[f], ...x });
    return [
        'Ubah data pasien',
        `<div class="medan" style="grid-template-columns:1fr">${b('Nama lengkap', 'nama')}${fldLahir('p' + p.id, p)}${b('Alamat', 'alamat', { x: 'maxlength="200"' })}${b('NIK (opsional)', 'nikB', { ph: p.nik ? `•••• ${p.nik.slice(-4)}, isi untuk mengganti` : 'Boleh dikosongkan', x: 'inputmode="numeric" maxlength="16"' })}${b('Jenis kelamin', 'jk', { pil: [['P', 'Perempuan'], ['L', 'Laki-laki']] })}${b('Nomor WhatsApp', 'wa')}${b('Alergi obat', 'alergi', { pil: [['', 'Tidak ada'], 'Amoxicillin', 'Sulfa'] })}${b('Penjamin', 'jamin', { pil: S.jaminan })}${b('Nomor BPJS', 'bpjs', { x: 'inputmode="numeric" maxlength="13"' })}</div>
            <div>${btn('Simpan', 'simpanPasien', p.id)}</div>`
    ];
};

A.simpanPasien = v => {
    const k = 'p' + v + '.';
    const n = D(k + 'nama', Pz(v).nama).trim();
    const p = Pz(v);
    const [d0, b0, t0] = p.tl ? uraiLahir(p.tl) : ['', '', String(p.lahir || '')];
    const [d, bl, t] = [D(k + 'tgl', d0).trim(), String(D(k + 'bln', b0)), D(k + 'thn', t0).trim()];
    const tl = isoLahir(d, bl, t);
    const nik = D(k + 'nikB').trim();
    const b = D(k + 'bpjs', Pz(v).bpjs);
    if (n.length < 3)
        return kabar('Isi nama lengkap pasien.'), false;
    /* data lama yang belum punya tanggal lengkap tetap bisa disimpan selama tanggalnya tidak diubah */
    if (!tl && (d !== d0 || bl !== b0 || t !== t0))
        return kabar('Periksa tanggal lahir, misalnya 17 Agustus 1990.'), false;
    if (nik && !nikSah(nik))
        return kabar('NIK harus 16 angka, atau kosongkan.'), false;
    if (nik && S.pasien.some(x => x !== p && x.nik === nik))
        return kabar('NIK ini sudah dipakai pasien lain.'), false;
    if (b && !/^\d{13}$/.test(b))
        return kabar('Nomor BPJS harus 13 angka.'), false;
    if (tl)
        Object.assign(p, { tl, lahir: +t });
    if (nik)
        p.nik = nik;
    for (const x of ['tgl', 'bln', 'thn', 'nikB'])
        delete S.d[k + x];
    Object.keys(S.d).filter(x => x.startsWith(k)).forEach(x => {
        IKAT.pasien(S.d[x], v, x.slice(k.length));
        delete S.d[x];
    });
    S.log.unshift([jam(), aku().n, 'Mengubah data pasien ' + Pz(v).rm]);
    S.panel = null;
    kabar('Data pasien tersimpan.');
};

const nilaiUji = (u, v, jk) => {
    const r = UJI[u][2];
    const [a, b] = Array.isArray(r) ? r : r[jk];
    const x = parseFloat(String(v).replace(',', '.'));
    return {
        r: `${String(a).replace('.', ',')} sampai ${String(b).replace('.', ',')}`,
        s: isNaN(x) ? '' : x < a ? 'Rendah' : x > b ? 'Tinggi' : 'Normal'
    };
};

const tabelHasil = (k, p) => tbl(['Pemeriksaan', '>Hasil', 'Satuan', 'Rujukan', 'Keterangan'], k.uji.map(u => {
    const z = nilaiUji(u, k.hasil[u], p.jk);
    return [UJI[u][0], `<b class="tebal">${E(k.hasil[u] || '')}</b>`, UJI[u][1], z.r, z.s === 'Normal' || !z.s ? z.s : lenc(z.s)];
}));

const suratnya = s => {
    const p = Pz(s.p);
    const u = E(s.u || 'keperluan yang bersangkutan');
    const h = s.h;
    const X = {
        'Keterangan sakit': `Pasien tersebut perlu beristirahat selama ${h} hari, ${h > 1 ? `mulai ${hr()} sampai ${hr(1 - h)}` : `yaitu pada ${hr()}`}.`,
        'Keterangan sehat': `Pasien tersebut dalam keadaan sehat pada saat diperiksa. Surat ini dibuat untuk ${u}.`,
        Rujukan: `Pasien tersebut dirujuk ke ${u} untuk pemeriksaan dan penanganan lebih lanjut.`,
        'Persetujuan tindakan': `Saya menyetujui tindakan medik yang telah dijelaskan dokter, yaitu ${u}.`,
        'Penolakan tindakan': `Saya menolak tindakan medik yang telah dijelaskan dokter, yaitu ${u}.`
    };
    dialog(`${kop()}<p class="besar" style="text-align:center">Surat ${s.j.toLowerCase()}</p>
        <p class="redup" style="text-align:center;margin-bottom:22px">Nomor ${s.no}</p>${dafis([['Nama', E(p.nama)], ['Umur', usia(p)], ['No. rekam medis', p.rm]], 'kiriin')}<p style="margin-top:18px">${X[s.j]}</p>
        <p style="text-align:right;margin-top:26px">Kendari, ${hr()}<br><br><br>${/tindakan/.test(s.j) ? E(p.nama) : E(s.dok || UNIT.umum.dok)}</p>`, 1);
};

A.surat = v => {
    const s = {
        p: +v,
        j: D('s.jenis', 'Keterangan sakit'),
        h: +D('s.hari', 1),
        u: D('s.untuk').trim(),
        jam: jam(),
        dok: Un(unitKu() || S.kunj.find(k => k.p === +v)?.unit).dok,
        no: `${String(++S.noSurat).padStart(3, '0')}/KD/${new Date().getMonth() + 1}/${new Date().getFullYear()}`
    };
    S.surat.unshift(s);
    gambar();
    suratnya(s);
    return false;
};

A.lihatSurat = v => {
    suratnya(S.surat.find(s => s.no === v));
    return false;
};
