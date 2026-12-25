/* Absensi lewat HP: lokasinya dibaca GPS saat tombol ditekan, lalu dibandingkan dengan titik apotek.
   Yang di luar area atau tanpa lokasi tetap bisa dikirim, tetapi menunggu diperiksa Admin atau Pemilik */

const menitJ = j => {
    const [a, b] = String(j).split('.').map(Number);
    return a * 60 + b;
};
/* terlambat dihitung dari jam shift hari itu. Yang masuk di hari liburnya tidak terlambat */
const telatA = a => {
    const j = a.m && !a.st && jadP(a.i, a.tgl);
    return j ? Math.max(0, menitJ(a.m) - menitJ(j[0])) : 0;
};
const terlambat = a => telatA(a) > S.lokasi.toleransi;
const absenHari = (i, t = isoTgl()) => S.absen.find(a => a.i === i && a.tgl === t);

/* jarak dua titik di bumi dalam meter */
const jarakM = (a, b) => {
    const r = x => x * Math.PI / 180;
    const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
    return Math.round(12742000 * Math.asin(Math.sqrt(h)));
};
const jauhT = m => m >= 1000 ? `${kom(m / 1000)} km` : `${N(m)} m`;
const petaT = (lat, lng) => `https://www.google.com/maps?q=${lat},${lng}`;

/* hari kerja bulan ini sampai hari ini menurut jadwal jaganya. Hari ini baru dihitung setelah absen masuk */
const hariKerja = i => {
    let n = 0;
    for (let t = isoTgl().slice(0, 8) + '01'; t <= isoTgl(); t = tambahHari(t, 1))
        n += jadP(i, t) && (t < isoTgl() || absenHari(i)) ? 1 : 0;
    return n;
};

/* rekap satu orang bulan ini. Izin dan sakit yang diterima tidak mengurangi nilai, terlambat dihitung setengah */
const rekapA = i => {
    const l = S.absen.filter(a => a.i === i && a.tgl.slice(0, 7) === isoTgl().slice(0, 7) && a.tgl <= isoTgl() && a.cek !== 2);
    const hadir = l.filter(a => a.m && !a.st);
    const izin = l.filter(a => a.st === 'izin').length;
    const sakit = l.filter(a => a.st === 'sakit').length;
    const telat = hadir.filter(terlambat).length;
    const kerja = hariKerja(i);
    const wajib = Math.max(0, kerja - izin - sakit);
    const alpa = Math.max(0, wajib - hadir.length);
    return { hadir: hadir.length, izin, sakit, telat, alpa, kerja, nilai: wajib ? Math.min(100, Math.round((hadir.length - telat / 2) / wajib * 100)) : 100 };
};

/* pembacaan GPS terakhir di HP ini: { st: cari | ada | gagal, lat, lng, tepat, jarak, sebab } */
let gps = null;

const sebabGps = {
    1: 'Izin lokasi ditolak. Buka pengaturan browser, izinkan lokasi untuk halaman ini, lalu coba lagi.',
    2: 'Lokasi tidak terbaca. Nyalakan GPS dan coba di dekat jendela atau di luar ruangan.',
    3: 'GPS terlalu lama menjawab. Coba lagi di dekat jendela atau di luar ruangan.',
    0: 'Browser ini tidak bisa membaca lokasi.'
};

const bacaGps = selesai => {
    const i = S.pakai;
    /* hasilnya hanya untuk akun yang menekan tombol, bukan akun yang dibuka setelahnya */
    const hasil = x => {
        gps = S.pakai === i ? { i, ...x } : null;
        if (gps)
            selesai();
    };
    if (!navigator.geolocation)
        return hasil({ st: 'gagal', sebab: sebabGps[0] });
    gps = { i, st: 'cari' };
    navigator.geolocation.getCurrentPosition(p => {
        const x = { lat: p.coords.latitude, lng: p.coords.longitude };
        hasil({ st: 'ada', ...x, tepat: Math.round(p.coords.accuracy), jarak: S.lokasi.lat === null ? null : jarakM(x, S.lokasi) });
    }, e => hasil({ st: 'gagal', sebab: sebabGps[e.code] || sebabGps[2] }), { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
};

/* di dalam area bila jaraknya masuk radius, dan sinyalnya cukup tepat */
const TEPAT = 150;
const diArea = () => gps?.st === 'ada' && gps.jarak !== null && gps.tepat <= TEPAT && gps.jarak <= S.lokasi.radius;

const catatAbsen = (cek, ket) => {
    const i = pegKu();
    const g = gps?.st === 'ada' ? gps : null;
    let a = absenHari(i);
    const masuk = !a?.m;
    if (!a)
        S.absen.unshift(a = { i, tgl: isoTgl(), m: '', p: '', jm: null, jp: null, st: '', ket: '', cek: 1 });
    a[masuk ? 'm' : 'p'] = jam();
    a[masuk ? 'jm' : 'jp'] = g?.jarak ?? null;
    if (g)
        a[masuk ? 'lm' : 'lp'] = [g.lat, g.lng, g.tepat];
    if (!cek) {
        a.cek = 0;
        a.ket = [a.ket, ket].filter(Boolean).join('. ');
    }
    S.d['ab.ket'] = '';
    gps = null;
    const t = masuk ? 'masuk' : 'pulang';
    kabar(cek ? `Absen ${t} tercatat pukul ${jam()}, ${g ? jauhT(g.jarak) + ' dari apotek' : ''}.` : `Absen ${t} terkirim, menunggu diperiksa.`);
};

A.absen = () => {
    bacaGps(() => {
        if (diArea())
            catatAbsen(1);
        gambar();
    });
};

A.absenLuar = () => {
    const k = D('ab.ket').trim();
    if (k.length < 4)
        return kabar('Tulis alasannya dulu.'), $('f-ab-ket')?.focus(), false;
    catatAbsen(0, k);
};

const layarAbsen = () => {
    const i = pegKu();
    const p = S.peg[i];
    const a = absenHari(i);
    const libur = a?.st;
    const beres = a?.m && a.p;
    const cari = gps?.st === 'cari';
    const luar = gps && !cari && !beres && !libur;
    const pesan = !luar ? '' : gps.st === 'gagal' ? gps.sebab
        : gps.jarak === null ? 'Titik apotek belum diatur Admin, jadi jaraknya belum bisa dihitung.'
        : gps.tepat > TEPAT ? `Lokasinya belum tepat, bisa meleset sampai ${jauhT(gps.tepat)}. Coba lagi di dekat jendela atau di luar ruangan.`
        : `Anda ${jauhT(gps.jarak)} dari apotek, di luar batas ${N(S.lokasi.radius)} m.`;
    return `<div class="absenL">
          <div class="absenK">
            <p class="redup">${hr(0, { weekday: 'long', day: 'numeric', month: 'long' })}<br>Shift ${jadTeks(i, isoTgl()).toLowerCase()}, besok ${jadTeks(i, isoTgl(1)).toLowerCase()}</p>
            <button type="button" class="heksB${beres || libur ? ' beres' : ''}${cari ? ' cari2' : ''}" id="tombolAbsen" data-a="absen"${beres || libur || cari ? ' disabled' : ''}>
              <svg aria-hidden="true"><use href="#hex"/></svg>
              <span><b>${libur ? (libur === 'izin' ? 'Izin' : 'Sakit') : beres ? 'Selesai' : cari ? 'Mencari lokasi' : a?.m ? 'Absen pulang' : 'Absen masuk'}</b>${beres || libur ? '' : `<small>${cari ? 'sebentar' : pukul(Date.now())}</small>`}</span>
            </button>
            ${a?.m ? `<p>Masuk ${a.m}${a.jm != null ? `, ${jauhT(a.jm)} dari apotek` : ''}${terlambat(a) ? `, <b class="merah tebal">terlambat ${telatA(a)} menit</b>` : ''}${a.p ? `<br>Pulang ${a.p}${a.jp != null ? `, ${jauhT(a.jp)} dari apotek` : ''}` : ''}</p>` : ''}
            ${a && !a.cek ? `<p>${lenc('Menunggu diperiksa', 'n')}</p>` : ''}
            ${luar ? `<div class="luarA" role="alert"><p>${pesan}</p>${gps.st === 'ada' ? `<p class="redup kecil">Ketepatan sinyal ${jauhT(gps.tepat)}. <a class="taut" href="${petaT(gps.lat, gps.lng)}" target="_blank" rel="noopener">Lihat titik saya di peta</a></p>` : ''}
              ${fld('Tetap kirim dengan alasan', 'ab.ket', { ph: 'Misalnya: mengantar pasien rujukan' })}
              <div class="baris">${btn('Kirim', 'absenLuar')}${btn('Coba lagi', 'absen', '', 'b2')}</div></div>` : ''}
            ${!a ? `<div>${btn('Izin atau sakit', 'panel', 'izin/1', 'b2')}</div>` : ''}
            <p class="redup kecil">Lokasi hanya dibaca saat tombol ini ditekan, tidak dilacak setelahnya.</p>
          </div></div>`;
};

/* izin atau sakit untuk beberapa hari */
PANEL.izin = () => [
    'Izin atau sakit',
    `${saring('iz.j', [['sakit', 'Sakit'], ['izin', 'Izin']], 'sakit')}
    <div class="medan" style="grid-template-columns:1fr 1fr">${fld('Dari', 'iz.a', { tipe: 'date', isi: isoTgl() })}${fld('Sampai', 'iz.b', { tipe: 'date', isi: D('iz.a', isoTgl()) })}</div>
    ${fld('Keterangan', 'iz.k', { luas: 1, ph: 'Misalnya: demam, surat dokter menyusul' })}
    <div>${btn('Kirim', 'izinKirim')}</div>
    <p class="redup kecil">Dikirim ke Admin dan Pemilik untuk diperiksa.</p>`
];

A.izinKirim = () => {
    const i = pegKu();
    const a = D('iz.a', isoTgl());
    const b = D('iz.b', a);
    const k = D('iz.k').trim();
    if (b < a)
        return kabar('Tanggal akhirnya lebih awal dari tanggal mulai.'), false;
    if (k.length < 4)
        return kabar('Tulis keterangannya.'), $('f-iz-k')?.focus(), false;
    let n = 0;
    for (let t = a; t <= b && n < 31; t = tambahHari(t, 1))
        if (jadP(i, t) && !absenHari(i, t)) {
            S.absen.unshift({ i, tgl: t, m: '', p: '', jm: null, jp: null, st: D('iz.j', 'sakit'), ket: k, cek: 0 });
            n++;
        }
    if (!n)
        return kabar('Tanggal itu sudah ada absennya atau hari libur.'), false;
    S.absen.sort((x, y) => x.tgl < y.tgl ? 1 : x.tgl > y.tgl ? -1 : 0);
    lupa('iz.');
    S.panel = null;
    kabar(`${n} hari terkirim, menunggu diperiksa.`);
};

const ketA = a => a.cek === 2 ? lenc('Ditolak') : a.st ? `${lenc(a.st === 'izin' ? 'Izin' : 'Sakit', 'n')}` : !a.m ? lenc('Belum absen') : terlambat(a) ? lenc(`Terlambat ${telatA(a)} menit`) : 'Tepat waktu';
const jarakA = a => a.jm == null ? '' : a.jm > S.lokasi.radius ? `<b class="merah tebal">${jauhT(a.jm)}</b>` : jauhT(a.jm);

const angkaA = r => `<dl class="ringkas"><div><dt>Hadir</dt><dd>${r.hadir}<small>dari ${r.kerja} hari kerja</small></dd></div><div><dt>Terlambat</dt><dd>${r.telat}</dd></div><div><dt>Izin dan sakit</dt><dd>${r.izin + r.sakit}</dd></div><div><dt>Nilai absensi</dt><dd>${r.nilai}</dd></div></dl>`;

const layarRiwayatA = i => `${angkaA(rekapA(i))}${tbl(['Tanggal', 'Masuk', 'Pulang', 'Keterangan'], S.absen.filter(a => a.i === i).slice(0, 31).map(a => [
    tglId(a.tgl, { weekday: 'long', day: 'numeric', month: 'short' }), a.m || '', a.p || '', `${ketA(a)}${a.ket ? `<br><span class="redup kecil">${E(a.ket)}</span>` : ''}${a.cek ? '' : `<br><span class="redup kecil">menunggu diperiksa</span>`}`
]), 'Belum ada absensi bulan ini.')}`;

/* yang harus diperiksa: absen di luar area, izin, dan sakit */
const kartuPeriksa = () => {
    const l = S.absen.map((a, n) => [a, n]).filter(([a]) => !a.cek);
    return !l.length ? '' : `<section class="tumpuk"><h2>Perlu diperiksa (${l.length})</h2><ul class="tahanL">${l.map(([a, n]) => {
        const g = a.lm || a.lp;
        return `<li><p><b class="tebal">${E(S.peg[a.i].n)}</b><small>${a.st ? `${a.st === 'izin' ? 'Izin' : 'Sakit'} ${tglId(a.tgl, pendekT)}` : `${a.m}${a.jm == null ? ', lokasi tidak terbaca' : `, ${jauhT(a.jm)} dari apotek`}`}. ${E(a.ket)}</small>${g ? `<small><a class="taut" href="${petaT(g[0], g[1])}" target="_blank" rel="noopener">Lihat di peta</a></small>` : ''}</p><span class="baris">${btn('Terima', 'cekAbsen', n + '/1', 'pas')}${btn('Tolak', 'cekAbsen', n + '/2', 'bh pas')}</span></li>`;
    }).join('')}</ul></section>`;
};

A.cekAbsen = v => {
    const [n, c] = v.split('/').map(Number);
    const a = S.absen[n];
    a.cek = c;
    S.log.unshift([jam(), aku().n, `${c === 1 ? 'Menerima' : 'Menolak'} absensi ${S.peg[a.i].n}, ${tglId(a.tgl, pendekT)}`]);
    kabar(`Absensi ${S.peg[a.i].n} ${c === 1 ? 'diterima' : 'ditolak'}.`);
};

const layarHariA = () => {
    const l = S.peg.map((p, i) => [p, i, absenHari(i) || { i, m: '', p: '', st: '', cek: 1, ket: '' }]);
    const n = f => l.filter(x => f(x[2])).length;
    return `<dl class="ringkas"><div><dt>Hadir</dt><dd>${n(a => a.m)}<small>dari ${l.length} pegawai</small></dd></div><div><dt>Terlambat</dt><dd>${n(terlambat)}</dd></div><div><dt>Izin dan sakit</dt><dd>${n(a => a.st)}</dd></div><div><dt>Belum absen</dt><dd>${n(a => !a.m && !a.st && jadP(a.i))}</dd></div></dl>
        ${kartuPeriksa()}
        ${tbl(['Pegawai', 'Masuk', 'Pulang', '>Jarak', 'Keterangan'], l.map(([p, i, a]) => R([nm(p.n, `${p.j}, ${shiftK(shiftP(i, isoTgl()))?.n.toLowerCase() || 'libur'}`), a.m || '', a.p || '', jarakA(a), !a.m && !a.st && !jadP(i) ? lenc('Libur', 'n') : ketA(a)], 'panel', 'absenP/' + i, S.panel?.v == i)))}`;
};

const layarRekapA = () => tbl(['Pegawai', '>Hadir', '>Terlambat', '>Izin', '>Sakit', '>Tanpa kabar', '>Nilai'], S.peg.map((p, i) => {
    const r = rekapA(i);
    return R([nm(p.n, p.j), r.hadir, r.telat || '', r.izin || '', r.sakit || '', r.alpa ? `<b class="merah tebal">${r.alpa}</b>` : '', `<b class="tebal">${r.nilai}</b>`], 'panel', 'absenP/' + i, S.panel?.v == i);
})) + '<p class="redup">Terlambat dihitung setengah hari. Izin dan sakit yang diterima tidak mengurangi nilai.</p>';

const layarLokasi = () => {
    const l = S.lokasi;
    const cari = gps?.st === 'cari';
    return `<div class="dua">
          <section class="tumpuk">
            <h2>Titik apotek</h2>
            ${l.lat === null
        ? '<p>Belum diatur. Berdirilah di apotek, buka halaman ini dari HP, lalu tekan tombol di bawah.</p>'
        : `<p class="angka">${kom(l.lat, 6)}; ${kom(l.lng, 6)}<br><a class="taut" href="${petaT(l.lat, l.lng)}" target="_blank" rel="noopener">Lihat di peta</a></p>`}
            <div>${btn(cari ? 'Mencari lokasi' : l.lat === null ? 'Pakai lokasi saya sekarang' : 'Ganti dengan lokasi saya sekarang', 'titikSini', '', l.lat === null ? '' : 'b2', cari ? 'disabled' : '')}</div>
            ${gps?.st === 'gagal' ? `<p class="merah tebal" role="alert">${gps.sebab}</p>` : ''}
            ${fld('Atau tempel koordinat dari Google Maps', 'lo.t', { ph: '-3.98, 122.51', x: 'inputmode="text"' })}
            <div>${btn('Simpan koordinat', 'titikTulis', '', 'b2')}</div>
          </section>
          <section class="tumpuk">
            <h2>Aturan</h2>
            ${fld('Jarak paling jauh dari apotek', 'lo.r', { isi: String(l.radius), pil: [50, 100, 150, 200, 300].map(x => [String(x), x + ' meter']) })}
            ${fld('Dianggap terlambat setelah', 'lo.l', { isi: String(l.toleransi), pil: [0, 5, 10, 15, 30].map(x => [String(x), x ? `${x} menit dari jadwal` : 'Lewat jadwal']) })}
            <div>${btn('Simpan aturan', 'aturLokasi')}</div>
            <p class="redup">Absen di luar area tidak ditolak, tetapi harus diberi alasan dan diperiksa. Jam kerja tiap pegawai mengikuti menu Shift dan jadwal.</p>
          </section></div>`;
};

const pasangTitik = (lat, lng) => {
    Object.assign(S.lokasi, { lat, lng });
    S.log.unshift([jam(), aku().n, 'Mengatur titik apotek untuk absensi']);
};

A.titikSini = () => {
    bacaGps(() => {
        if (gps.st === 'ada') {
            pasangTitik(gps.lat, gps.lng);
            kabar(`Titik apotek tersimpan, ketepatannya ${jauhT(gps.tepat)}.`);
            gps = null;
        }
        gambar();
    });
};

A.titikTulis = () => {
    const m = D('lo.t').trim().match(/^(-?\d{1,2}(?:\.\d+)?)\s*[,; ]\s*(-?\d{1,3}(?:\.\d+)?)$/);
    if (!m || Math.abs(m[1]) > 90 || Math.abs(m[2]) > 180)
        return kabar('Tulis dua angka dari Google Maps, misalnya -3.98, 122.51.'), $('f-lo-t')?.focus(), false;
    pasangTitik(+m[1], +m[2]);
    lupa('lo.t');
    kabar('Titik apotek tersimpan.');
};

A.aturLokasi = () => {
    S.lokasi.radius = +D('lo.r', String(S.lokasi.radius));
    S.lokasi.toleransi = +D('lo.l', String(S.lokasi.toleransi));
    lupa('lo.');
    kabar(`Batasnya sekarang ${S.lokasi.radius} meter dari apotek.`);
};

/* rincian satu pegawai, dengan koreksi bila lupa absen */
PANEL.absenP = v => {
    const p = S.peg[v];
    const a = absenHari(+v);
    const r = rekapA(+v);
    const g = a && (a.lm || a.lp);
    return [
        E(p.n),
        `${dafis([['Jadwal hari ini', jadTeks(+v, isoTgl())], ['Hari ini', a ? `${a.st ? (a.st === 'izin' ? 'Izin' : 'Sakit') : `${a.m}${a.p ? ` sampai ${a.p}` : ', belum pulang'}`}` : 'Belum absen'], g && ['Lokasi', `<a class="taut" href="${petaT(g[0], g[1])}" target="_blank" rel="noopener">Lihat di peta</a>, ketepatan ${jauhT(g[2])}`], a?.ket && ['Keterangan', E(a.ket)], ['Bulan ini', `Hadir ${r.hadir}, terlambat ${r.telat}, izin dan sakit ${r.izin + r.sakit}`]])}
        <section><h3>Koreksi hari ini</h3><p class="redup">Bila lupa absen atau HP-nya bermasalah. Koreksi tercatat di Catatan akses.</p>
          <div class="medan" style="grid-template-columns:1fr 1fr">${fld('Masuk', 'ab.m', { tipe: 'time', isi: (a?.m || '').replace('.', ':') })}${fld('Pulang', 'ab.p', { tipe: 'time', isi: (a?.p || '').replace('.', ':') })}</div>
          ${fld('Alasan', 'ab.a', { ph: 'Misalnya: HP habis baterai' })}
          <div>${btn('Simpan koreksi', 'koreksiA', v, 'b2')}</div></section>`
    ];
};

A.koreksiA = v => {
    let a = absenHari(+v);
    const m = D('ab.m', (a?.m || '').replace('.', ':')).replace(':', '.');
    const p = D('ab.p', (a?.p || '').replace('.', ':')).replace(':', '.');
    const k = D('ab.a').trim();
    if (!m || k.length < 4)
        return kabar('Isi jam masuk dan alasannya.'), false;
    if (p && p <= m)
        return kabar('Jam pulang harus setelah jam masuk.'), false;
    if (!a)
        S.absen.unshift(a = { i: +v, tgl: isoTgl(), jm: null, jp: null, ket: '', cek: 1 });
    Object.assign(a, { m, p, st: '', ket: `Dikoreksi ${aku().n}: ${k}`, cek: 1 });
    S.log.unshift([jam(), aku().n, `Mengoreksi absensi ${S.peg[v].n}: ${k}`]);
    lupa('ab.');
    S.panel = null;
    kabar(`Absensi ${S.peg[v].n} dikoreksi.`);
};

HAL.absensi = {
    sub: () => kelola() ? '' : 'Lewat HP, dengan lokasi',
    tab: () => {
        const saya = pegKu() >= 0 ? [['absen', 'Absen'], ['riwayat', 'Riwayat saya'], ['kpi', 'KPI saya']] : [];
        return kelola() ? [['hari', 'Hari ini'], ['rekap', 'Rekap bulan ini'], ['lokasi', 'Lokasi'], ...saya] : saya;
    },
    alat: t => t === 'rekap' && kelola() ? btn('Unduh Excel', 'excelAbsen', '', 'b2') : '',
    isi(t) {
        const i = pegKu();
        if (gps && gps.i !== S.pakai)
            gps = null;
        /* tab yang tersimpan bisa milik akun lain di browser yang sama */
        const boleh2 = HAL.absensi.tab().some(x => x[0] === t);
        if (!boleh2)
            t = HAL.absensi.tab()[0]?.[0];
        return !t ? kosong('Akun ini tidak terdaftar sebagai pegawai', 'Tambahkan namanya di Master data, bagian Pegawai.')
            : { hari: layarHariA, rekap: layarRekapA, lokasi: layarLokasi, absen: layarAbsen, riwayat: () => layarRiwayatA(i), kpi: () => layarKpiSaya(i) }[t]();
    }
};

A.excelAbsen = () => {
    unduhExcel(`Absensi ${isoTgl().slice(0, 7)}`, [['Tanggal', 13], ['Pegawai', 30], ['Jabatan', 24], ['Masuk', 9], ['Pulang', 9], ['Terlambat (menit)', 17], ['Jarak masuk (m)', 15], ['Keadaan', 14], ['Keterangan', 40]], [...S.absen].filter(a => a.tgl.slice(0, 7) === isoTgl().slice(0, 7)).reverse().map(a => [
        new Date(a.tgl + 'T00:00'), S.peg[a.i].n, S.peg[a.i].j, a.m || '', a.p || '', terlambat(a) ? telatA(a) : '', a.jm ?? '', a.cek === 2 ? 'Ditolak' : !a.cek ? 'Belum diperiksa' : a.st ? (a.st === 'izin' ? 'Izin' : 'Sakit') : 'Hadir', a.ket
    ]));
    return false;
};
