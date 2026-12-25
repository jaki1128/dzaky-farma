/* Shift dan jadwal: jadwal jaga pegawai, jam shift, jadwal dokter, dan nomor antrean yang diblok */

const seninDari = t => tambahHari(t, -((hariKe(t) + 6) % 7));
const mingguJ = () => tambahHari(seninDari(isoTgl()), 7 * +D('jg.w', '0'));

/* pilih satu shift di atas, lalu ketuk harinya */
const layarJaga = () => {
    const m = mingguJ();
    const w = +D('jg.w', '0');
    const kuas = D('jg.k', S.shiftJ[0].k);
    const hari = [0, 1, 2, 3, 4, 5, 6].map(i => tambahHari(m, i));
    const kosongA = hari.filter(t => shiftJual().some(s => !S.peg.some((p, i) => /apotek|dua/.test(p.bag) && shiftP(i, t) === s.k)));
    return `<div class="baris ujung">
          <div class="baris mingguJ">${btn(ik('kanan'), 'set', `jg.w=${w - 1}`, 'b2 pas kiriB', 'aria-label="Minggu sebelumnya"')}<b class="besar">${tglId(m, pendekT)} sampai ${tglId(hari[6])}</b>${btn(ik('kanan'), 'set', `jg.w=${w + 1}`, 'b2 pas', 'aria-label="Minggu berikutnya"')}${w ? btn('Minggu ini', 'set', 'jg.w=0', 'b2 pas') : ''}</div>
          ${btn('Salin ke minggu berikutnya', 'salinJaga', '', 'b2')}</div>
        <div class="kuasJ"><p class="redup">Pilih shift, lalu ketuk harinya.</p>
          <div class="saring" role="group" aria-label="Shift yang dipasang">${[...S.shiftJ, { k: '', n: 'Libur' }].map(s => `<button type="button" data-a="set" data-v="jg.k=${s.k}" aria-pressed="${kuas === s.k}">${E(s.n)}${s.a ? `<small>${s.a} sampai ${s.b}</small>` : ''}</button>`).join('')}</div></div>
        <div class="gulir"><table class="bangsal jagaT"><thead><tr><th>Pegawai</th>${hari.map(t => `<th class="${t === isoTgl() ? 'kini' : ''}">${HARI[hariKe(t)].slice(0, 3)}<br><span class="kecil">${+t.slice(8)}</span></th>`).join('')}</tr></thead>
          <tbody>${S.peg.map((p, i) => `<tr><td><b class="tebal">${E(p.n)}</b><br><span class="kecil">${E(p.j)}</span></td>${hari.map(t => {
        const s = shiftK(shiftP(i, t));
        return `<td class="${t === isoTgl() ? 'kini' : ''}"><button type="button" id="jg-${i}-${t}" class="${s ? 'ada s' + S.shiftJ.indexOf(s) : ''}" data-a="pasangJaga" data-v="${i}/${t}" aria-label="${E(p.n)}, ${tglId(t, pendekT)}: ${s ? E(s.n) : 'libur'}">${s ? E(s.n) : 'Libur'}</button></td>`;
    }).join('')}</tr>`).join('')}</tbody></table></div>
        <p class="redup">${kosongA.length ? `Shift penjualan apotek belum terisi penuh pada ${kosongA.map(t => HARI[hariKe(t)]).join(', ')}. ` : ''}Absensi dan keterlambatan mengikuti jadwal ini.</p>`;
};

A.pasangJaga = v => {
    const [i, t] = v.split('/');
    (S.jaga[t] ||= {})[i] = D('jg.k', S.shiftJ[0].k);
};

A.salinJaga = () => {
    const m = mingguJ();
    for (let h = 0; h < 7; h++) {
        const t = tambahHari(m, h);
        S.jaga[tambahHari(t, 7)] = Object.fromEntries(S.peg.map((p, i) => [i, shiftP(i, t)]));
    }
    S.d['jg.w'] = String(+D('jg.w', '0') + 1);
    kabar('Jadwalnya disalin. Sekarang yang tampil minggu berikutnya.');
};

const layarShiftJ = () => tbl(['Shift', 'Mulai', 'Selesai', 'Penjualan apotek'], S.shiftJ.map((s, i) => R([
    `<b class="tebal">${E(s.n)}</b>`, s.a, s.b, s.apt ? 'Dipakai' : '<span class="redup">Tidak dipakai</span>'
], 'panel', 'shiftJ/' + i, S.panel?.v == i))) + '<p class="redup">Kasir membuka dan menutup laci hanya di shift yang dipakai penjualan apotek.</p>';

const jamF = (l, k, isi) => fld(l, k, { tipe: 'time', isi: isi.replace('.', ':') });
const jamD = (k, asal) => String(D(k, asal)).replace(':', '.');

PANEL.shiftJ = v => {
    const s = S.shiftJ[v] || { n: '', a: '08.00', b: '15.00', apt: 0 };
    return [
        S.shiftJ[v] ? `Shift ${E(s.n.toLowerCase())}` : 'Tambah shift',
        `${fld('Nama shift', 'sj.n', { isi: s.n, x: 'maxlength="12"', ph: 'Misalnya: Subuh' })}
        <div class="medan" style="grid-template-columns:1fr 1fr">${jamF('Mulai', 'sj.a', s.a)}${jamF('Selesai', 'sj.b', s.b)}</div>
        ${fld('Penjualan apotek', 'sj.apt', { isi: String(s.apt), pil: [['1', 'Dipakai'], ['0', 'Tidak dipakai']] })}
        <div class="baris">${btn('Simpan shift', 'simpanShiftJ', v)}${S.shiftJ[v] && S.shiftJ.length > 1 ? btn('Hapus', 'hapusShiftJ', v, 'bh') : ''}</div>`
    ];
};

A.simpanShiftJ = v => {
    const s = S.shiftJ[v];
    const x = { n: D('sj.n', s?.n || '').trim(), a: jamD('sj.a', s?.a || '08.00'), b: jamD('sj.b', s?.b || '15.00'), apt: +D('sj.apt', String(s?.apt ?? 1)) };
    if (x.n.length < 3)
        return kabar('Isi nama shiftnya.'), false;
    if (!x.a || !x.b || x.b <= x.a)
        return kabar('Jam selesai harus setelah jam mulai.'), false;
    if (S.shiftJ.some(y => y !== s && y.n.toLowerCase() === x.n.toLowerCase()))
        return kabar('Nama shift itu sudah ada.'), false;
    if (!x.apt && !S.shiftJ.some(y => y !== s && y.apt))
        return kabar('Penjualan apotek butuh minimal satu shift.'), false;
    s ? Object.assign(s, x) : S.shiftJ.push({ k: 's' + Date.now(), ...x });
    lupa('sj.');
    S.panel = null;
    S.log.unshift([jam(), aku().n, `Mengatur shift ${x.n}`]);
    kabar(`Shift ${x.n}, ${x.a} sampai ${x.b}, tersimpan.`);
};

A.hapusShiftJ = v => {
    const s = S.shiftJ[v];
    if (S.peg.some(p => p.pola.includes(s.k)) || Object.entries(S.jaga).some(([t, m]) => t >= isoTgl() && Object.values(m).includes(s.k)))
        return kabar(`Shift ${s.n} masih dipakai di jadwal jaga. Ganti dulu jadwalnya.`), false;
    if (s.apt && shiftJual().length < 2)
        return kabar('Penjualan apotek butuh minimal satu shift.'), false;
    S.shiftJ.splice(v, 1);
    lupa('sj.');
    S.panel = null;
    kabar(`Shift ${s.n} dihapus.`);
};

/* hari yang jamnya sama digabung: Senin sampai Sabtu, 08.00 sampai 15.00 */
const ringkasD = d => {
    const l = [];
    for (const h of [1, 2, 3, 4, 5, 6, 0]) {
        const j = d.jad[h]?.join(' sampai ');
        const z = l.at(-1);
        if (j && z && z.j === j && z.u + 1 === (h || 7))
            Object.assign(z, { b: h, u: h || 7 });
        else if (j)
            l.push({ a: h, b: h, u: h || 7, j });
    }
    return l.map(x => `${HARI[x.a]}${x.a === x.b ? '' : ` sampai ${HARI[x.b]}`}, ${x.j}`).join('<br>') || '<span class="redup">Belum ada jadwal</span>';
};

const layarJadD = () => tbl(['Dokter', 'Klinik', 'Jadwal praktik', 'Hari ini'], [...S.dok].sort((a, b) => U4.indexOf(a.u) - U4.indexOf(b.u)).map(d => R([
    nm(d.n), UNIT[d.u].s, ringkasD(d), d.jad[new Date().getDay()] ? lenc('Praktik', 'b') : '<span class="redup">Tidak praktik</span>'
], 'panel', 'dokter/' + d.id, S.panel?.v == d.id))) + '<p class="redup">Formulir pendaftaran pasien hanya menampilkan dokter yang praktik pada tanggal yang dipilih. Jam di contoh ini belum jam sebenarnya.</p>';

PANEL.dokter = v => {
    const d = S.dok.find(x => x.id === +v) || { n: '', u: 'umum', sip: '', jad: {} };
    return [
        d.id ? E(d.n) : 'Tambah dokter',
        `${fld('Nama dan gelar', 'dk.n', { isi: d.n, ph: 'Misalnya: dr. Nama Lengkap, Sp.A' })}
        <div class="medan" style="grid-template-columns:1fr 1fr">${fld('Klinik', 'dk.u', { isi: d.u, pil: U4.map(u => [u, UNIT[u].s]) })}${fld('Nomor SIP', 'dk.sip', { isi: d.sip })}</div>
        <section><h3>Hari dan jam praktik</h3><ul class="hariD">${[1, 2, 3, 4, 5, 6, 0].map(h => {
            const on = D('dk.h' + h, !!d.jad[h]);
            const [a, b] = d.jad[h] || ['08.00', '15.00'];
            return `<li><label class="cek"><input type="checkbox" id="f-dk-h${h}" data-d="dk.h${h}"${on ? ' checked' : ''}>${HARI[h]}</label>${on ? `${fld('', `dk.a${h}`, { tipe: 'time', isi: a.replace('.', ':'), x: `aria-label="${HARI[h]} mulai"` })}${fld('', `dk.b${h}`, { tipe: 'time', isi: b.replace('.', ':'), x: `aria-label="${HARI[h]} selesai"` })}` : '<span class="redup">Tidak praktik</span>'}</li>`;
        }).join('')}</ul></section>
        <div class="baris">${btn('Simpan jadwal', 'simpanJad', v)}${d.id && dokU(d.u).length > 1 ? btn('Hapus dokter', 'hapusJad', v, 'bh') : ''}</div>`
    ];
};

A.simpanJad = v => {
    const d = S.dok.find(x => x.id === +v);
    const n = D('dk.n', d?.n || '').trim();
    const u = D('dk.u', d?.u || 'umum');
    const jad = {};
    if (n.length < 5)
        return kabar('Isi nama dokternya.'), false;
    if (S.dok.some(x => x !== d && x.n.toLowerCase() === n.toLowerCase()))
        return kabar('Dokter dengan nama itu sudah ada.'), false;
    if (d && u !== d.u && dokU(d.u).length < 2)
        return kabar(`${UNIT[d.u].n} butuh minimal satu dokter.`), false;
    for (let h = 0; h < 7; h++) {
        if (!D('dk.h' + h, !!d?.jad[h]))
            continue;
        const [a, b] = d?.jad[h] || ['08.00', '15.00'];
        jad[h] = [jamD('dk.a' + h, a), jamD('dk.b' + h, b)];
        if (!jad[h][0] || jad[h][1] <= jad[h][0])
            return kabar(`Periksa jam hari ${HARI[h]}, selesainya harus setelah mulai.`), false;
    }
    const x = { n, u, sip: D('dk.sip', d?.sip || '').trim(), jad };
    // akun masuk dokter dan kunjungan yang belum selesai mengikuti namanya
    const ak = d && S.akun.find(a => a.n === d.n);
    if (ak)
        Object.assign(ak, { n, unit: u });
    else
        S.akun.push({ id: Math.max(...S.akun.map(a => a.id)) + 1, n, g: ['dokter'], unit: u, aktif: true });
    d && n !== d.n && S.kunj.filter(k => k.dok === d.n && !k.periksa).forEach(k => k.dok = n);
    d ? Object.assign(d, x) : S.dok.push({ id: Math.max(...S.dok.map(y => y.id)) + 1, ...x });
    lupa('dk.');
    S.panel = null;
    S.log.unshift([jam(), aku().n, `Mengatur jadwal ${n}`]);
    kabar(`Jadwal ${n} tersimpan dan langsung tampil di pendaftaran.`);
};

A.hapusJad = v => {
    const d = S.dok.find(x => x.id === +v);
    S.dok = S.dok.filter(x => x !== d);
    S.akun.filter(a => a.n === d.n).forEach(a => a.aktif = false);
    lupa('dk.');
    S.panel = null;
    S.log.unshift([jam(), aku().n, `Menghapus ${d.n} dari jadwal`]);
    kabar(`${d.n} dihapus dari jadwal. Rekam medis yang sudah ditulis tetap ada.`);
};

const layarBlok = () => `<p class="redup">Ketuk nomor yang diblok. Pasien yang mendaftar otomatis mendapat nomor berikutnya yang tidak diblok, sedangkan nomor yang diblok hanya bisa diberikan petugas loket.</p>
    <div class="blokL">${U4.map(u => `<section><div class="baris ujung"><h2>${UNIT[u].n}</h2><span class="redup">Pasien berikutnya <b class="tebal">${nomorA(u, nomorNanti(u))}</b></span></div>
      <div class="blokN" role="group" aria-label="Nomor yang diblok di ${UNIT[u].n}">${Array.from({ length: 20 }, (_, i) => i + 1).map(n => `<button type="button" id="bl-${u}-${n}" data-a="blok" data-v="${u}/${n}" aria-pressed="${S.blok[u].includes(n)}" aria-label="Nomor ${n}">${n}</button>`).join('')}</div></section>`).join('')}</div>`;

A.blok = v => {
    const [u, n] = v.split('/');
    const l = S.blok[u];
    S.blok[u] = l.includes(+n) ? l.filter(x => x !== +n) : [...l, +n].sort((a, b) => a - b);
};

HAL.jadwal = {
    tab: () => [['jaga', 'Jadwal jaga'], ['shift', 'Jam shift'], ['dokter', 'Jadwal dokter'], ['blok', 'Nomor antrean']],
    alat: t => t === 'shift' ? btn('Tambah shift', 'panel', 'shiftJ/baru') : t === 'dokter' ? btn('Tambah dokter', 'panel', 'dokter/0') : '',
    isi: t => ({ jaga: layarJaga, shift: layarShiftJ, dokter: layarJadD, blok: layarBlok })[t]()
};
