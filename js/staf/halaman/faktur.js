/* Faktur pembelian: dari pemasok mana, apa isinya, batch dan kedaluwarsanya, dan bagaimana dibayar.
   Setelah disimpan, stok dan hutangnya bertambah sendiri */

/* isian faktur yang sedang dibuat ada di S.pil.fb: { po, isi: [{ o, n, kem, h, d, b, e }] } */
const barisF = r => {
    const o = Ob(r.o);
    const n = +r.n || 0;
    return { o, q: n * (r.kem ? o.kem[1] : 1), nilai: Math.max(0, n * (+r.h || 0) - (+r.d || 0)) };
};

const hitungFb = () => {
    const sub = jum(S.pil.fb.isi, r => barisF(r).nilai);
    const disk = Math.min(angkaD('fb.disk'), sub);
    const ppn = D('fb.ppn') ? Math.round((sub - disk) * D('fb.ppn') / 100) : 0;
    const kirim = angkaD('fb.kirim');
    return { sub, disk, ppn, kirim, total: sub - disk + ppn + kirim };
};

const barangF = (o, q) => {
    const kem = o.kem && (!q || q % o.kem[1] === 0) ? 1 : 0;
    return { o: o.id, n: q ? q / (kem ? o.kem[1] : 1) : 1, kem, h: Math.round(o.ba * (kem ? o.kem[1] : 1)), d: 0, b: '', e: '' };
};

const jtBawaan = () => {
    const d = new Date(D('fb.tgl', isoTgl()) + 'T12:00');
    d.setDate(d.getDate() + (S.pemasok[D('fb.pem', 0)]?.tempo || 0));
    return isNaN(d) ? isoTgl() : iso(d);
};

A.fakturBaru = x => {
    lupa('fb');
    S.pil.fb = { po: x?.no || '', isi: x?.isi ? x.isi.map(([o, q]) => barangF(Ob(o), q)) : [] };
    if (x?.no)
        S.d['fb.pem'] = String(x.pem);
    S.hal = 'beli';
    S.tab.beli = 'faktur';
    S.panel = null;
};

A.batalFb = () => {
    S.pil.fb = null;
    lupa('fb');
};

/* untung dari harga jual sekarang bila harga belinya seperti di faktur ini */
const untungF = r => {
    const { o, q, nilai } = barisF(r);
    const t = hitungFb();
    const beli = q && t.sub ? nilai / q * (t.total / t.sub) : 0;
    if (!beli)
        return `<p class="redup kecil">Harga jual ${rp(o.h)} per ${E(o.s)}</p>`;
    const u = Math.round((o.h - beli) / o.h * 100);
    return `<p class="kecil ${u < 5 ? 'merah tebal' : 'redup'}">Jadi ${rp(beli)} per ${E(o.s)}, dijual ${rp(o.h)}, ${u < 0 ? `rugi ${-u}%` : `untung ${u}%`}</p>`;
};

const formFaktur = () => {
    const f = S.pil.fb;
    const h = hitungFb();
    const s = S.pemasok[D('fb.pem', 0)];
    const c = temuObat(D('fbq'), o => !o.titip && !f.isi.some(r => r.o === o.id));
    const cara = D('fb.cara', 'Hutang');
    const k = kurangF();
    return `<div class="lajur tr fakturB">
          <section>
            <div class="medan">${fld('Dari pemasok', 'fb.pem', { pil: pilPemasok() })}${fld('Nomor faktur', 'fb.faktur', { ph: 'Tertulis di faktur', live: 1 })}${fld('Tanggal faktur', 'fb.tgl', { tipe: 'date', isi: isoTgl(), x: `max="${isoTgl()}"` })}</div>
            <p class="redup kecil">${E([s.jenis, s.alamat, s.kota].filter(Boolean).join(', '))}.${f.po ? ` Untuk pesanan ${f.po}.` : ''} <button type="button" class="taut" data-a="panel" data-v="pemasok/baru">Pemasok baru</button></p>
            <div class="cariJ">${ik('cari')}${fld('', 'fbq', { live: 1, ph: 'Tambah barang: nama atau barcode', x: 'aria-label="Tambah barang ke faktur"' })}</div>
            ${c.length ? `<div class="usul temuJ">${c.map(o => `<button type="button" data-a="tambahF" data-v="${o.id}"><span><b class="tebal">${E(o.n)}</b><small>Stok ${N(o.stok)} ${E(o.s)}</small></span><span class="redup kecil">beli terakhir ${rp(o.ba)}</span></button>`).join('')}</div>` : D('fbq').trim().length > 1 ? `<p class="redup">Belum ada di data obat. <button type="button" class="taut" data-a="buka" data-v="master/obat">Tambahkan di Master data</button></p>` : ''}
            ${f.isi.length
        ? `<ul class="brgF">${f.isi.map((r, i) => {
            const { o, q, nilai } = barisF(r);
            const b = (l, k, x) => fld(l, `fi${i}${k}`, { b: `fb:${i}:${k}`, isi: r[k], ...x });
            return `<li>
              <div class="nk"><b>${E(o.n)}</b>${untungF(r)}</div>
              <b class="hg angka">${rp(nilai)}</b>
              <button type="button" class="x" data-a="hapusF" data-v="${i}" aria-label="Hapus ${E(o.n)}">${ik('silang')}</button>
              <div class="medan">${b('Jumlah', 'n', { live: 1, x: 'inputmode="numeric" maxlength="6"' })}${o.kem ? b('Satuan', 'kem', { pil: [[1, `${o.kem[0]} isi ${o.kem[1]}`], [0, o.s]] }) : `<div><span class="lab">Satuan</span><p class="diam">${E(o.s)}</p></div>`}${b(`Harga per ${E(r.kem ? o.kem[0] : o.s)}`, 'h', { isi: N(r.h || 0), rp: 1, live: 1 })}${b('Potongan (Rp)', 'd', { isi: r.d ? N(r.d) : '', ph: '0', rp: 1, live: 1 })}${b('Nomor batch', 'b', { live: 1 })}${b('Kedaluwarsa', 'e', { tipe: 'month', live: 1 })}</div>
              ${r.kem ? `<p class="redup kecil">Masuk stok ${N(q)} ${E(o.s)}</p>` : ''}
            </li>`;
        }).join('')}</ul>`
        : '<p class="redup">Cari barangnya, lalu isi jumlah, harga, batch, dan kedaluwarsa sesuai faktur.</p>'}
          </section>
          <aside>
            <div class="totJ"><p class="redup">Total faktur</p><p class="angka">${rp(h.total)}</p></div>
            ${dafis([['Barang', rp(h.sub)], h.disk && ['Potongan', rp(-h.disk)], h.ppn && ['PPN', rp(h.ppn)], h.kirim && ['Ongkos kirim', rp(h.kirim)]])}
            <div class="medan" style="grid-template-columns:1fr 1fr">${fld('Potongan (Rp)', 'fb.disk', { rp: 1, live: 1, ph: '0' })}${fld('Ongkos kirim', 'fb.kirim', { rp: 1, live: 1, ph: '0' })}</div>
            ${saring('fb.ppn', [['', 'Tanpa PPN'], ['11', 'PPN 11%']], '')}
            <div class="bayar tiga" role="group" aria-label="Cara bayar">${['Hutang', 'Transfer', 'Tunai'].map(x => `<button type="button" data-a="set" data-v="fb.cara=${x}" aria-pressed="${x === cara}">${x}</button>`).join('')}</div>
            ${cara === 'Hutang' ? fld('Jatuh tempo', 'fb.jt', { tipe: 'date', isi: jtBawaan() }) : `<p class="redup kecil">${cara === 'Tunai' ? 'Uangnya diambil dari laci shift yang sedang dibuka.' : 'Dibayar dari rekening apotek hari ini.'}</p>`}
            <label class="cek"><input type="checkbox" id="f-fb-cocok" data-d="fb.cocok"${D('fb.cocok') ? ' checked' : ''}>Barang sudah dihitung dan cocok</label>
            <div class="aksibawah">${k ? `<p class="redup kecil">${E(k)}</p>` : ''}${btn('Simpan faktur', 'simpanFaktur', '', 'penuhB', k ? 'disabled' : '')}</div>
          </aside>
        </div>`;
};

IKAT.fb = (v, i, f) => {
    const r = S.pil.fb.isi[i];
    const a = String(v).replace(/\D/g, '');
    if (f === 'kem') {
        /* harga ikut berganti: per box menjadi per tablet, atau sebaliknya */
        const isi = Ob(r.o).kem[1];
        r.h = Math.round(+v ? r.h * isi : r.h / isi);
        r.kem = +v;
    }
    else
        r[f] = f === 'n' ? a && +a : f === 'h' || f === 'd' ? +a : v;
};

A.tambahF = v => {
    S.pil.fb.isi.push(barangF(Ob(v)));
    S.d.fbq = '';
};

A.hapusF = v => {
    S.pil.fb.isi.splice(v, 1);
};

/* yang masih kurang sebelum faktur bisa disimpan */
const kurangF = () => {
    const l = S.pil.fb.isi;
    const no = D('fb.faktur').trim();
    const cari = f => l.find(f) && Ob(l.find(f).o).n;
    const kini = isoTgl().slice(0, 7);
    if (!no)
        return 'Isi nomor fakturnya.';
    if (S.beli.some(f => f.pem === +D('fb.pem', 0) && f.faktur.toLowerCase() === no.toLowerCase()))
        return `Faktur ${no} dari pemasok ini sudah pernah dicatat.`;
    if (!l.length)
        return 'Tambahkan barangnya.';
    const a = cari(r => !barisF(r).nilai);
    const b = cari(r => !r.b.trim() || !r.e);
    const c = cari(r => r.e < kini);
    if (a)
        return `Isi jumlah dan harga ${a}.`;
    if (b)
        return `Isi batch dan kedaluwarsa ${b}.`;
    if (c)
        return `${c} sudah kedaluwarsa, jangan diterima.`;
    if (D('fb.cara') === 'Tunai' && !S.shift.t)
        return 'Buka shift dulu, uangnya diambil dari laci.';
    return D('fb.cocok') ? '' : 'Centang bila barangnya sudah dicocokkan.';
};

A.simpanFaktur = () => {
    const k = kurangF();
    if (k)
        return kabar(k), false;
    const x = S.pil.fb;
    const h = hitungFb();
    const cara = D('fb.cara', 'Hutang');
    const tgl = D('fb.tgl', isoTgl());
    const pem = +D('fb.pem', 0);
    const f = {
        no: 'PB-' + String(++S.noBeli).padStart(4, '0'),
        po: x.po,
        pem,
        faktur: D('fb.faktur').trim(),
        tgl,
        jt: cara === 'Hutang' ? D('fb.jt', jtBawaan()) : tgl,
        cara,
        isi: x.isi.map(r => {
            const { q, nilai } = barisF(r);
            /* hp = harga pokok satu satuan, sudah termasuk potongan, PPN, dan ongkos kirim */
            return { o: r.o, q, h: r.h / (r.kem ? Ob(r.o).kem[1] : 1), d: +r.d || 0, b: r.b.trim(), e: r.e, hp: nilai / q * (h.total / h.sub) };
        }),
        disk: h.disk,
        ppn: h.ppn,
        kirim: h.kirim,
        total: h.total,
        oleh: aku().n,
        bayar: cara === 'Hutang' ? [] : [[isoTgl(), h.total, cara]],
        retur: []
    };
    f.isi.forEach(r => stokBeli(Ob(r.o), r.q, r.hp * r.q, 'Faktur ' + f.faktur, [r.b, r.e]));
    catat('beli', `Faktur ${f.faktur}, ${S.pemasok[pem].n}`, [['stok', f.total], [cara === 'Hutang' ? 'pemasok' : KAS[cara], -f.total]], { no: f.no, b: 'apotek' });
    S.beli.unshift(f);
    const po = S.po.find(p => p.no === x.po);
    if (po)
        Object.assign(po, { st: 1, faktur: f.no });
    A.batalFb();
    S.panel = { j: 'faktur', v: f.no };
    kabar(`${f.faktur} tersimpan, stoknya sudah bertambah.`);
};

const statusF = f => {
    const s = sisaF(f);
    const n = hariLagi(f.jt);
    return s <= 0
        ? lenc('Lunas', 'b')
        : `${n <= 3 ? `<b class="merah tebal">${kapanJt(f)}</b>` : tglId(f.jt, pendekT)}${s < f.total ? `<br><span class="redup kecil">sisa ${rp(s)}</span>` : ''}`;
};

const layarFaktur = () => {
    const c = D('fakc', 'semua');
    const q = D('fakq').toLowerCase().trim();
    const h = S.beli.filter(f => sisaF(f) > 0);
    const bln = S.beli.filter(f => f.tgl.slice(0, 7) === isoTgl().slice(0, 7));
    const l = S.beli.filter(f => (c === 'semua' || (c === 'hutang') === sisaF(f) > 0) && (f.faktur + S.pemasok[f.pem].n + f.isi.map(r => Ob(r.o).n).join()).toLowerCase().includes(q));
    if (c === 'hutang')
        l.sort((a, b) => a.jt < b.jt ? -1 : 1);
    return `<dl class="ringkas">
          <div><dt>Hutang ke pemasok</dt><dd>${rp(jum(h, sisaF))}<small>${h.length} faktur</small></dd></div>
          <div><dt>Jatuh tempo dalam 3 hari</dt><dd>${rp(jum(h.filter(dekatJt), sisaF))}</dd></div>
          <div><dt>Belanja bulan ini</dt><dd>${rp(jum(bln, f => f.total))}<small>${bln.length} faktur</small></dd></div>
        </dl>
        <div class="baris ujung"><div style="width:min(340px,100%)">${fld('', 'fakq', { live: 1, ph: 'Cari faktur, pemasok, atau barang', x: 'aria-label="Cari faktur"' })}</div>${saring('fakc', [['semua', 'Semua'], ['hutang', `Belum lunas (${h.length})`], ['lunas', 'Lunas']], 'semua')}</div>
        ${tbl(['Faktur', 'Dari pemasok', 'Isi', '>Total', 'Jatuh tempo'], l.map(f => R([
        `<b class="tebal">${E(f.faktur)}</b><br><span class="redup kecil">${f.tgl === isoTgl() ? 'Hari ini' : tglId(f.tgl, pendekT)}</span>`,
        `${E(S.pemasok[f.pem].n)}<br><span class="redup kecil">${E(S.pemasok[f.pem].kota)}</span>`,
        f.isi.length > 1 ? `${E(Ob(f.isi[0].o).n)}, dan ${f.isi.length - 1} lagi` : E(Ob(f.isi[0].o).n),
        rp(f.total),
        statusF(f)
    ], 'panel', 'faktur/' + f.no, S.panel?.v === f.no)), 'Tidak ada faktur yang cocok.')}`;
};

A.bukaFaktur = v => {
    S.pil.fb = null;
    S.hal = 'beli';
    S.tab.beli = 'faktur';
    alamat('#beli', 1);
    S.panel = { j: 'faktur', v };
};

const hpF = r => r.hp || r.h - r.d / r.q;
const sisaRf = (f, r) => Math.min(Ob(r.o).stok, r.q - jum(f.retur.filter(x => x.o === r.o && x.b === r.b), x => x.q));

PANEL.faktur = v => {
    const f = S.beli.find(x => x.no === v);
    const s = S.pemasok[f.pem];
    const sisa = sisaF(f);
    const l = f.isi.map((r, i) => [r, i]).filter(([r]) => sisaRf(f, r) > 0);
    return [
        'Faktur ' + E(f.faktur),
        `<div>${sisa > 0 ? lenc(hariLagi(f.jt) < 0 ? 'Lewat jatuh tempo' : 'Belum lunas', hariLagi(f.jt) <= 3 ? '' : 'n') : lenc('Lunas', 'b')}</div>
        ${dafis([
            ['Dari', `${E(s.n)}<br><span class="redup kecil">${E(s.alamat)}, ${E(s.kota)}</span>`],
            ['Tanggal faktur', tglId(f.tgl)],
            sisa > 0 && ['Jatuh tempo', `${tglId(f.jt)}, ${kapanJt(f)}`],
            ['Dicatat', `${f.no}, ${E(f.oleh)}`],
            f.po && ['Pesanan', f.po]
        ])}
        <section><h3>Barang</h3>${dafis(f.isi.map(r => [`${E(Ob(r.o).n)}<br><span class="kecil">${E(namaKem(Ob(r.o), r.q))}, batch ${E(r.b)}, kedaluwarsa ${blnThn(r.e)}</span>`, rp(r.q * r.h - r.d)]))}
        ${dafis([
            f.disk && ['Potongan', rp(-f.disk)],
            f.ppn && ['PPN', rp(f.ppn)],
            f.kirim && ['Ongkos kirim', rp(f.kirim)],
            ['<b class="tebal" style="color:var(--tinta)">Total</b>', `<b class="tebal">${rp(f.total)}</b>`],
            ...f.bayar.map(b => [`Dibayar ${tglId(b[0], pendekT)}, ${b[2].toLowerCase()}`, rp(-b[1])]),
            ...f.retur.map(r => [`Dikembalikan, ${E(Ob(r.o).n)} ${N(r.q)}`, rp(-r.nilai)]),
            (f.bayar.length || f.retur.length) && sisa > 0 && ['<b class="tebal" style="color:var(--tinta)">Sisa</b>', `<b class="tebal">${rp(sisa)}</b>`]
        ])}</section>
        ${sisa > 0 ? `<section><h3>Bayar faktur</h3><div class="medan" style="grid-template-columns:1fr 1fr">${fld('Jumlah (Rp)', 'bf.n', { rp: 1, isi: N(sisa) })}${fld('Cara', 'bf.c', { pil: ['Transfer', 'Tunai'] })}</div><div>${btn('Bayar', 'bayarFaktur', f.no)}</div></section>` : ''}
        ${l.length ? `<section><h3>Kembalikan ke pemasok</h3>${fld('Barang', 'rf.i', { pil: l.map(([r, i]) => [i, `${Ob(r.o).n}, batch ${r.b}`]) })}<div class="medan" style="grid-template-columns:1fr 1fr">${fld('Jumlah', 'rf.q', { ph: '0', x: 'inputmode="numeric" maxlength="6"' })}${fld('Alasan', 'rf.a', { pil: ['Rusak', 'Salah kirim', 'Hampir kedaluwarsa'] })}</div><div>${btn('Catat pengembalian', 'returF', f.no, 'b2')}</div></section>` : ''}`
    ];
};

A.bayarFaktur = v => {
    const f = S.beli.find(x => x.no === v);
    const n = angkaD('bf.n', N(sisaF(f)));
    const c = D('bf.c', 'Transfer');
    if (!n || n > sisaF(f))
        return kabar(`Isi jumlahnya, paling banyak ${rp(sisaF(f))}.`), false;
    if (c === 'Tunai' && !S.shift.t)
        return kabar('Buka shift dulu, uangnya diambil dari laci.'), false;
    f.bayar.push([isoTgl(), n, c]);
    catat('bayar', `Bayar faktur ${f.faktur}, ${S.pemasok[f.pem].n}`, [['pemasok', n], [KAS[c], -n]], { no: f.no, b: 'apotek' });
    lupa('bf.');
    kabar(sisaF(f) > 0 ? `${rp(n)} dibayar, sisanya ${rp(sisaF(f))}.` : `Faktur ${f.faktur} lunas.`);
};

A.returF = v => {
    const f = S.beli.find(x => x.no === v);
    const l = f.isi.map((r, i) => [r, i]).filter(([r]) => sisaRf(f, r) > 0);
    const r = f.isi[D('rf.i', l[0][1])];
    const q = angkaD('rf.q');
    const o = Ob(r.o);
    if (!q || q > sisaRf(f, r))
        return kabar(`Isi jumlahnya, paling banyak ${N(sisaRf(f, r))} ${o.s}.`), false;
    const nilai = Math.round(hpF(r) * q);
    const pokok = nilaiS(o, q);
    const uang = Math.max(0, nilai - Math.max(0, sisaF(f)));
    f.retur.push({ o: r.o, b: r.b, q, nilai, tgl: isoTgl(), ket: D('rf.a', 'Rusak') });
    /* sudah lunas: uangnya dikembalikan pemasok lewat rekening */
    if (uang)
        f.bayar.push([isoTgl(), -uang, 'Transfer']);
    catat('retur', `${o.n} dikembalikan ke ${S.pemasok[f.pem].n}`, [['pemasok', nilai - uang], ['bank', uang], ['stok', -pokok], ['selisih', pokok - nilai, 'apotek']], { no: f.no, b: 'apotek' });
    /* diambil dari batch yang dikembalikan, bukan dari yang paling dulu kedaluwarsa */
    const b = o.bts.find(x => x[0] === r.b && x[2] >= q);
    if (b)
        o.bts = [b, ...o.bts.filter(x => x !== b)];
    stok(o, -q, 'Dikembalikan ke pemasok');
    lupa('rf.');
    kabar(uang ? `${N(q)} ${o.s} dikembalikan, pemasok mengembalikan ${rp(uang)}.` : `${N(q)} ${o.s} dikembalikan, hutangnya berkurang ${rp(nilai)}.`);
};

document.addEventListener('keydown', e => {
    if (e.target.id === 'f-fbq' && e.key === 'Enter') {
        e.preventDefault();
        document.querySelector('.fakturB .usul button')?.click();
    }
});
