/* Surat dokter dan resep elektronik. Isinya disusun sekali di sini, lalu dipakai untuk layar, cetak, dan gambar.
   Tanda tangannya kode QR berisi nomor, nama pasien, tanggal, dan dokter, supaya bisa dicocokkan.
   Ini bukan tanda tangan elektronik tersertifikasi */

const EJA = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh'];
const nomorS = j => nomorSurat(++S.noSurat, j);
const sipDari = n => [...S.dok, ...S.peg].find(p => p.n === n)?.sip || '';
const jkP = p => p.jk === 'P' ? 'Perempuan' : 'Laki-laki';
const tglP = { day: 'numeric', month: 'long', year: 'numeric' };
const tambahHari = (t, n) => {
    const d = new Date(t + 'T12:00');
    d.setDate(d.getDate() + n);
    return iso(d);
};

const lahirS = p => p.tl ? `${bacaLahir(p.tl)} (${usia(p)})` : usia(p);

/* susunan satu dokumen: { judul, nomor, unit, buka, data, isi, obat, ttd: { atas, nama, sip, qr } } */
const isiSurat = s => {
    const p = Pz(s.p);
    const u = s.u || 'keperluan yang bersangkutan';
    const sampai = tambahHari(s.mulai, s.h - 1);
    const tind = /tindakan/.test(s.j);
    const isi = {
        'Keterangan sakit': [
            `telah diperiksa pada ${tglId(s.tgl, tglP)} dan perlu beristirahat karena sakit selama ${s.h} (${EJA[s.h]}) hari, ${s.h > 1 ? `mulai ${tglId(s.mulai, tglP)} sampai ${tglId(sampai, tglP)}` : `yaitu pada ${tglId(s.mulai, tglP)}`}.`
        ],
        'Keterangan sehat': [`telah diperiksa pada ${tglId(s.tgl, tglP)} dan dalam keadaan sehat. Surat ini dibuat untuk ${u}.`],
        Rujukan: [`telah diperiksa pada ${tglId(s.tgl, tglP)} dan dirujuk ke ${u} untuk pemeriksaan dan penanganan lebih lanjut.`],
        'Persetujuan tindakan': [`Saya sudah mendapat penjelasan dari ${s.dok} dan menyetujui tindakan ${u}.`],
        'Penolakan tindakan': [`Saya sudah mendapat penjelasan dari ${s.dok} dan menolak tindakan ${u}.`]
    }[s.j];
    return {
        judul: 'Surat ' + s.j.toLowerCase(),
        nomor: s.no,
        unit: Un(s.unit).n,
        buka: tind ? 'Yang bertanda tangan di bawah ini:' : `Yang bertanda tangan di bawah ini, ${s.dok}, dokter di ${Un(s.unit).n} Dzaky Farma, menerangkan bahwa:`,
        data: [
            ['Nama', p.nama],
            ['Tanggal lahir', lahirS(p)],
            ['Jenis kelamin', jkP(p)],
            ['Alamat', p.alamat || 'Belum diisi'],
            ['No. rekam medis', p.rm]
        ],
        isi: tind ? isi : [...isi, ...(s.j === 'Keterangan sehat' ? [] : ['Surat ini dibuat untuk dipergunakan sebagaimana mestinya.'])],
        obat: [],
        ttd: tind
            ? { atas: 'Yang menyatakan', nama: p.nama, sip: '', qr: '' }
            : { atas: 'Dokter pemeriksa', nama: s.dok, sip: s.sip, qr: !s.st ? '' : `Surat ${s.j.toLowerCase()} ${s.no}\n${p.nama}, RM ${p.rm}\n${s.j === 'Keterangan sakit' ? `Istirahat ${s.h} hari, ${tglId(s.mulai)}${s.h > 1 ? ' sampai ' + tglId(sampai) : ''}\n` : `Tanggal ${tglId(s.tgl)}\n`}${s.dok}\nDzaky Farma` },
        tgl: s.tgl
    };
};

/* resep elektronik: isinya mengikuti yang wajib tertulis di resep, termasuk SIP dan umur pasien */
const isiEresep = k => {
    const p = Pz(k.p);
    const tgl = iso(new Date(k.t));
    return {
        judul: 'Resep elektronik',
        nomor: `${k.no}, ${tglId(tgl)}`,
        unit: Un(k.unit).n,
        buka: `Dari ${k.dok}, ${Un(k.unit).n}${k.jauh ? ', ditulis dari luar klinik' : ''}.`,
        data: [
            ['Nama pasien', p.nama],
            ['Umur', usia(p)],
            ['Jenis kelamin', jkP(p)],
            k.v?.bb && ['Berat badan', k.v.bb + ' kg'],
            ['Alergi obat', p.alergi.join(', ') || 'Tidak ada yang tercatat']
        ].filter(Boolean),
        isi: k.cat ? [`Catatan dokter: ${k.cat}`] : [],
        obat: asliR(k).map(([o, q, a]) => [Ob(o).n, `${N(q)} ${Ob(o).s}`, a || 'Aturan pakai belum diisi']),
        ttd: { atas: 'Dokter penulis resep', nama: k.dok, sip: sipDari(k.dok), qr: `Resep ${k.no}, ${tglId(tgl)}\n${p.nama}, RM ${p.rm}\n${asliR(k).length} obat\n${k.dok}\nDzaky Farma` },
        tgl
    };
};

/* kode QR paling banyak memuat 180 byte. Huruf seperti é memakai lebih dari satu byte, jadi dihitung per byte */
const qrPas = t => {
    while (new TextEncoder().encode(t).length > 178)
        t = t.slice(0, -1);
    return t;
};

/* web ini masih contoh: tiap surat dan resep diberi tulisan besar supaya tidak bisa dipakai sebagai surat sungguhan */
const CAP_CONTOH = 'CONTOH';

const suratHtml = d => `<article class="suratL" data-cap="${CAP_CONTOH}">
      <div class="kop"><svg aria-hidden="true"><use href="#lambang"/></svg><div><b>Dzaky Farma</b><p class="kecil redup">${d.unit}, ${APOTEK.alamat}</p></div></div>
      <h2>${d.judul}</h2>
      <p class="noS">Nomor ${E(d.nomor)}</p>
      <p>${E(d.buka)}</p>
      <dl>${d.data.map(([a, b]) => `<dt>${a}</dt><dd>${E(b)}</dd>`).join('')}</dl>
      ${d.obat.length ? `<ul class="rL">${d.obat.map(([n, q, a]) => `<li><span class="r">R/</span><span><b>${E(n)}</b><br>${E(a)}</span><b class="angka">${E(q)}</b></li>`).join('')}</ul>` : ''}
      ${d.isi.map(x => `<p>${E(x)}</p>`).join('')}
      <div class="ttdS"><p>Kendari, ${tglId(d.tgl, tglP)}<br>${d.ttd.atas}</p>${d.ttd.qr ? svgQr(qrPas(d.ttd.qr), 'Tanda tangan ' + E(d.ttd.nama)) : '<span class="kosongT"></span>'}<p><b>${E(d.ttd.nama)}</b>${d.ttd.qr ? `<br><span class="kecil redup">SIP ${E(d.ttd.sip || 'belum diisi')}</span>` : ''}</p></div>
    </article>`;

/* logo yang sama dengan di layar, disiapkan sejak awal supaya bisa ikut digambar */
const LOGO = new Image();
LOGO.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="290" height="324" viewBox="-145 -162 290 324">${['zf', 'lambang'].map(i => document.getElementById(i)).map((x, i) => i ? x.innerHTML : `<defs>${x.outerHTML}</defs>`).join('')}</svg>`);

/* gambar PNG dari dokumen yang sama, untuk dilampirkan di WhatsApp */
const suratKanvas = d => {
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    const L = 1240;
    const kiri = 120;
    const kanan = L - 120;
    c.width = L;
    c.height = 1754;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, L, c.height);
    let y = 0;
    const huruf = (n, tebal, wajah = 'Funnel Sans') => g.font = `${tebal ? 600 : 400} ${n}px "${wajah}", "Segoe UI", sans-serif`;
    const tulis = (t, x, lebar, tinggi) => {
        let b = '';
        for (const w of String(t).split(' ')) {
            const u = b ? b + ' ' + w : w;
            if (g.measureText(u).width > lebar && b) {
                g.fillText(b, x, y);
                y += tinggi;
                b = w;
            }
            else
                b = u;
        }
        g.fillText(b, x, y);
        y += tinggi;
    };
    const TINTA = '#16173a';
    const REDUP = '#565a7d';
    /* kepala surat */
    if (LOGO.naturalWidth)
        g.drawImage(LOGO, kiri - 4, 102, 86, 96);
    g.fillStyle = TINTA;
    huruf(40, 1, 'Funnel Display');
    g.fillText('Dzaky Farma', kiri + 108, 144);
    g.fillStyle = REDUP;
    huruf(25);
    g.fillText(`${d.unit}, ${APOTEK.alamat}`, kiri + 108, 184);
    g.fillStyle = TINTA;
    g.fillRect(kiri, 224, L - 240, 3);
    /* judul */
    g.textAlign = 'center';
    huruf(48, 1, 'Funnel Display');
    g.fillText(d.judul, L / 2, 322);
    g.fillStyle = REDUP;
    huruf(27);
    g.fillText('Nomor ' + d.nomor, L / 2, 366);
    g.textAlign = 'left';
    g.fillStyle = TINTA;
    y = 456;
    huruf(30);
    tulis(d.buka, kiri, L - 240, 44);
    y += 22;
    for (const [a, b] of d.data) {
        g.fillStyle = REDUP;
        huruf(30);
        g.fillText(a, kiri, y);
        g.fillStyle = TINTA;
        huruf(30, a.startsWith('Nama'));
        tulis(b, kiri + 300, L - 540, 44);
        y += 4;
    }
    y += 28;
    for (const [n, q, a] of d.obat) {
        huruf(32, 1);
        g.fillText('R/', kiri, y);
        g.fillText(n, kiri + 70, y);
        g.textAlign = 'right';
        g.fillText(q, kanan, y);
        g.textAlign = 'left';
        y += 42;
        g.fillStyle = REDUP;
        huruf(29);
        tulis(a, kiri + 70, L - 420, 42);
        g.fillStyle = TINTA;
        y += 14;
    }
    huruf(30);
    for (const x of d.isi) {
        tulis(x, kiri, L - 240, 46);
        y += 20;
    }
    /* tanda tangan */
    y += 40;
    const x0 = kanan - 380;
    huruf(28);
    g.fillText(`Kendari, ${tglId(d.tgl, tglP)}`, x0, y);
    g.fillText(d.ttd.atas, x0, y + 40);
    if (d.ttd.qr) {
        const m = kisiQr(qrPas(d.ttd.qr));
        const k = Math.floor(230 / m.length);
        m.forEach((b, j) => b.forEach((h, i) => h && g.fillRect(x0 + i * k, y + 66 + j * k, k, k)));
    }
    if (CAP_CONTOH) {
        g.save();
        g.translate(L / 2, c.height / 2);
        g.rotate(-.5);
        g.textAlign = 'center';
        g.fillStyle = 'rgba(39,39,221,.1)';
        huruf(250, 1, 'Funnel Display');
        g.fillText(CAP_CONTOH, 0, 60);
        g.restore();
        g.fillStyle = TINTA;
    }
    y += 350;
    huruf(30, 1);
    g.fillText(d.ttd.nama, x0, y);
    if (d.ttd.qr) {
        g.fillStyle = REDUP;
        huruf(25);
        g.fillText('SIP ' + (d.ttd.sip || 'belum diisi'), x0, y + 36);
    }
    return c;
};

/* di HP gambarnya langsung bisa dibagikan ke WhatsApp, di laptop diunduh */
const bagikan = (d, nama) => suratKanvas(d).toBlob(b => {
    const f = new File([b], nama + '.png', { type: 'image/png' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] }))
        navigator.share({ files: [f], title: d.judul }).catch(() => {});
    else
        unduh(b, f.name);
});

const cariSurat = v => S.surat.find(s => s.no === v);

const teksSurat = s => {
    const p = Pz(s.p);
    return `Halo ${p.nama}, ini surat ${s.j.toLowerCase()} dari ${Un(s.unit).n} Dzaky Farma, nomor ${s.no}.${s.j === 'Keterangan sakit' ? ` Istirahat ${s.h} hari, ${tglId(s.mulai, tglP)}${s.h > 1 ? ' sampai ' + tglId(tambahHari(s.mulai, s.h - 1), tglP) : ''}.` : ''} Dokter: ${s.dok}. Gambar suratnya kami lampirkan.`;
};

const alatS = (a, v, wa) => `<div class="baris takcetak alatS">${btn('Simpan gambar', 'gambar' + a, v, 'b2')}${btn('Kabari lewat WhatsApp', 'wa' + a, v, 'b2', nomorWa(wa) ? '' : 'disabled')}</div>${nomorWa(wa) ? '' : '<p class="redup kecil takcetak">Nomor WhatsApp pasien ini belum ada atau hanya contoh.</p>'}`;

A.lihatSurat = v => {
    const s = cariSurat(v);
    dialog(suratHtml(isiSurat(s)) + alatS('Surat', v, Pz(s.p).wa), 1, 'kertasD');
    return false;
};

A.gambarSurat = v => {
    const s = cariSurat(v);
    bagikan(isiSurat(s), `Surat ${s.j.toLowerCase()} ${Pz(s.p).nama}`);
    return false;
};

A.waSurat = v => {
    const s = cariSurat(v);
    window.open(tautanWa(Pz(s.p).wa, teksSurat(s)), '_blank', 'noopener');
    kabar('WhatsApp dibuka. Lampirkan gambar suratnya, lalu tekan kirim.');
    return false;
};

A.lihatResep = v => {
    const k = Kj(v);
    dialog(suratHtml(isiEresep(k)) + alatS('Resep', v, Pz(k.p).wa), 1, 'kertasD');
    return false;
};

A.gambarResep = v => {
    const k = Kj(v);
    bagikan(isiEresep(k), `Resep ${k.no} ${Pz(k.p).nama}`);
    return false;
};

A.waResep = v => {
    const k = Kj(v);
    window.open(tautanWa(Pz(k.p).wa, `Halo ${Pz(k.p).nama}, resep Anda dari ${k.dok} sudah diterima Apotek Dzaky Farma dengan nomor ${k.no}. ${k.ambil === 'Diantar ke rumah' ? 'Obatnya diantar setelah siap.' : `Obatnya bisa diambil di ${APOTEK.alamat}.`} Totalnya ${rp(total(k))}.`), '_blank', 'noopener');
    kabar('WhatsApp dibuka. Periksa pesannya, lalu tekan kirim.');
    return false;
};

/* membuat surat. Dokter langsung mengesahkan, staf lain hanya mengajukan */
const buatSurat = (p, j, x) => {
    const unit = x.unit || unitKu() || S.kunj.find(k => k.p === p.id)?.unit || 'umum';
    /* yang bertanda tangan: dokter yang membuka halaman ini, atau dokter yang memeriksa pasiennya */
    const dok = S.dok.some(d => d.n === aku().n) ? aku().n : S.kunj.find(k => k.id === x.kunj || k.p === p.id && k.unit === unit)?.dok || dokKini(unit);
    const sah = punya('dokter') || /tindakan/.test(j);
    const s = { no: nomorS(j), j, p: p.id, unit, dok, sip: sipDari(dok), tgl: isoTgl(), mulai: isoTgl(), h: 1, u: '', jam: jam(), oleh: aku().n, st: sah ? 1 : 0, ...x };
    S.surat.unshift(s);
    S.log.unshift([jam(), aku().n, `${sah ? 'Mengesahkan' : 'Mengajukan'} surat ${j.toLowerCase()} untuk RM ${p.rm}`]);
    return s;
};

const selesaiSurat = s => {
    gambar();
    if (!s.st)
        return kabar(`Surat diajukan. Jadi setelah ${s.dok} memverifikasi.`), false;
    A.lihatSurat(s.no);
    kabar(`Surat ${s.no} jadi.`);
    return false;
};

/* dari halaman periksa: dokter memilih lama istirahat, surat langsung jadi */
A.suratSakit = v => {
    const k = Kj(v);
    return selesaiSurat(buatSurat(Pz(k.p), 'Keterangan sakit', { h: +D('sk' + v, '1'), unit: k.unit, kunj: k.id }));
};

/* dari rekam medis: semua jenis surat */
A.surat = v => {
    const j = D('s.jenis', 'Keterangan sakit');
    const u = D('s.untuk').trim();
    if (j !== 'Keterangan sakit' && u.length < 3)
        return kabar(j === 'Rujukan' ? 'Isi tujuan rujukannya.' : /tindakan/.test(j) ? 'Isi nama tindakannya.' : 'Isi keperluannya.'), $('f-s-untuk')?.focus(), false;
    const s = buatSurat(Pz(v), j, { h: +D('s.hari', '1'), u });
    delete S.d['s.untuk'];
    return selesaiSurat(s);
};

A.verifSurat = v => {
    const s = cariSurat(v);
    Object.assign(s, { st: 1, jam: jam(), oleh: aku().n });
    if (S.dok.some(d => d.n === aku().n))
        Object.assign(s, { dok: aku().n, sip: sipDari(aku().n) });
    S.log.unshift([jam(), aku().n, `Mengesahkan surat ${s.j.toLowerCase()} untuk RM ${Pz(s.p).rm}`]);
    return selesaiSurat(s);
};
