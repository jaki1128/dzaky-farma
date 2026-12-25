/* Pembelian: pesanan ke pemasok dan daftar obat yang perlu dipesan.
   Faktur ada di faktur.js, pemasok di pemasok.js */

const pesanan = () => new Set(S.po.filter(x => !x.st).flatMap(x => x.isi.map(r => r[0])));

const perlu = () => {
    const s = pesanan();
    return S.obat.filter(o => tipis(o) && !o.titip && !s.has(o.id));
};

/* usulan pesanan: sampai tiga kali stok minimum, dibulatkan ke isi kemasannya */
const usulQ = o => {
    const isi = o.kem?.[1] || 1;
    return Math.max(1, Math.ceil((o.min * 3 - o.stok) / isi)) * isi;
};
const cukupHari = o => o.jual ? Math.floor(o.stok / (o.jual / 30)) : null;
const namaKem = (o, q) => o.kem && q % o.kem[1] === 0 ? `${N(q / o.kem[1])} ${o.kem[0]}` : `${N(q)} ${o.s}`;
const pilPemasok = () => S.pemasok.map((x, i) => [i, x.n]);

const layarPerlu = () => {
    const l = perlu().sort((a, b) => a.pem - b.pem || cukupHari(a) - cukupHari(b));
    if (!l.length)
        return kosong('Tidak ada yang perlu dipesan', 'Obat muncul di sini saat stoknya di bawah minimum dan belum ada pesanannya.');
    const n = new Set(l.map(o => o.pem)).size;
    return `<div class="baris ujung"><p class="redup" style="max-width:62ch">Usulan jumlahnya sampai tiga kali stok minimum, boleh diubah. Tiap pemasok mendapat satu pesanan.</p>${btn(n > 1 ? `Buat ${n} pesanan` : 'Buat pesanan', 'pesanPerlu')}</div>
        ${tbl(['Obat', 'Pemasok', '>Stok', '>Cukup untuk', '>Dipesan', '>Perkiraan harga'], l.map(o => [
        `<b class="tebal">${E(o.n)}</b><br><span class="redup kecil">minimum ${N(o.min)} ${E(o.s)}</span>`,
        E(S.pemasok[o.pem]?.n || 'Belum dipilih'),
        `<b class="merah tebal">${N(o.stok)}</b>`,
        cukupHari(o) === null ? '' : `${cukupHari(o)} hari`,
        fld('', 'pq' + o.id, { live: 1, isi: usulQ(o), x: `inputmode="numeric" maxlength="6" aria-label="Jumlah ${E(o.n)}" style="text-align:right;width:104px;margin-left:auto"` }),
        rp(angkaD('pq' + o.id, usulQ(o)) * o.ba)
    ]))}`;
};

const layarPo = () => tbl(['Pesanan', 'Pemasok', 'Isi', '>Perkiraan', 'Status'], S.po.map(x => R([
    `<b class="tebal">${x.no}</b><br><span class="redup kecil">${x.tgl === isoTgl() ? 'Hari ini' : tglId(x.tgl, pendekT)}</span>`,
    E(S.pemasok[x.pem].n),
    x.isi.slice(0, 2).map(([o, q]) => `${E(Ob(o).n)} × ${N(q)}`).join(', ') + (x.isi.length > 2 ? `, dan ${x.isi.length - 2} lagi` : ''),
    rp(totPo(x)),
    x.st ? lenc('Sudah datang', 'b') : lenc('Menunggu barang', 'n')
], 'panel', 'po/' + x.no, S.panel?.v === x.no)), 'Belum ada pesanan.');

HAL.beli = {
    sub: () => !S.pil.fb ? 'Faktur, pesanan, dan pemasok' : S.pil.fb.po ? `Barang ${S.pil.fb.po} datang, catat fakturnya` : 'Catat faktur barang yang datang',
    tab: () => S.pil.fb ? [] : [['faktur', 'Faktur'], ['po', `Pesanan (${S.po.filter(x => !x.st).length})`], ['perlu', `Perlu dipesan (${perlu().length})`], ['pemasok', 'Pemasok']],
    alat: t => S.pil.fb
        ? btn('Batal', 'batalFb', '', 'b2')
        : t === 'faktur' ? btn('Catat faktur', 'fakturBaru')
        : t === 'po' ? btn('Pesanan baru', 'panel', 'poBaru/1')
        : t === 'pemasok' ? btn('Tambah pemasok', 'panel', 'pemasok/baru') : '',
    isi: t => S.pil.fb ? formFaktur() : { faktur: layarFaktur, po: layarPo, perlu: layarPerlu, pemasok: layarPemasok }[t]()
};

const poBaru = (pem, isi) => {
    const x = { no: 'PO-' + String(++S.noPo).padStart(3, '0'), pem: +pem, isi, tgl: isoTgl(), st: 0 };
    S.po.unshift(x);
    return x;
};

/* barang yang sedang disusun untuk pesanan baru: [[obat, jumlah]] */
const isiPoB = () => S.pil.po ||= [];

PANEL.poBaru = () => {
    const l = isiPoB();
    const c = temuObat(D('po.q'), o => !o.titip && !l.some(x => x[0] === o.id), 5);
    return [
        'Pesanan baru',
        `${fld('Dipesan ke', 'po.p', { pil: pilPemasok() })}
        <section>${fld('Tambah barang', 'po.q', { live: 1, ph: 'Ketik nama obat' })}${c.length ? `<div class="usul">${c.map(o => `<button type="button" data-a="tambahPo" data-v="${o.id}"><span>${E(o.n)}</span><span class="redup kecil">stok ${N(o.stok)}</span></button>`).join('')}</div>` : ''}</section>
        ${l.length ? `<ul class="isiPo">${l.map(([o, q], i) => `<li><span><b class="tebal">${E(Ob(o).n)}</b><br><span class="redup kecil">${E(namaKem(Ob(o), q))}</span></span>${fld('', 'poj' + i, { b: `po:${i}`, isi: q, live: 1, x: `inputmode="numeric" maxlength="6" aria-label="Jumlah ${E(Ob(o).n)}"` })}<button type="button" class="x" data-a="hapusPo" data-v="${i}" aria-label="Hapus ${E(Ob(o).n)}">${ik('silang')}</button></li>`).join('')}</ul>
        ${dafis([['Perkiraan harga', `<b class="tebal">${rp(jum(l, ([o, q]) => Ob(o).ba * q))}</b>`]])}` : '<p class="redup">Belum ada barang dipilih.</p>'}
        <div>${btn('Buat pesanan', 'buatPo', '', '', l.length ? '' : 'disabled')}</div>`
    ];
};

IKAT.po = (v, i) => {
    isiPoB()[i][1] = +String(v).replace(/\D/g, '') || 0;
};

A.tambahPo = v => {
    isiPoB().push([+v, usulQ(Ob(v))]);
    S.d['po.q'] = '';
};

A.hapusPo = v => {
    isiPoB().splice(v, 1);
};

A.buatPo = () => {
    const l = isiPoB();
    if (l.some(x => !x[1]))
        return kabar('Isi jumlah tiap barang.'), false;
    const x = poBaru(D('po.p', 0), l.map(([o, q]) => [o, q, Ob(o).ba]));
    S.pil.po = [];
    lupa('po.');
    S.panel = { j: 'po', v: x.no };
    kabar(`${x.no} dibuat untuk ${S.pemasok[x.pem].n}.`);
};

A.pesanPerlu = () => {
    const l = perlu().map(o => [o, angkaD('pq' + o.id, usulQ(o))]).filter(r => r[1] > 0);
    if (!l.length)
        return kabar('Isi jumlah minimal satu obat.'), false;
    const g = {};
    l.forEach(([o, q]) => (g[Math.max(0, o.pem)] ||= []).push([o.id, q, o.ba]));
    const b = Object.entries(g).map(([p, isi]) => poBaru(p, isi).no);
    lupa('pq');
    S.tab.beli = 'po';
    kabar(b.length > 1 ? `${b.length} pesanan dibuat, satu untuk tiap pemasok.` : `${b[0]} dibuat untuk ${S.pemasok[S.po[0].pem].n}.`);
};

const teksPo = x => [
    `Selamat ${new Date().getHours() < 11 ? 'pagi' : new Date().getHours() < 15 ? 'siang' : new Date().getHours() < 18 ? 'sore' : 'malam'}, ini Apotek Dzaky Farma.`,
    `Kami memesan (${x.no}):`,
    ...x.isi.map(([o, q], i) => `${i + 1}. ${Ob(o).n}, ${namaKem(Ob(o), q)}`),
    `Mohon dikirim ke ${APOTEK.alamat}. Terima kasih.`
].join('\n');

PANEL.po = v => {
    const x = S.po.find(p => p.no === v);
    const s = S.pemasok[x.pem];
    const wa = nomorWa(s.wa);
    return [
        x.no,
        `<div>${x.st ? lenc('Sudah datang', 'b') : lenc('Menunggu barang', 'n')}</div>${dafis([
            ['Pemasok', E(s.n)],
            ['Dipesan', tglId(x.tgl)],
            ...x.isi.map(([o, q, h]) => [`${E(Ob(o).n)}<br><span class="kecil">${E(namaKem(Ob(o), q))}</span>`, rp(q * h)]),
            ['<b class="tebal" style="color:var(--tinta)">Perkiraan harga</b>', `<b class="tebal">${rp(totPo(x))}</b>`]
        ])}${x.st
            ? `<div>${btn('Lihat fakturnya', 'bukaFaktur', x.faktur, 'b2')}</div>`
            : `<div>${btn('Barang sudah datang', 'terimaPo', x.no)}</div>
            <section>
              <h3>Kirim pesanan</h3>
              <div class="baris">${btn('Cetak surat pesanan', 'suratPo', x.no, 'b2')}${btn('Kirim lewat WhatsApp', 'waPo', x.no, 'b2', wa ? '' : 'disabled')}</div>
              ${wa ? '' : '<p class="redup kecil">Nomor WhatsApp pemasok ini belum diisi atau hanya contoh.</p>'}
            </section>
            <div>${btn('Batalkan pesanan', 'batalPo', x.no, 'bh')}</div>`}`
    ];
};

A.waPo = v => {
    const x = S.po.find(p => p.no === v);
    window.open(tautanWa(S.pemasok[x.pem].wa, teksPo(x)), '_blank', 'noopener');
    kabar('WhatsApp dibuka dengan isi pesanannya. Tekan kirim di sana.');
    return false;
};

A.batalPo = v => {
    S.po = S.po.filter(p => p.no !== v);
    S.panel = null;
    kabar(`${v} dibatalkan.`);
};

const apoteker = () => S.peg.find(p => p.j === 'Apoteker');

A.suratPo = v => {
    const x = S.po.find(p => p.no === v);
    const s = S.pemasok[x.pem];
    dialog(`${kop()}<p class="besar" style="text-align:center">Surat pesanan</p>
        <p class="redup" style="text-align:center;margin-bottom:20px">Nomor ${x.no}</p>
        ${dafis([['Kepada', E(s.n)], ['Alamat', `${E(s.alamat)}, ${E(s.kota)}`], ['Tanggal', tglId(x.tgl)]], 'kiriin')}
        <table class="suratT"><thead><tr><th>No.</th><th>Nama obat</th><th class="kn">Jumlah</th></tr></thead><tbody>${x.isi.map(([o, q], i) => `<tr><td>${i + 1}</td><td>${E(Ob(o).n)}</td><td class="kn">${E(namaKem(Ob(o), q))}</td></tr>`).join('')}</tbody></table>
        <div class="ttd2"><span></span><p>Kendari, ${tglId(x.tgl)}<br>Apoteker penanggung jawab<br><br><br>${E(apoteker()?.n || '')}<br><span class="redup kecil">SIPA ${E(apoteker()?.sip || 'belum diisi')}</span></p></div>`, 1);
    return false;
};

/* barang datang: isi pesanannya langsung menjadi isian faktur */
A.terimaPo = v => {
    const x = S.po.find(p => p.no === v);
    A.fakturBaru(x);
};
