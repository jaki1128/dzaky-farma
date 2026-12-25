/* Penjualan apotek: cari barang, keranjang, resep dari dokter luar, dan pembayaran.
   Shift ada di shift.js, nota di nota.js */

const CARA = ['Tunai', 'QRIS', 'Debit', 'Transfer'];

/* keranjang yang sedang diisi. isi = [{ o: nomor obat, n: jumlah, kem: 1 bila per kemasan, d: potongan, a: aturan pakai }] */
const kerJ = () => S.pil.jual ||= { isi: [], p: 0 };
const resepL = () => D('jl.resep') === 'luar';
const hargaJ = o => Pz(kerJ().p)?.poin && o.h2 || o.h;

const barisJ = r => {
    const o = Ob(r.o);
    const q = (+r.n || 0) * (r.kem ? o.kem[1] : 1);
    const h = hargaJ(o);
    return { o: o.id, n: o.n, s: o.s, q, h, d: Math.min(+r.d || 0, q * h), a: r.a || '', ...(r.kem ? { kem: [o.kem[0], +r.n || 0] } : {}) };
};

const hitungJ = () => {
    const isi = kerJ().isi.map(barisJ);
    const sub = jum(isi, nilaiB);
    const disk = Math.min(angkaD('jl.disk'), sub);
    const lain = angkaD('jl.lain');
    return { isi, sub, disk, lain, total: sub - disk + lain };
};

/* data resep dari luar yang wajib ada: [kunci, tulisan, contoh] */
const RESEP_L = [
    ['no', 'Nomor resep', '118/XII'],
    ['dok', 'Nama dokter', 'dr. ...'],
    ['sip', 'SIP dokter', 'Tertulis di kop resep'],
    ['pas', 'Nama pasien', ''],
    ['umur', 'Umur pasien', '34 tahun']
];

/* yang masih kurang sebelum bisa dibayar; kosong berarti siap */
const kurangJ = h => {
    const o = r => Ob(r.o);
    const pakai = {};
    h.isi.forEach(r => pakai[r.o] = (pakai[r.o] || 0) + r.q);
    const kosongQ = h.isi.find(r => !r.q);
    const lebih = h.isi.find(r => pakai[r.o] > o(r).stok);
    if (kosongQ)
        return `Isi jumlah ${kosongQ.n}.`;
    if (lebih)
        return `Stok ${lebih.n} tinggal ${N(o(lebih).stok)} ${lebih.s}.`;
    if (resepL()) {
        const k = RESEP_L.find(([k]) => !D('jl.' + k).trim());
        const a = h.isi.find(r => !r.a.trim() && !/alkes|lain/.test(o(r).g));
        if (k)
            return `Isi ${k[1][0].toLowerCase()}${k[1].slice(1)}.`;
        if (a)
            return `Isi aturan pakai ${a.n}.`;
    }
    else if (h.isi.some(r => !bebasJual(o(r)) && o(r).g !== 'alkes'))
        return 'Obat keras harus memakai resep dokter.';
    if (D('jl.cara', 'Tunai') === 'Tunai' && angkaD('jl.terima') < h.total)
        return angkaD('jl.terima') ? `Uangnya kurang ${rp(h.total - angkaD('jl.terima'))}.` : 'Isi uang yang diterima.';
    return '';
};

const bolehJ = o => o.stok > 0 && (resepL() || bebasJual(o) || o.g === 'alkes');
/* yang bisa langsung dijual di atas, yang perlu resep atau habis di bawahnya */
const cariJ = () => temuObat(D('jualq')).sort((a, b) => bolehJ(b) - bolehJ(a));
let pilihJ = 0;

const usulJ = l => `<div class="usul temuJ" role="listbox" aria-label="Barang yang cocok">${l.map((o, i) => {
    const b = bolehJ(o);
    return `<button type="button" role="option" id="uj-${i}" aria-selected="${i === pilihJ}" class="${i === pilihJ ? 'kini' : ''}" data-a="tambahJ" data-v="${o.id}"${b ? '' : ' disabled'}>
                <span><b class="tebal">${E(o.n)}</b><small>${o.stok ? `Stok ${N(o.stok)} ${E(o.s)}, rak ${E(o.rak || 'belum diisi')}` : 'Stok habis'}</small></span>
                ${b || !o.stok ? '' : lenc('Perlu resep')}<span class="angka">${rp(hargaJ(o))}</span></button>`;
}).join('')}</div>`;

const barisKer = (r, i) => {
    const o = Ob(r.o);
    const b = barisJ(r);
    const luar = resepL();
    const kurang = b.q > o.stok;
    return `<li>
          <div class="nk"><b>${E(o.n)}</b><p class="kecil ${kurang ? 'merah tebal' : 'redup'}">${kurang ? `Stok tinggal ${N(o.stok)} ${E(o.s)}` : `${rp(b.h)} per ${E(o.s)}${b.h < o.h ? ', harga anggota' : ''}`}</p></div>
          <div class="ubahQ">
            <button type="button" data-a="qtyJ" data-v="${i}/-1" aria-label="Kurangi ${E(o.n)}"${+r.n > 1 ? '' : ' disabled'}>−</button>
            <input id="f-jn${i}" data-b="jual:${i}:n" data-live="1" value="${r.n}" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Jumlah ${E(o.n)}">
            <button type="button" data-a="qtyJ" data-v="${i}/1" aria-label="Tambah ${E(o.n)}">+</button>
          </div>
          <div class="st">${o.kem ? `<select id="f-jk${i}" data-b="jual:${i}:kem" aria-label="Satuan ${E(o.n)}"><option value="">${E(o.s)}</option><option value="1"${r.kem ? ' selected' : ''}>${E(o.kem[0])} isi ${o.kem[1]}</option></select>` : `<span class="redup">${E(o.s)}</span>`}</div>
          <b class="hg angka">${rp(nilaiB(b))}</b>
          <button type="button" class="x" data-a="hapusJ" data-v="${i}" aria-label="Hapus ${E(o.n)}">${ik('silang')}</button>
          ${luar || r.buka ? `<div class="rin">${luar ? fld('Aturan pakai', 'ja' + i, { b: `jual:${i}:a`, isi: r.a || '', ph: '3 x 1 sesudah makan', x: 'list="aturan" data-live="1"' }) : ''}${r.buka ? fld('Potongan (Rp)', 'jd' + i, { b: `jual:${i}:d`, isi: r.d ? N(r.d) : '', ph: '0', rp: 1, live: 1 }) : ''}</div>` : ''}
          ${r.buka ? '' : `<button type="button" class="taut" data-a="potongJ" data-v="${i}">Beri potongan</button>`}
        </li>`;
};

const pembeliJ = () => {
    const p = Pz(kerJ().p);
    if (p)
        return `<div class="baris ujung"><span class="nm">${av(p.nama)}<span><b class="tebal">${E(p.nama)}</b><br><span class="redup kecil">${p.poin ? `Anggota, ${N(p.poin)} poin` : 'RM ' + E(p.rm)}</span></span></span>${btn('Ganti', 'pembeliJ', '0', 'b2 pas')}</div>`;
    const q = D('jl.plg').toLowerCase().trim();
    const l = q.length > 1 ? S.pasien.filter(x => x.nama.toLowerCase().includes(q)).slice(0, 3) : [];
    return `<div>${fld('Pembeli (opsional)', 'jl.plg', { live: 1, ph: 'Nama, untuk nota dan poin' })}${l.length
        ? `<div class="usul" style="margin-top:6px">${l.map(x => `<button type="button" data-a="pembeliJ" data-v="${x.id}"><span><b class="tebal">${E(x.nama)}</b></span><span class="redup kecil">${x.poin ? `Anggota, ${N(x.poin)} poin` : 'RM ' + x.rm}</span></button>`).join('')}</div>`
        : ''}</div>`;
};

const layarKasir = () => {
    const c = kerJ();
    const h = hitungJ();
    const luar = resepL();
    const l = cariJ();
    const q = D('jualq').trim();
    const cara = D('jl.cara', 'Tunai');
    const u = angkaD('jl.terima');
    const k = c.isi.length ? kurangJ(h) : '';
    const cepat = [...new Set([h.total, Math.ceil(h.total / 5e4) * 5e4, Math.ceil(h.total / 1e5) * 1e5])];
    const sering = S.obat.filter(o => o.stok && (bebasJual(o) || luar && o.g === 'keras') && !o.titip).sort((a, b) => b.jual - a.jual).slice(0, 8);
    const akhir = notaHari()[0];
    pilihJ = Math.max(0, Math.min(pilihJ, l.length - 1));
    return `<div class="lajur tr">
          <section>
            <div class="baris ujung">${saring('jl.resep', [['', 'Tanpa resep'], ['luar', 'Resep dokter luar']], '')}</div>
            ${luar ? `<div class="medan resepJ">${RESEP_L.map(([k, t, ph]) => fld(t, 'jl.' + k, { ph, live: 1 })).join('')}</div>` : ''}
            <div class="cariJ">${ik('cari')}${fld('', 'jualq', { live: 1, ph: 'Cari nama, kode, atau pindai barcode', x: 'aria-label="Cari barang" enterkeyhint="done"' })}<kbd>F2</kbd></div>
            ${l.length ? usulJ(l) : q.length > 1 ? '<p class="redup">Barang itu tidak ada di apotek.</p>' : ''}
            ${c.isi.length
        ? `<ul class="krj">${c.isi.map(barisKer).join('')}</ul>`
        : l.length || q.length > 1 ? '' : `<div class="tumpuk"><h2>Sering dibeli</h2><div class="seringJ">${sering.map(o => `<button type="button" data-a="tambahJ" data-v="${o.id}"><b class="tebal">${E(o.n)}</b><span class="angka">${rp(hargaJ(o))}</span></button>`).join('')}</div></div>`}
            <datalist id="aturan">${ATURAN.map(x => `<option value="${x}">`).join('')}</datalist>
          </section>
          <aside>
            <div class="totJ"><p class="redup">Total${c.isi.length ? ` ${c.isi.length} barang` : ''}</p><p class="angka">${rp(h.total)}</p>${h.disk || h.lain ? `<p class="redup kecil">${[`Barang ${rp(h.sub)}`, h.disk && `potongan ${rp(h.disk)}`, h.lain && `biaya layanan ${rp(h.lain)}`].filter(Boolean).join(', ')}</p>` : ''}</div>
            ${c.isi.length ? `${pembeliJ()}
            ${D('jl.ubah') ? `<div class="medan" style="grid-template-columns:1fr 1fr">${fld('Potongan (Rp)', 'jl.disk', { rp: 1, live: 1, ph: '0' })}${fld('Biaya layanan (Rp)', 'jl.lain', { rp: 1, live: 1, ph: '0' })}</div>` : `<button type="button" class="taut" data-a="set" data-v="jl.ubah=1">Potongan atau biaya layanan</button>`}
            <div class="bayar" role="group" aria-label="Cara bayar">${CARA.map(x => `<button type="button" data-a="set" data-v="jl.cara=${x}" aria-pressed="${x === cara}">${x}</button>`).join('')}</div>
            ${cara === 'Tunai'
            ? `<div>${fld('Uang diterima', 'jl.terima', { rp: 1, live: 1, ph: N(h.total) })}<div class="tunai" style="margin-top:8px">${cepat.map((x, i) => btn(i ? N(x) : 'Uang pas', 'set', `jl.terima=${N(x)}`, 'b2 pas')).join('')}</div></div>
            <p class="baris ujung"><span class="redup">Kembali</span><b class="besar angka" id="kembaliJ">${u > h.total ? rp(u - h.total) : 'Rp0'}</b></p>`
            : cara === 'QRIS' ? qrisContoh(h.total) : `<p class="redup">${cara === 'Debit' ? 'Gesek kartu di mesin EDC, lalu tekan tombol di bawah.' : 'Tunggu uangnya masuk ke rekening apotek, lalu tekan tombol di bawah.'}</p>`}
            <div class="aksibawah" id="bayarJ">${S.shift.t
            ? `${k ? `<p class="redup kecil">${E(k)}</p>` : ''}${btn('Terima pembayaran<kbd>F9</kbd>', 'bayarJ', '', 'penuhB', k ? 'disabled' : '')}`
            : `<p class="redup kecil">Shift belum dibuka, jadi uangnya belum bisa dicatat.</p>${btn('Buka shift', 'tab', 'shift', 'penuhB')}`}</div>`
        : `<p class="redup">Barang yang dipilih dan cara bayarnya muncul di sini.</p>${S.shift.t ? '' : `<div>${btn('Buka shift', 'tab', 'shift')}</div>`}${akhir ? `<div class="akhirJ"><p><span class="redup kecil">Nota terakhir, ${pukul(akhir.t)}</span><br><b class="tebal angka">${rp(akhir.total)}</b></p>${btn('Lihat', 'nota', akhir.no, 'b2 pas')}</div>` : ''}`}
          </aside>
          ${c.isi.length ? `<div class="bilahK"><span><b class="tebal">${rp(h.total)}</b><br><span class="redup kecil">${c.isi.length} barang</span></span>${btn('Ke pembayaran', 'keBayarJ')}</div>` : ''}
        </div>`;
};

/* nota yang dibuat hari ini */
const notaHari = () => S.nota.filter(n => iso(new Date(n.t)) === isoTgl());

const layarNota = () => {
    const q = D('notaq').toLowerCase().trim();
    const c = D('notac', 'semua');
    const l = notaHari().filter(n => (c === 'semua' || n.cara === c) && (n.no + n.plg + n.isi.map(r => r.n).join()).toLowerCase().includes(q));
    const isi = n => n.isi.slice(0, 2).map(r => `${E(r.n)} × ${N(r.q)}`).join(', ') + (n.isi.length > 2 ? `, dan ${n.isi.length - 2} lagi` : '');
    return `<div class="baris ujung"><div style="width:min(340px,100%)">${fld('', 'notaq', { live: 1, ph: 'Cari nomor, pembeli, atau barang', x: 'aria-label="Cari nota"' })}</div>${saring('notac', [['semua', 'Semua'], ...CARA.map(x => [x, x])], 'semua')}</div>
        ${tbl(['Nota', 'Pembeli', 'Isi', 'Cara', '>Total'], l.map(n => R([
        `<b class="tebal">${n.no}</b><br><span class="redup kecil">${pukul(n.t)}</span>`,
        E(n.plg) || '<span class="redup">Tanpa nama</span>',
        isi(n) + (n.resep ? `<br><span class="redup kecil">Resep ${E(n.resep.dok)}</span>` : ''),
        n.cara,
        n.retur ? `${rp(notaDari(n.no).total)}<br><span class="redup kecil">ada yang dikembalikan</span>` : rp(n.total)
    ], 'panel', 'nota/' + n.no, S.panel?.v === n.no)), 'Belum ada nota yang cocok.')}`;
};

HAL.jual = {
    sub: () => S.shift.t ? `Shift ${E(S.shift.oleh)}, dibuka ${pukul(S.shift.t)}` : 'Shift belum dibuka',
    tab: () => [['kasir', 'Kasir'], ['nota', `Nota hari ini (${notaHari().length})`], ['shift', 'Shift']],
    alat: t => t === 'kasir'
        ? (S.tahan.length ? btn(`Tertahan (${S.tahan.length})`, 'panel', 'tahan/1', 'b2') : '') + (kerJ().isi.length ? btn('Tahan dulu', 'tahanJ', '', 'b2') : '')
        : '',
    isi: t => t === 'nota' ? layarNota() : t === 'shift' ? layarShift() : layarKasir()
};

IKAT.jual = (v, i, f) => {
    const r = kerJ().isi[i];
    const a = String(v).replace(/\D/g, '');
    r[f] = f === 'n' ? a && +a : f === 'd' ? +a : f === 'kem' ? +v : v;
};

A.tambahJ = v => {
    const o = Ob(v);
    const c = kerJ();
    if (!bolehJ(o))
        return kabar(o.stok ? `${o.n} termasuk obat keras, pilih "Resep dokter luar" dulu.` : `Stok ${o.n} habis.`), false;
    const r = c.isi.find(x => x.o === o.id);
    /* tablet dan kapsul biasanya dijual per strip isi 10 */
    const n = /tablet|kapsul/.test(o.s) ? Math.min(10, o.stok) : 1;
    r ? r.n = (+r.n || 0) + (r.kem ? 1 : n) : c.isi.push({ o: o.id, n });
    S.d.jualq = '';
    pilihJ = 0;
    setTimeout(() => matchMedia('(pointer:fine)').matches && $('f-jualq')?.focus({ preventScroll: true }));
};

A.qtyJ = v => {
    const [i, n] = v.split('/').map(Number);
    const r = kerJ().isi[i];
    r.n = Math.max(1, (+r.n || 0) + n);
};

A.hapusJ = v => {
    kerJ().isi.splice(v, 1);
};

A.potongJ = v => {
    kerJ().isi[v].buka = 1;
    setTimeout(() => $('f-jd' + v)?.focus());
};

A.pembeliJ = v => {
    kerJ().p = +v;
    S.d['jl.plg'] = +v ? Pz(v).nama : '';
};

A.keBayarJ = () => {
    document.querySelector('.lajur.tr>aside')?.scrollIntoView({ behavior: tenang() ? 'auto' : 'smooth', block: 'start' });
    return false;
};

const kosongkanJ = () => {
    S.pil.jual = { isi: [], p: 0 };
    lupa('jl.');
    S.d.jualq = '';
};

/* pembeli yang masih mengambil barang lain: keranjangnya disimpan dulu */
A.tahanJ = () => {
    const c = kerJ();
    const d = Object.fromEntries(Object.entries(S.d).filter(([k]) => k.startsWith('jl.')));
    S.tahan.unshift({ id: Date.now(), t: Date.now(), ...c, d, total: hitungJ().total, nama: Pz(c.p)?.nama || D('jl.plg').trim() });
    kosongkanJ();
    kabar('Belanjaannya ditahan. Buka lagi lewat tombol Tertahan.');
};

PANEL.tahan = () => [
    'Belanjaan tertahan',
    S.tahan.length
        ? `<ul class="tahanL">${S.tahan.map(x => `<li><p><b class="tebal">${E(x.nama) || 'Tanpa nama'}</b><small>${x.isi.map(r => E(Ob(r.o).n)).join(', ')}</small><small class="angka">${rp(x.total)}, ditahan ${lama(x.t)}${mnt(x.t) < 1 ? '' : ' lalu'}</small></p><span class="baris">${btn('Lanjutkan', 'lanjutJ', x.id, 'pas')}${btn('Hapus', 'buangJ', x.id, 'bh pas')}</span></li>`).join('')}</ul>`
        : '<p class="redup">Tidak ada belanjaan yang ditahan.</p>'
];

A.lanjutJ = v => {
    if (kerJ().isi.length)
        A.tahanJ();
    const i = S.tahan.findIndex(x => x.id === +v);
    const x = S.tahan.splice(i, 1)[0];
    S.pil.jual = { isi: x.isi, p: x.p };
    Object.assign(S.d, x.d);
    S.panel = null;
};

A.buangJ = v => {
    S.tahan = S.tahan.filter(x => x.id !== +v);
    if (!S.tahan.length)
        S.panel = null;
    kabar('Belanjaan yang ditahan dihapus.');
};

A.bayarJ = () => {
    const h = hitungJ();
    const k = !h.isi.length ? 'Pilih barangnya dulu.' : !S.shift.t ? 'Buka shift dulu.' : kurangJ(h);
    if (k)
        return kabar(k), false;
    const c = kerJ();
    const p = Pz(c.p);
    const cara = D('jl.cara', 'Tunai');
    const n = {
        no: 'PJ-' + String(++S.noNota).padStart(4, '0'),
        t: Date.now(),
        oleh: aku().n,
        p: p?.id || 0,
        plg: p?.nama || D('jl.plg').trim(),
        wa: p?.wa || '',
        email: '',
        isi: h.isi,
        disk: h.disk,
        lain: h.lain,
        total: h.total,
        cara,
        terima: cara === 'Tunai' ? angkaD('jl.terima') : h.total,
        resep: resepL() ? { no: D('jl.no').trim(), dok: D('jl.dok').trim(), sip: D('jl.sip').trim(), pasien: D('jl.pas').trim(), umur: D('jl.umur').trim() } : null
    };
    S.nota.unshift(n);
    catat('jual', `Nota ${n.no}${n.plg ? ', ' + n.plg : ''}`, isiNota(n, Ob), { no: n.no, b: 'apotek' });
    n.isi.forEach(r => terjual(Ob(r.o), r.q, 'Nota ' + n.no));
    if (p?.poin)
        p.poin += Math.floor(n.total / 1000);
    p && catatTemu('obat', p);
    kosongkanJ();
    gambar();
    A.nota(n.no, true);
    kabar(`${n.no} tercatat, ${rp(n.total)} ${cara === 'Tunai' ? 'tunai' : 'lewat ' + cara}.`);
    return false;
};

/* rincian nota dan barang yang dikembalikan */
const sisaR = (n, r) => r.q - jum((n.retur || []).filter(x => x.o === r.o), x => x.q);

PANEL.nota = v => {
    const n = S.nota.find(x => x.no === v);
    const l = n.isi.map((r, i) => [r, i]).filter(([r]) => sisaR(n, r));
    const y = notaDari(v);
    return [
        n.no,
        `${dafis([
            ['Jam', pukul(n.t)],
            ['Kasir', E(n.oleh)],
            ['Pembeli', E(n.plg) || 'Tanpa nama'],
            n.resep && ['Resep', `${E(n.resep.no)}, ${E(n.resep.dok)}`],
            n.resep && ['Pasien', `${E(n.resep.pasien)}, ${E(n.resep.umur)}`],
            ...y.baris.map(b => [`${E(b[0])}<br><span class="kecil">${E(b[1])}</span>`, rp(b[2])]),
            ...y.kurang.map(b => [E(b[0]), rp(b[1])]),
            [`<b class="tebal" style="color:var(--tinta)">Total, ${n.cara}</b>`, `<b class="tebal">${rp(y.total)}</b>`]
        ])}<div class="baris">${btn('Kirim atau cetak', 'nota', n.no)}${n.isi.some(r => r.a) ? btn('Cetak etiket', 'etiket', n.no, 'b2') : ''}</div>
        ${l.length ? `<section>
              <h3>Barang dikembalikan pembeli</h3>${l.map(([r, i]) => fld(`${E(r.n)}, paling banyak ${N(sisaR(n, r))} ${E(r.s)}`, `rj${n.no}.${i}`, { ph: '0', x: 'inputmode="numeric" maxlength="5"' })).join('')}
              <label class="cek"><input type="checkbox" id="f-rj-utuh" data-d="rj.rusak"${D('rj.rusak') ? ' checked' : ''}>Barangnya rusak, jangan masuk stok lagi</label>
              <div>${btn('Kembalikan uang tunai', 'returJ', n.no, 'b2')}</div>
            </section>` : ''}`
    ];
};

A.returJ = v => {
    const n = S.nota.find(x => x.no === v);
    const l = n.isi.map((r, i) => [r, angkaD(`rj${v}.${i}`)]).filter(x => x[1]);
    const lebih = l.find(([r, q]) => q > sisaR(n, r));
    if (!l.length)
        return kabar('Isi jumlah barang yang dikembalikan.'), false;
    if (lebih)
        return kabar(`${lebih[0].n} yang dibeli tinggal ${N(sisaR(n, lebih[0]))} ${lebih[0].s}.`), false;
    if (!S.shift.t)
        return kabar('Buka shift dulu, uangnya diambil dari laci.'), false;
    /* potongan seluruh nota ikut dibagi, jadi yang dikembalikan sesuai yang dulu dibayar */
    const porsi = 1 - n.disk / (jum(n.isi, nilaiB) || 1);
    const rusak = D('rj.rusak');
    const baris = [];
    let uang = 0;
    l.forEach(([r, q]) => {
        const o = Ob(r.o);
        const nilai = Math.round(nilaiB(r) / r.q * q * porsi);
        uang += nilai;
        (n.retur ||= []).push({ o: r.o, n: r.n, s: r.s, q, nilai });
        hitungLaku(o, -q);
        baris.push([o.titip ? 'jualTitip' : 'obat', nilai]);
        if (o.titip) {
            baris.push(['setoran', -q * o.b], ['titipan', q * o.b]);
            o.titip.laku -= q;
        }
        else if (!rusak)
            baris.push(['hpp', -nilaiS(o, q)], ['stok', nilaiS(o, q)]);
        if (!rusak || o.titip)
            stok(o, q, 'Dikembalikan, nota ' + n.no);
    });
    catat('retur', `Barang nota ${n.no} dikembalikan`, [...baris, ['kas', -uang]], { no: n.no, b: 'apotek' });
    const p = Pz(n.p);
    if (p?.poin)
        p.poin = Math.max(1, p.poin - Math.floor(uang / 1000));
    lupa(`rj${v}.`);
    delete S.d['rj.rusak'];
    kabar(`${rp(uang)} dikembalikan ke pembeli dari laci.`);
};

/* papan ketik kasir: Enter memasukkan barang, F2 ke pencarian, F9 menerima pembayaran */
document.addEventListener('keydown', e => {
    if (S.hal !== 'jual' || !aku() || document.querySelector('dialog[open]') || T() !== 'kasir')
        return;
    if (e.key === 'F2') {
        e.preventDefault();
        $('f-jualq')?.focus();
    }
    else if (e.key === 'F9') {
        e.preventDefault();
        kerJ().isi.length && A.bayarJ() !== false && gambar();
    }
    else if (e.target.id === 'f-jualq') {
        const l = cariJ();
        if (/^Arrow(Up|Down)$/.test(e.key) && l.length) {
            e.preventDefault();
            pilihJ = (pilihJ + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length;
            gambar();
        }
        else if (e.key === 'Enter' && l.length) {
            e.preventDefault();
            const o = l.find(x => x.bar === D('jualq').trim()) || l[pilihJ];
            if (A.tambahJ(o.id) !== false)
                gambar();
        }
    }
});
