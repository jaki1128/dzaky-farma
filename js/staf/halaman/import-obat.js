/* Upload data obat dari Excel. Judul kolomnya mengikuti template, dan nama kolom dari aplikasi apotek lain juga dikenali */

/* judul kolom yang dikenali untuk tiap isian, yang paling pasti di depan. Spasi dan tanda baca diabaikan */
const KOLOM_O = {
    n: ['namaobat', 'nama', 'namabarang', 'namaproduk', 'obat'],
    kode: ['kodeobat', 'kode', 'kodebarang', 'sku'],
    bar: ['kodebarcode', 'barcode', 'barcodeobat', 'kodebatang'],
    pabrik: ['pabrik', 'namapabrik', 'produsen'],
    g: ['golongan', 'golonganobat'],
    kat: ['kategori', 'kategoriobat'],
    jenis: ['jenisobat', 'jenis'],
    rak: ['lokasi', 'rak', 'lokasirak', 'lokasiobat'],
    min: ['minimumstok', 'stokminimum', 'minimalstok', 'stokminimal', 'minstok', 'stokmin'],
    s: ['satuan', 'satuan1', 'satuanterkecil'],
    kem: ['satuan2', 'satuanke2'],
    isi: ['konversi', 'konversi2', 'konversisatuan2'],
    stok: ['stokobat', 'stok', 'jumlahstok', 'sisastok', 'totalstok'],
    e: ['tanggalexpired', 'tglexpired', 'expired', 'expireddate', 'kedaluwarsa', 'kadaluarsa'],
    b: ['nobatch', 'batch', 'nomorbatch'],
    hpp: ['hpp', 'hargapokok'],
    hnappn: ['hnappn'],
    hna: ['hna', 'hargabeli', 'hargabeliterakhir', 'hargamodal'],
    h: ['hargajual1', 'hargajual', 'harga', 'hargajualumum'],
    h2: ['hargajual2'],
    kand: ['kandungan', 'komposisi', 'zataktif'],
    guna: ['indikasi', 'deskripsi', 'kegunaan'],
    pem: ['supplier', 'pemasok', 'pbf']
};

const ratakan = t => String(t).toLowerCase().replace(/[^a-z0-9]/g, '');

const golDari = t => {
    const s = String(t).toLowerCase();
    return /narkot|psikot/.test(s) ? 'khusus'
        : /terbatas/.test(s) ? 'terbatas'
        : /keras|wajib apotek|owa|prekursor/.test(s) ? 'keras'
        : /bebas/.test(s) ? 'bebas'
        : /alkes|alat|bmhp|medis habis/.test(s) ? 'alkes'
        : /suplemen|vitamin|jamu|herbal|tradisional|kosmetik|makanan|minuman|susu|non|umum/.test(s) ? 'lain' : '';
};

/* 1.200, 1200.50, atau 1,200.50 menjadi angka */
const angkaDari = t => {
    let s = String(t).replace(/[^\d.,-]/g, '');
    if (/[.,]\d{3}$/.test(s) && !/[.,]\d{3}[.,]\d+$/.test(s))
        s = s.replace(/[.,]/g, '');
    else if (/,\d+$/.test(s))
        s = s.replace(/\./g, '').replace(',', '.');
    else
        s = s.replace(/,/g, '');
    return Math.max(0, parseFloat(s) || 0);
};

/* tanggal kedaluwarsa menjadi 2027-08; Excel menyimpan tanggal sebagai jumlah hari sejak 1900 */
const expDari = t => {
    const s = String(t).trim();
    const buat = (th, bl) => bl >= 1 && bl <= 12 && th >= 2000 && th < 2100 ? `${th}-${String(bl).padStart(2, '0')}` : '';
    if (/^\d{5}(\.\d+)?$/.test(s))
        return new Date((+s - 25569) * 864e5).toISOString().slice(0, 7);
    let m = s.match(/^(\d{4})[-/.](\d{1,2})/);
    if (m)
        return buat(+m[1], +m[2]);
    m = s.match(/^\d{1,2}[-/. ](\d{1,2})[-/. ](\d{4})/) || s.match(/^(\d{1,2})[-/. ](\d{4})$/);
    if (m)
        return buat(+m[2], +m[1]);
    m = s.match(/([a-z]{3,})[-/. ]*(\d{4})/i);
    const b = m ? BULAN.findIndex(n => n.toLowerCase().slice(0, 3) === { may: 'mei', aug: 'agu', agt: 'agu', oct: 'okt', dec: 'des' }[m[1].toLowerCase().slice(0, 3)] || n.toLowerCase().slice(0, 3) === m[1].toLowerCase().slice(0, 3)) + 1 : 0;
    return b ? buat(+m[2], b) : '';
};

const CONTOH_O = `Nama Obat;Pabrik;Golongan;Kategori;Lokasi;Minimum Stok;Satuan;Stok Obat;Tanggal Expired;Kode Barcode;No.Batch;HNA;HNA + PPN;HPP;Harga Jual 1;Harga Jual 2;Satuan 2;Konversi;Jenis Obat;Kandungan
Zinc 20 mg;Pabrik Contoh A;Obat Bebas;Vitamin;B1;200;tablet;600;31/08/2028;2000000009016;ZN2609;450;500;500;900;850;box;100;Non Konsinyasi;Zinc sulfate 20 mg
Cetirizine 10 mg;Pabrik Contoh B;Obat Keras;Alergi;A2;150;tablet;400;30/11/2027;2000000009023;CZ2607;380;422;422;800;;box;50;Non Konsinyasi;Cetirizine HCl 10 mg
Paracetamol 500 mg;Pabrik Contoh A;Obat Bebas;Pereda nyeri dan demam;A1;900;tablet;2480;31/07/2028;;PC2612;265;294;285;550;;box;100;Non Konsinyasi;Paracetamol 500 mg
Salep luka 10 g;Pabrik Contoh C;Obat Bebas Terbatas;Kulit;B4;20;tube;36;31/01/2028;2000000009047;SL2605;7000;7770;7770;12500;12000;;;Non Konsinyasi;Povidone iodine 10%
Sirup batuk anak 60 ml;Pabrik Contoh A;Obat Bebas;Batuk;B2;30;botol;48;30/06/2026;2000000009054;SB2406;8200;9102;9102;0;;;;Non Konsinyasi;Glyceryl guaiacolate
Masker medis;Pabrik Contoh D;Alkes;Alat kesehatan;D3;5;box;24;;2000000009061;MS2601;14000;15540;15540;25000;;;;Non Konsinyasi;`;

/* baris berkas menjadi obat, beserta hasil pemeriksaannya */
const periksaObat = l => {
    /* judul kolom dicari di sepuluh baris pertama, karena kadang ada nama apotek di atasnya */
    const j = l.slice(0, 10).findIndex(r => r.some(x => KOLOM_O.n.includes(ratakan(x))) && r.filter(x => x).length > 2);
    if (j < 0)
        return null;
    const judul = l[j].map(ratakan);
    const kol = Object.fromEntries(Object.entries(KOLOM_O).map(([k, n]) => [k, n.map(x => judul.indexOf(x)).find(i => i >= 0) ?? -1]).filter(x => x[1] >= 0));
    const ada = new Map(S.obat.flatMap(o => [[ratakan(o.n), o], ...(o.bar ? [[o.bar, o]] : [])]));
    const sudah = new Map();
    const kini = isoTgl().slice(0, 7);
    const isi = [];
    for (const r of l.slice(j + 1)) {
        const a = k => kol[k] === undefined ? '' : r[kol[k]] ?? '';
        const nama = a('n').replace(/\s+/g, ' ').slice(0, 90);
        if (!nama)
            continue;
        const kem = a('kem').toLowerCase();
        const per = angkaDari(a('isi'));
        const x = {
            n: nama, kode: a('kode').slice(0, 20), bar: a('bar').replace(/\.0+$/, '').replace(/[^\dA-Za-z]/g, '').slice(0, 20), pabrik: a('pabrik').slice(0, 60), g: golDari(a('g')), kat: a('kat').slice(0, 50), rak: a('rak').slice(0, 20),
            min: Math.round(angkaDari(a('min'))), s: a('s').toLowerCase().slice(0, 20) || 'buah', kem: kem && per > 1 ? [kem.slice(0, 20), Math.round(per)] : null,
            ba: angkaDari(a('hpp')) || angkaDari(a('hnappn')) || angkaDari(a('hna')), h: Math.round(angkaDari(a('h'))), h2: Math.round(angkaDari(a('h2'))),
            kand: a('kand').slice(0, 160), guna: a('guna').slice(0, 200), stok: Math.round(angkaDari(a('stok'))), b: a('b').slice(0, 30), e: expDari(a('e')), titip: /^kons/i.test(a('jenis')) ? 1 : 0
        };
        const kunci = ratakan(nama);
        /* obat yang sama di beberapa baris berarti beberapa batch */
        const kembar = sudah.get(kunci);
        if (kembar) {
            x.stok && kembar.bts.push([x.b || 'Dari berkas', x.e, x.stok]);
            kembar.x.stok += x.stok;
            continue;
        }
        const lama = ada.get(x.bar) || ada.get(kunci);
        const s = nama.length < 3 ? 'Nama terlalu pendek' : !x.h ? 'Harga jual kosong' : '';
        const ket = [!x.g && kol.g !== undefined && 'golongan belum jelas, dianggap keras', x.e && x.e < kini && x.stok && 'sudah kedaluwarsa', x.ba && x.h && x.h < x.ba && 'harga jual di bawah harga beli'].filter(Boolean).join(', ');
        x.g ||= lama ? lama.g : 'keras';
        const y = { x, lama: lama?.id || 0, salah: s, ket, bts: x.stok ? [[x.b || 'Dari berkas', x.e, x.stok]] : [] };
        sudah.set(kunci, y);
        isi.push(y);
    }
    return { isi, kol };
};

const layarImporObat = () => {
    const l = S.pil.impO;
    const h = l && periksaObat(l.baris);
    if (!h)
        return `${l ? '<p class="merah tebal" role="alert">Kolom nama obat tidak ditemukan. Pastikan baris judulnya ikut, misalnya "Nama Obat".</p>' : ''}
            <div class="dua">
              <section class="tumpuk">
                <h2>Upload data obat</h2>
                <ol class="langkahV">
                  <li>Unduh template Excel, lalu isi datanya tanpa mengubah judul kolom.</li>
                  <li>Upload berkasnya di sini. Isinya diperiksa dulu sebelum masuk.</li>
                  <li>Pilih aturan untuk obat yang sudah ada, lalu masukkan.</li>
                </ol>
                <div class="baris"><label class="btn" for="berkasO">Upload data</label>${btn('Unduh template', 'templateO', '', 'b2')}${btn('Coba dengan contoh', 'contohImpO', '', 'b2')}</div>
              </section>
              <section class="tumpuk">
                <h2>Yang dibaca dari berkas</h2>
                <p class="redup">Nama, pabrik, golongan, kategori, rak, satuan dan kemasan, barcode, harga beli, harga jual, stok, batch, dan kedaluwarsa.</p>
                <p class="redup">Berkas dari aplikasi apotek lain juga bisa, selama ada baris judul kolomnya.</p>
                <p class="redup">Berkasnya dibaca di browser ini saja, tidak dikirim ke mana pun. Di versi contoh ini hasilnya hilang lagi setelah tiga jam.</p>
              </section></div>`;
    const lewati = D('io.ada', 'ganti') === 'lewati';
    const siap = h.isi.filter(x => !x.salah && !(lewati && x.lama));
    const baru = siap.filter(x => !x.lama).length;
    const salah = h.isi.filter(x => x.salah).length;
    const dilewati = h.isi.length - siap.length;
    const f = D('ioq', 'semua');
    const [r, lagi] = sebagian(h.isi.filter(x => f === 'semua' || (f === 'salah' ? x.salah : f === 'cek' ? !x.salah && x.ket : f === 'baru' ? !x.salah && !x.lama : !x.salah && x.lama)), 'io');
    const cek = siap.filter(x => x.ket).length;
    return `<div class="baris ujung"><div><p class="besar">${N(baru)} obat baru, ${N(siap.length - baru)} diganti${dilewati ? `, ${N(dilewati)} dilewati` : ''}</p><p class="redup">Dari ${E(l.nama)}</p></div>
          <div class="baris">${btn('Ganti berkas', 'batalImpO', '', 'b2')}${btn(`Masukkan ${N(siap.length)} obat`, 'imporObat', '', '', siap.length ? '' : 'disabled')}</div></div>
        <div class="aturO">${fld('Bila obatnya sudah ada', 'io.ada', { pil: ATURAN_ADA })}<label class="cek"><input type="checkbox" id="f-io-stok" data-d="io.tanpa"${D('io.tanpa') ? ' checked' : ''}>Jangan ubah stok</label></div>
        <div>${saring('ioq', [['semua', `Semua (${N(h.isi.length)})`], ['baru', 'Baru'], ['lama', 'Sudah ada'], ...(cek ? [['cek', `Perlu dilihat (${N(cek)})`]] : []), ...(salah ? [['salah', `Bermasalah (${N(salah)})`]] : [])], 'semua')}</div>
        ${tbl(['Obat', 'Golongan', 'Satuan', '>Harga beli', '>Harga jual', '>Stok', 'Hasil periksa'], r.map(({ x, lama, salah, ket, bts }) => [
        `<b class="tebal">${E(x.n)}</b>${x.kand ? `<br><span class="redup kecil">${E(x.kand)}</span>` : ''}`,
        gol(x.g),
        E(x.s) + (x.kem ? `<br><span class="redup kecil">${E(x.kem[0])} isi ${N(x.kem[1])}</span>` : ''),
        x.ba ? rp(x.ba) : '',
        x.h ? rp(x.h) : '',
        N(x.stok) + (bts.length > 1 ? `<br><span class="redup kecil">${bts.length} batch</span>` : ''),
        salah ? lenc(salah) : `${lama ? lewati ? 'Sudah ada, dilewati' : 'Diganti' : 'Baru'}${ket ? `<br><span class="merah kecil">${ket[0].toUpperCase() + ket.slice(1)}</span>` : ''}`
    ]), 'Tidak ada obat di kelompok ini.')}${lagi}`;
};

A.contohImpO = () => {
    S.pil.impO = { nama: 'contoh bawaan', baris: bacaCsv(CONTOH_O) };
};

/* template: judul kolom yang dibaca aplikasi ini, dengan dua baris contoh */
A.templateO = () => {
    const [j, ...b] = bacaCsv(CONTOH_O);
    unduhExcel('Template data obat', j.map(x => [x, Math.max(13, x.length + 4)]), b.slice(0, 2).map(r => r.map((x, i) => x && /^(Minimum Stok|Stok Obat|HNA|HNA \+ PPN|HPP|Harga Jual [12]|Konversi)$/.test(j[i]) ? +x : x)));
    return false;
};

A.batalImpO = () => {
    S.pil.impO = null;
    lupa('io');
};

A.imporObat = () => {
    const lewati = D('io.ada', 'ganti') === 'lewati';
    const { isi: semua, kol } = periksaObat(S.pil.impO.baris);
    const h = semua.filter(x => !x.salah && !(lewati && x.lama));
    const tanpa = D('io.tanpa');
    let nilai = 0;
    let baru = 0;
    for (const { x, lama, bts } of h) {
        let o = Ob(lama);
        const { stok: jumlah, b, e, titip, ...isi } = x;
        const ada = Object.fromEntries(Object.entries(isi).filter(([k, v]) => v || k === 'g'));
        if (o) {
            /* data lamanya diganti: kolom yang ada di berkas ikut dikosongkan bila selnya kosong */
            for (const k of ['kand', 'guna', 'pabrik', 'rak', 'bar', 'h2', 'min', 'kem'])
                if (kol[k] !== undefined && !isi[k])
                    o[k] = { h2: 0, min: 0, kem: null }[k] ?? (k === 'bar' ? o.bar : k === 'kem' ? null : '');
            const { ba, ...lain } = ada;
            Object.assign(o, lain, ba ? { ba } : {});
        }
        else {
            o = tambahObat({ kat: 'Belum dikelompokkan', ...ada, b: x.ba, ...(titip ? { titip: { pem: x.pabrik || 'Pemilik belum diisi', laku: 0, setor: 0 } } : {}) });
            baru++;
        }
        if (!bebasJual(o))
            o.toko = false;
        if (tanpa || !bts.length)
            continue;
        /* stok di berkas menggantikan stok di sini. Selisih nilainya dicatat, supaya buku besar tetap cocok */
        const dulu = o.titip ? 0 : o.stok * o.b;
        o.bts = [];
        const s0 = o.stok;
        o.stok = 0;
        if (!o.titip && x.ba)
            o.b = x.ba;
        bts.forEach(t => stok(o, t[2], 'Dari berkas', [t[0], t[1] || isoTgl(730).slice(0, 7)]));
        S.mutasi.splice(0, bts.length, [Date.now(), o.id, o.stok - s0, 'Stok dari berkas upload', o.stok]);
        nilai += o.titip ? 0 : o.stok * o.b - dulu;
    }
    if (Math.round(nilai))
        catat('awal', 'Stok dari berkas upload', [['stok', Math.round(nilai)], ['modal', -Math.round(nilai)]], { b: 'apotek', s: '' });
    S.log.unshift([jam(), aku().n, `Memasukkan ${h.length} obat dari ${S.pil.impO.nama}`]);
    A.batalImpO();
    S.hal = 'master';
    S.tab.master = 'obat';
    alamat('#master', 1);
    kabar(`${N(baru)} obat baru masuk, ${N(h.length - baru)} diganti.`);
};

document.addEventListener('change', e => {
    const f = e.target.id === 'berkasO' && e.target.files[0];
    if (!f)
        return;
    bacaBerkas(f).then(baris => {
        S.pil.impO = { nama: f.name, baris };
        gambar();
    }, x => kabar(x.message));
});
