/* Shift kasir: modal laci, uang masuk dan keluar, menghitung uang, dan serah terima */

const nilaiA = (r, a) => jum(r.l.filter(x => x[0] === a), x => x[1]);
const PECAHAN = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500];

/* rekap satu shift, dihitung dari buku besar */
const rekapS = no => {
    const l = S.jurnal.filter(r => r.s === no);
    const jual = l.filter(r => /^(jual|kunj)$/.test(r.k));
    const lain = l.filter(r => !/^(jual|kunj)$/.test(r.k)).map(r => nilaiA(r, 'kas'));
    return {
        n: jual.length,
        tunai: jum(jual, r => nilaiA(r, 'kas')),
        qris: jum(jual, r => nilaiA(r, 'qris')),
        bank: jum(jual, r => nilaiA(r, 'bank')),
        bpjs: jum(jual, r => nilaiA(r, 'bpjs') + nilaiA(r, 'asuransi')),
        masuk: jum(lain.filter(x => x > 0)),
        keluar: -jum(lain.filter(x => x < 0))
    };
};

const harusS = () => {
    const r = rekapS(S.shift.no);
    return S.shift.modal + r.tunai + r.masuk - r.keluar;
};

const hitungLaci = () => D('sh.lembar') ? jum(PECAHAN, p => p * angkaD('sh.p' + p)) : angkaD('sh.laci');
const terisiLaci = () => D('sh.lembar') ? PECAHAN.some(p => D('sh.p' + p) !== '') : D('sh.laci') !== '';
const penerima = () => S.akun.filter(a => a.aktif && !a.unit && a.n !== S.shift.oleh).map(a => a.n);

const layarShift = () => {
    const s = S.shift;
    const kiri = () => {
        if (!s.t)
            return `<h2>Buka shift</h2>
                <p class="redup">Hitung uang kembalian di laci, lalu isi jumlahnya.</p>
                <div style="max-width:320px">${fld('Shift', 'sh.k', { isi: shiftKini().k, pil: shiftJual().map(x => [x.k, `${x.n}, ${x.a} sampai ${x.b}`]) })}</div>
                <div style="max-width:320px">${fld('Modal awal di laci', 'sh.modal', { isi: '300.000', rp: 1 })}</div>
                <div>${btn('Buka shift', 'bukaShift')}</div>`;
        const r = rekapS(s.no);
        const h = harusS();
        const ada = terisiLaci();
        const b = hitungLaci() - h;
        return `<h2>${s.n ? `Shift ${E(s.n.toLowerCase())}, ` : ''}${s.no}, ${r.n} pembayaran</h2>
            <div style="max-width:480px">${dafis([
            ['Modal awal', rp(s.modal)],
            ['Pembayaran tunai', rp(r.tunai)],
            r.masuk && ['Uang masuk lain', rp(r.masuk)],
            r.keluar && ['Uang keluar', rp(-r.keluar)],
            ['<b class="tebal" style="color:var(--tinta)">Seharusnya di laci</b>', `<b class="tebal">${rp(h)}</b>`]
        ])}</div>
            <p class="redup">Tidak lewat laci: QRIS ${rp(r.qris)}, debit dan transfer ${rp(r.bank)}${r.bpjs ? `, BPJS dan asuransi ${rp(r.bpjs)}` : ''}.</p>
            <div class="baris">${btn('Catat uang keluar', 'panel', 'keluar/Tunai', 'b2')}${btn('Catat uang masuk', 'panel', 'masukL/1', 'b2')}</div>
            <section class="tumpuk tutupS">
              <h2>Tutup shift</h2>
              ${D('sh.lembar')
            ? `<div class="lembarU">${PECAHAN.map(p => `<label><span class="angka">${N(p)}</span><input id="f-sh-p${p}" data-d="sh.p${p}" data-live="1" value="${E(D('sh.p' + p))}" inputmode="numeric" maxlength="4" placeholder="0" autocomplete="off" aria-label="Jumlah uang ${N(p)}"><span class="angka redup">${angkaD('sh.p' + p) ? rp(p * angkaD('sh.p' + p)) : ''}</span></label>`).join('')}</div>
              <p class="baris ujung" style="max-width:480px"><span class="redup">Uang di laci</span><b class="besar angka">${rp(hitungLaci())}</b></p>`
            : `<div style="max-width:260px">${fld('Uang di laci', 'sh.laci', { live: 1, rp: 1, ph: N(h) })}</div>`}
              <div><button type="button" class="taut" data-a="set" data-v="sh.lembar=${D('sh.lembar') ? '' : 1}">${D('sh.lembar') ? 'Isi jumlahnya langsung' : 'Hitung per lembar'}</button></div>
              <p class="${ada && b ? 'merah tebal' : 'redup'}">${!ada ? 'Hitung uangnya, lalu isi angkanya.' : b ? `Selisih ${b > 0 ? 'lebih' : 'kurang'} ${rp(Math.abs(b))}` : 'Cocok, tidak ada selisih.'}</p>
              ${ada && b ? `<div style="max-width:480px">${fld('Penyebab selisih', 'sh.alasan', { ph: 'Misalnya: salah kembalian' })}</div>` : ''}
              <div style="max-width:260px">${fld('Uang diserahkan ke', 'sh.ke', { pil: penerima() })}</div>
              <div>${btn('Tutup shift', 'tutupShift', '', '', ada ? '' : 'disabled')}</div>
            </section>`;
    };
    return `<div class="dua lebarK">
          <section class="tumpuk">${kiri()}</section>
          <section class="tumpuk">
            <h2>Shift sebelumnya</h2>${tbl(['Shift', '>Disetor', '>Selisih'], S.shiftL.slice(0, 8).map(x => R([
        `<b class="tebal">${E(x.oleh)}</b><br><span class="redup kecil">${x.n ? E(x.n) + ', ' : ''}${x.tgl === isoTgl() ? 'Hari ini' : tglId(x.tgl, pendekT)}, ${x.buka} sampai ${x.tutup}</span>`,
        rp(x.setor),
        x.selisih ? `<b class="merah tebal">${rp(x.selisih)}</b>` : 'Cocok'
    ], 'lihatShift', x.no)))}</section></div>`;
};

A.bukaShift = () => {
    const m = angkaD('sh.modal', '300.000');
    const no = 'SH-' + (1 + Math.max(...S.shiftL.map(x => +x.no.slice(3))));
    const beda = m - saldo('kas');
    /* modal yang berbeda dari sisa di laci berarti ditambah dari bank, atau sebagian disetor */
    if (beda)
        catat('laci', beda > 0 ? 'Modal laci ditambah dari bank' : 'Modal laci dikurangi, disetor ke bank', [['kas', beda], ['bank', -beda]], { s: '' });
    S.shift = { no, n: shiftK(D('sh.k', shiftKini().k))?.n || shiftKini().n, t: Date.now(), oleh: aku().n, modal: m };
    lupa('sh.');
    S.tab.jual = 'kasir';
    kabar(`Shift dibuka dengan modal ${rp(m)}.`);
};

const rekapHtml = x => {
    const r = rekapS(x.no);
    return `${kop()}<p class="besar" style="margin-bottom:14px">Rekap shift ${x.no}</p>${dafis([
        ['Kasir', E(x.oleh)],
        x.n && ['Shift', E(x.n)],
        ['Waktu', `${tglId(x.tgl)}, ${x.buka} sampai ${x.tutup}`],
        ['Modal awal', rp(x.modal)],
        ['Seharusnya di laci', rp(x.harus)],
        ['Hasil hitungan', rp(x.harus + x.selisih)],
        ['Selisih', x.selisih ? `${rp(x.selisih)}, ${E(x.alasan)}` : 'Tidak ada'],
        ['Disetor', `${rp(x.setor)} ke ${E(x.ke)}`],
        r.qris && ['QRIS', rp(r.qris)],
        r.bank && ['Debit dan transfer', rp(r.bank)],
        r.bpjs && ['BPJS dan asuransi', rp(r.bpjs)]
    ])}<div class="ttd2"><p>Yang menyerahkan<br><br><br>${E(x.oleh)}</p><p>Yang menerima<br><br><br>${E(x.ke)}</p></div>`;
};

A.lihatShift = v => {
    dialog(rekapHtml(S.shiftL.find(x => x.no === v)), 1);
    return false;
};

A.tutupShift = () => {
    const s = S.shift;
    const h = harusS();
    const u = hitungLaci();
    const b = u - h;
    const alasan = D('sh.alasan').trim();
    const ke = D('sh.ke', penerima()[0]);
    if (b && alasan.length < 3)
        return kabar('Tulis penyebab selisihnya.'), $('f-sh-alasan')?.focus(), false;
    if (b)
        catat('selisih', 'Selisih uang laci ' + s.no, [['selisih', -b, 'apotek'], ['kas', b]], { s: '' });
    const setor = u - s.modal;
    if (setor)
        catat('setorB', setor > 0 ? `Uang shift ${s.no} disetor, diterima ${ke}` : `Modal laci dilengkapi lagi setelah ${s.no}`, [['bank', setor], ['kas', -setor]], { s: '' });
    const x = { no: s.no, n: s.n, tgl: isoTgl(), buka: pukul(s.t), tutup: jam(), oleh: s.oleh, modal: s.modal, harus: h, selisih: b, alasan: b ? alasan : '', ke, setor };
    S.shiftL.unshift(x);
    S.shift = { no: '', modal: 0 };
    lupa('sh.');
    gambar();
    A.lihatShift(x.no);
    kabar(b ? `Shift ditutup dengan selisih ${rp(b)}.` : 'Shift ditutup, uangnya cocok.');
    return false;
};

PANEL.masukL = () => [
    'Catat uang masuk',
    `${fld('Dari mana', 'ml.k', { pil: [['lain', 'Pendapatan lain'], ['bank', 'Tambahan modal dari bank']] })}${fld('Keterangan', 'ml.t', { ph: 'Misalnya: jual kardus bekas' })}${fld('Jumlah (Rp)', 'ml.n', { rp: 1, ph: '50.000' })}<div>${btn('Simpan', 'masukL')}</div>`
];

A.masukL = () => {
    const n = angkaD('ml.n');
    const t = D('ml.t').trim();
    const bank = D('ml.k', 'lain') === 'bank';
    if (!n || !bank && !t)
        return kabar('Isi keterangan dan jumlahnya.'), false;
    if (!S.shift.t)
        return kabar('Buka shift dulu, uangnya masuk ke laci.'), false;
    catat('masuk', t || 'Tambahan modal laci', [['kas', n], [bank ? 'bank' : 'lain', -n]], { b: 'apotek' });
    lupa('ml.');
    S.panel = null;
    kabar(`${rp(n)} masuk ke laci.`);
};
