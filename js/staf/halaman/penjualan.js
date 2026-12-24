/* Penjualan dan shift kasir */

HAL.jual = {
    sub: () => S.shift.buka ? `Shift ${E(S.shift.oleh)}, dibuka ${S.shift.buka}` : 'Shift belum dibuka',
    tab: () => [['kasir', 'Penjualan'], ['shift', 'Shift'], ['riwayat', 'Riwayat hari ini']],
    isi(t) {
        if (t === 'riwayat')
            return tbl(['Keterangan', 'Jam', 'Cara', '>Jumlah'], S.jurnal.filter(j => !j[0] && j[6] === 'apotek').map(j => [`<b class="tebal">${E(j[2])}</b>`, j[1], j[5], rp(j[3])]), 'Belum ada penjualan hari ini.');
        if (t === 'shift') {
            const s = S.shift;
            const h = s.modal + s.tunai;
            const v = String(D('laci')).replace(/\D/g, '');
            const b = v === '' ? null : +v - h;
            return `<div class="dua">
                  <section class="tumpuk">${s.buka
                ? `<h2>Shift berjalan</h2>
                    <div style="max-width:460px">${dafis([
                    ['Dibuka', `${s.buka}, ${E(s.oleh)}`],
                    ['Modal awal', rp(s.modal)],
                    ['Uang tunai masuk', rp(s.tunai)],
                    ['<b class="tebal" style="color:var(--tinta)">Seharusnya di laci</b>', `<b class="tebal">${rp(h)}</b>`]
                ])}</div>
                    <div style="max-width:260px">${fld('Hitungan uang di laci', 'laci', { live: 1, ph: N(h), x: 'inputmode="numeric"' })}</div><p class="${b ? 'merah tebal' : 'redup'}">${b === null
                    ? 'Hitung uangnya, lalu isi angkanya.'
                    : b ? `Selisih ${b > 0 ? 'lebih' : 'kurang'} ${rp(Math.abs(b))}` : 'Cocok, tidak ada selisih.'}</p>
                    <div>${btn('Tutup shift', 'tutupShift', '', '', b === null ? 'disabled' : '')}</div>`
                : `<h2>Buka shift</h2>
                    <div style="max-width:260px">${fld('Modal awal di laci', 'modal', { isi: '300.000', x: 'inputmode="numeric"' })}</div>
                    <div>${btn('Buka shift', 'bukaShift')}</div>`}</section>
                  <section class="tumpuk">
                    <h2>Shift sebelumnya</h2>${tbl(['Kasir', '>Seharusnya', '>Selisih'], S.shiftL.map(x => [
                `<b class="tebal">${E(x[1])}</b><br><span class="redup kecil">${x[0] ? hr(x[0], { day: 'numeric', month: 'short' }) : 'Hari ini'}</span>`,
                rp(x[3]),
                x[4] ? `<b class="merah tebal">${rp(x[4])}</b>` : 'Cocok'
            ]))}</section></div>`;
        }
        const c = S.pil.ranjang || {};
        const l = Object.entries(c).filter(x => x[1]);
        const tot = jum(l, ([i, q]) => Ob(i).h * q);
        const q = D('jualq').toLowerCase();
        return `<div class="dua">
              <section class="tumpuk">${fld('', 'jualq', { live: 1, ph: 'Cari obat tanpa resep atau barang titipan', x: 'aria-label="Cari barang"' })}${tbl(['Barang', 'Golongan', '>Harga', '>Stok', ''], S.obat.filter(o => bebasJual(o) && o.n.toLowerCase().includes(q)).map(o => [
            `<b class="tebal">${E(o.n)}</b>`,
            gol(o.g),
            rp(o.h),
            N(o.stok),
            btn('Tambah', 'keranjang', o.id + '/1', 'b2 pas', (c[o.id] || 0) >= o.stok ? 'disabled' : '')
        ]), 'Barang itu tidak ada, atau termasuk obat keras yang harus lewat resep.')}<p class="redup kecil">Obat keras tidak muncul di sini karena harus lewat resep dokter.</p>${l.length
            ? `<div class="bilahK"><span><b class="tebal">${rp(tot)}</b><br><span class="redup kecil">${jum(l, x => x[1])} barang di keranjang</span></span>${btn('Lihat keranjang', 'lihatK')}</div>`
            : ''}</section>
              <section class="tumpuk" id="keranjangku">
                <h2>Keranjang</h2>${l.length
            ? `<ul class="tumpuk">${l.map(([i, q]) => `<li class="baris ujung"><span>${Ob(i).n}<br><span class="redup kecil angka">${q} × ${rp(Ob(i).h)}</span></span><span class="baris" style="gap:6px">${btn('−', 'keranjang', i + '/-1', 'b2 pas', 'aria-label="Kurangi"')}<b class="angka" style="min-width:22px;text-align:center">${q}</b>${btn('+', 'keranjang', i + '/1', 'b2 pas', `aria-label="Tambah"${q >= Ob(i).stok ? ' disabled' : ''}`)}</span></li>`)
                .join('')}</ul>
                <p class="baris ujung" style="border-top:1px solid var(--garis);padding-top:14px"><span>Total</span><b class="besar">${rp(tot)}</b></p>${saring('jual.cara', [['Tunai', 'Tunai'], ['QRIS', 'QRIS'], ['Debit', 'Debit']], 'Tunai')}${D('jual.cara', 'Tunai') === 'QRIS' ? qrisContoh(tot) : ''}<div>${S.shift.buka ? btn('Terima pembayaran', 'bayarBebas') : btn('Buka shift dulu', 'tab', 'shift', 'b2')}</div>`
            : '<p class="redup">Belum ada barang dipilih.</p>'}</section></div>`;
    }
};

A.lihatK = () => {
    $('keranjangku')?.scrollIntoView({ behavior: tenang() ? 'auto' : 'smooth', block: 'start' });
    return false;
};

A.keranjang = v => {
    const [i, n] = v.split('/').map(Number);
    const c = S.pil.ranjang ||= {};
    c[i] = Math.max(0, (c[i] || 0) + n);
};

A.bayarBebas = () => {
    const l = Object.entries(S.pil.ranjang || {}).filter(x => x[1]);
    const t = jum(l, ([i, q]) => Ob(i).h * q);
    l.forEach(([i, q]) => terjual(Ob(i), q, 'Penjualan'));
    catat(l.length > 1 ? `Penjualan ${l.length} barang` : 'Penjualan ' + Ob(l[0][0]).n, t, 0, D('jual.cara', 'Tunai'), 'apotek');
    S.pil.ranjang = {};
    kabar(`Penjualan ${rp(t)} tercatat di shift dan keuangan.`);
};

A.bukaShift = () => {
    const m = +String(D('modal', '300.000')).replace(/\D/g, '');
    S.shift = { buka: jam(), oleh: aku().n, modal: m, tunai: 0 };
    delete S.d.modal;
    S.tab.jual = 'kasir';
    kabar(`Shift dibuka dengan modal ${rp(m)}.`);
};

A.tutupShift = () => {
    const s = S.shift;
    const h = s.modal + s.tunai;
    const b = +String(D('laci')).replace(/\D/g, '') - h;
    S.shiftL.unshift([0, s.oleh, s.modal, h, b]);
    S.shift = { buka: '', modal: 0, tunai: 0 };
    delete S.d.laci;
    kabar(b ? `Shift ditutup dengan selisih ${rp(b)}.` : 'Shift ditutup, uangnya cocok.');
};
