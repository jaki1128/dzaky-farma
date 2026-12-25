/* Laporan keuangan: laba rugi, neraca, arus kas, dan buku besar tiap akun */

/* satu lembar laporan. baris: [tulisan, nilai, jenis, akun]
   jenis: 'j' judul kelompok, 't' jumlah, 'h' hasil akhir, kosong = baris biasa */
const lembarL = (judul, ket, baris) => `<article class="laporan">
      <header><h2>${judul}</h2><p class="redup">${ket}</p></header>
      <table><tbody>${baris.filter(Boolean).map(([t, v, j = '', a]) => `<tr class="${j}"><th scope="row">${a ? `<button type="button" class="taut" data-a="bukaAkun" data-v="${a}">${t}</button>` : t}</th><td class="angka">${v === null || v === undefined ? '' : rp(v)}</td></tr>`).join('')}</tbody></table>
    </article>`;

const barisAkun = (m, k, tanda) => Object.keys(AKUN).filter(a => kelompok(a) === k && Math.round(m[a] || 0)).map(a => [AKUN[a][1], tanda * m[a], '', a]);

const barisLR = (h, bag) => bag === 'praktik'
    ? [
        ['Pendapatan praktik', null, 'j'], ...barisAkun(h.m, 'pendapatan', -1), ['Jumlah pendapatan', h.dapat, 't'],
        ['Dibagi untuk', null, 'j'], ...barisAkun(h.m, 'pokok', 1), ['Jumlah yang dibagi', h.pokok, 't']
    ]
    : [
        ['Pendapatan', null, 'j'], ...barisAkun(h.m, 'pendapatan', -1), ['Jumlah pendapatan', h.dapat, 't'],
        ['Biaya langsung', null, 'j'], ...barisAkun(h.m, 'pokok', 1), ['Laba kotor', h.dapat - h.pokok, 't'],
        ['Biaya usaha', null, 'j'], ...barisAkun(h.m, 'beban', 1), ['Jumlah biaya usaha', h.beban, 't'],
        [h.laba < 0 ? 'Rugi bersih' : 'Laba bersih', h.laba, 'h']
    ];

const barisNeraca = s => {
    const { m, laba } = neracaS(s);
    const aset = jum(Object.keys(m).filter(a => kelompok(a) === 'aset'), a => m[a]);
    const hutang = -jum(Object.keys(m).filter(a => kelompok(a) === 'hutang'), a => m[a]);
    return [
        ['Harta', null, 'j'], ...barisAkun(m, 'aset', 1), ['Jumlah harta', aset, 't'],
        ['Hutang', null, 'j'], ...barisAkun(m, 'hutang', -1), ['Jumlah hutang', hutang, 't'],
        ['Modal', null, 'j'], ...barisAkun(m, 'modal', -1), ['Laba sejak awal bulan lalu', laba], ['Jumlah modal', aset - hutang, 't'],
        ['Hutang dan modal', aset, 'h']
    ];
};

const barisArus = r => {
    const m = arusUang(jurnalA(r.a, r.b));
    const l = Object.keys(JENIS_A).filter(k => m[k]).map(k => [JENIS_A[k], m[k]]);
    const buka = jum(UANG, a => jum(S.jurnal.filter(x => x.tgl < r.a || x.k === 'awal'), x => nilaiA(x, a)));
    const masuk = l.filter(x => x[1] > 0);
    const keluar = l.filter(x => x[1] < 0);
    const beda = jum(l, x => x[1]);
    return [
        ['Uang di awal', buka, 't'],
        ['Uang masuk', null, 'j'], ...masuk, ['Jumlah uang masuk', jum(masuk, x => x[1]), 't'],
        ['Uang keluar', null, 'j'], ...keluar, ['Jumlah uang keluar', jum(keluar, x => x[1]), 't'],
        ['Uang di akhir', buka + beda, 'h']
    ];
};

/* [judul, keterangan, baris] untuk layar, cetak, dan Excel */
const isiLaporan = (r, bag) => {
    const j = D('ku.l', 'lr');
    const n = r.a === r.b ? tglId(r.a, tglP) : `${tglId(r.a, tglP)} sampai ${tglId(r.b, tglP)}`;
    if (j === 'nr')
        return ['Neraca', `Seluruh usaha, per ${tglId(r.b, tglP)}`, barisNeraca(r.b)];
    if (j === 'ak')
        return ['Arus kas', `Seluruh usaha, ${n}. Uang di laci, rekening, dan QRIS dihitung bersama`, barisArus(r)];
    return [bag === 'praktik' ? 'Pembagian praktik dokter' : 'Laba rugi', `${bag === 'semua' ? 'Seluruh usaha' : BAGIAN[bag]}, ${n}`, barisLR(hitungLR(jurnalA(r.a, r.b), bag), bag)];
};

const layarLaporan = (r, bag) => {
    const j = D('ku.l', 'lr');
    return `<div class="baris ujung">${saring('ku.l', [['lr', 'Laba rugi'], ['nr', 'Neraca'], ['ak', 'Arus kas']], 'lr')}${btn('Cetak', 'cetakLaporan', '', 'b2 pas')}</div>
        ${lembarL(...isiLaporan(r, bag))}
        <p class="redup">${j === 'lr'
        ? 'Tekan nama akun untuk melihat catatannya di buku besar.'
        : `${bag === 'semua' ? '' : `${j === 'nr' ? 'Neraca' : 'Arus kas'} selalu untuk seluruh usaha, karena rekening dan lacinya satu. `}${j === 'nr' ? 'Penyusutan peralatan belum dihitung.' : ''}`}</p>`;
};

A.cetakLaporan = () => {
    dialog(kop() + lembarL(...isiLaporan(rentang(), bagU())), 1, 'kertasD');
    return false;
};

A.bukaAkun = v => {
    S.d['ku.a'] = v;
    S.tab.keuangan = 'buku';
    S.panel = null;
};

/* buku besar satu akun: saldo berjalan dari yang lama ke yang baru, ditampilkan yang terbaru di atas.
   Akun hutang, modal, dan pendapatan normalnya kredit, jadi tandanya dibalik */
const balikA = a => /hutang|modal|pendapatan/.test(kelompok(a)) && a !== 'prive' ? -1 : 1;

const bukuAkun = (a, r, bag) => {
    const pakai = kelompokLR.test(kelompok(a)) && bag !== 'semua';
    const n = x => balikA(a) * jum(x.l.filter(y => y[0] === a && (!pakai || bagianL(x, y) === bag)), y => y[1]);
    const lr = kelompokLR.test(kelompok(a));
    let s = lr ? 0 : jum(S.jurnal.filter(x => x.tgl < r.a), n);
    const awalS = s;
    const l = S.jurnal.filter(x => x.tgl >= r.a && x.tgl <= r.b && n(x)).reverse().map(x => [x, n(x), s += n(x)]).reverse();
    return { awalS, l, akhir: s, lr };
};

/* yang bertambah di satu catatan, paling banyak tiga baris. Lengkapnya di panel */
const debitJ = x => x.l.filter(y => y[1] > 0).slice(0, 3);

const layarBuku = (r, bag) => {
    const a = D('ku.a');
    const pil = [['', 'Semua akun'], ...Object.entries(AKUN).filter(([k]) => S.jurnal.some(x => x.l.some(y => y[0] === k))).map(([k, x]) => [k, `${x[0]} ${x[1]}`])];
    const alat = `<div class="baris ujung"><div style="width:min(360px,100%)">${fld('', 'ku.a', { pil, x: 'aria-label="Akun"' })}</div>${a ? '' : `<div style="width:min(300px,100%)">${fld('', 'ku.q', { live: 1, ph: 'Cari keterangan', x: 'aria-label="Cari catatan"' })}</div>`}</div>`;
    const tg = x => `${tglId(x.tgl, pendekT)}<br><span class="redup kecil">${x.w}</span>`;
    if (!a) {
        const q = D('ku.q').toLowerCase().trim();
        const semua = jurnalA(r.a, r.b).filter(x => (bag === 'semua' || x.l.some(y => kelompokLR.test(kelompok(y[0])) && bagianL(x, y) === bag)) && x.ket.toLowerCase().includes(q));
        const [l, lagi] = sebagian(semua, 'jurnal');
        return `${alat}${tbl(['Tanggal', 'Keterangan', 'Masuk ke akun', '>Jumlah'], l.map(x => R([
            tg(x),
            `<b class="tebal">${E(x.ket)}</b>`,
            debitJ(x).map(y => AKUN[y[0]][1]).join('<br>'),
            debitJ(x).map(y => rp(y[1])).join('<br>')
        ], 'panel', 'jurnal/' + S.jurnal.indexOf(x), S.panel?.v == S.jurnal.indexOf(x))), 'Tidak ada catatan di rentang ini.')}${lagi}`;
    }
    const b = bukuAkun(a, r, bag);
    const [l, lagi] = sebagian(b.l, 'buku');
    const tambah = balikA(a) > 0 ? ['debit', 'kredit'] : ['kredit', 'debit'];
    return `${alat}<dl class="ringkas"><div><dt>${b.lr ? 'Jumlah' : 'Saldo akhir'} ${AKUN[a][1].toLowerCase()}</dt><dd>${rp(b.akhir)}${b.lr ? '' : `<small>saldo awal ${rp(b.awalS)}</small>`}</dd></div></dl>
        ${tbl(['Tanggal', 'Keterangan', `>Bertambah (${tambah[0]})`, `>Berkurang (${tambah[1]})`, b.lr ? '>Jumlah' : '>Saldo'], l.map(([x, v, s]) => R([
        tg(x), E(x.ket), v > 0 ? rp(v) : '', v < 0 ? rp(-v) : '', rp(s)
    ], 'panel', 'jurnal/' + S.jurnal.indexOf(x), S.panel?.v == S.jurnal.indexOf(x))), 'Tidak ada catatan di rentang ini.')}${lagi}`;
};

/* satu catatan lengkap dengan debit dan kreditnya */
PANEL.jurnal = v => {
    const x = S.jurnal[v];
    const u = l => tbl(['Akun', '>Jumlah'], l.map(y => [`${AKUN[y[0]][1]}<br><span class="redup kecil">${AKUN[y[0]][0]}${kelompokLR.test(kelompok(y[0])) ? ', ' + BAGIAN[bagianL(x, y)].toLowerCase() : ''}</span>`, rp(Math.abs(y[1]))]));
    return [
        E(x.ket),
        `${dafis([['Tanggal', `${tglId(x.tgl, tglP)}, ${x.w}`], x.no && ['Nomor', E(x.no)], x.s && ['Shift', x.s], x.oleh && ['Dicatat', E(x.oleh)]])}
        <section><h3>Debit</h3>${u(x.l.filter(y => y[1] > 0))}</section>
        <section><h3>Kredit</h3>${u(x.l.filter(y => y[1] < 0))}</section>
        ${/^PJ-/.test(x.no || '') && S.nota.some(n => n.no === x.no) ? `<div>${btn('Lihat notanya', 'nota', x.no, 'b2')}</div>` : ''}`
    ];
};

A.excelUang = t => {
    const r = rentang();
    const bag = bagU();
    const nama = `${r.a} sampai ${r.b}`;
    if (t === 'laporan') {
        const [j, k, l] = isiLaporan(r, bag);
        unduhExcel(`${j} ${nama}`, [[`${j}. ${k}`, 60], ['Jumlah (Rp)', 18]], l.filter(Boolean).map(x => [x[2] ? x[0] : '   ' + x[0], x[1] ?? '']));
        return false;
    }
    const a = D('ku.a');
    if (a) {
        const b = bukuAkun(a, r, bag);
        unduhExcel(`Buku besar ${AKUN[a][1]} ${nama}`, [['Tanggal', 13], ['Jam', 8], ['Keterangan', 48], ['Bertambah', 15], ['Berkurang', 15], [b.lr ? 'Jumlah' : 'Saldo', 16]], [...b.l].reverse().map(([x, v, s]) => [new Date(x.tgl + 'T00:00'), x.w, x.ket, v > 0 ? v : '', v < 0 ? -v : '', s]));
        return false;
    }
    unduhExcel(`Jurnal ${nama}`, [['Tanggal', 13], ['Jam', 8], ['Keterangan', 48], ['Kode akun', 11], ['Akun', 30], ['Bagian', 16], ['Debit', 15], ['Kredit', 15]], jurnalA(r.a, r.b).reverse().flatMap(x => x.l.map(y => [
        new Date(x.tgl + 'T00:00'), x.w, x.ket, AKUN[y[0]][0], AKUN[y[0]][1], kelompokLR.test(kelompok(y[0])) ? BAGIAN[bagianL(x, y)] : '', y[1] > 0 ? y[1] : '', y[1] < 0 ? -y[1] : ''
    ])));
    return false;
};
