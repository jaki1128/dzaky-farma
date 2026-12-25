/* Pesan WhatsApp sehari dan tiga hari setelah pasien membeli obat atau berobat.
   Pesannya disiapkan otomatis setiap hari. Yang menekan kirim masih staf, sampai WhatsApp Business tersambung */

const JENIS_T = { obat: 'Beli obat', berobat: 'Berobat' };

/* hanya pasien yang bersedia dikirimi pesan, dan cukup sekali sehari */
const catatTemu = (j, p) => {
    const ada = S.temu.find(t => t.p === p.id && t.tgl === isoTgl());
    if (ada)
        ada.j = j === 'berobat' ? j : ada.j;
    else
        S.temu.unshift({ id: Date.now() + S.temu.length, p: p.id, j, tgl: isoTgl(), kirim: {} });
};

const jatuhT = () => [1, 3].filter(h => S.oto['h' + h]).flatMap(h => S.temu.filter(t => t.tgl === isoTgl(-h) && Pz(t.p)?.setuju && !t.kirim[h]).map(t => ({ t, h })));
const isiOto = (h, j, p) => S.oto.t[h + j].replaceAll('{nama}', p?.nama || 'Nama pasien');

const layarOto = () => {
    const l = jatuhT();
    const h = D('ot.h', '1');
    const j = D('ot.j', 'obat');
    const k = 'ot.t' + h + j;
    const teks = D(k, S.oto.t[h + j]);
    const terkirim = jum(S.temu, t => Object.values(t.kirim).filter(x => x === isoTgl()).length);
    return `<div class="dua">
          <section class="tumpuk" style="gap:16px">
            <h2>Pesan yang dikirim</h2>
            <div class="tumpuk" style="gap:0">${[1, 3].map(x => `<label class="cek"><input type="checkbox" id="ot-${x}" data-a="nyalaOto" data-v="${x}"${S.oto['h' + x] ? ' checked' : ''}>H+${x}, ${x === 1 ? 'sehari' : 'tiga hari'} setelah beli obat atau berobat</label>`).join('')}</div>
            <div class="baris">${saring('ot.h', [['1', 'Pesan H+1'], ['3', 'Pesan H+3']], '1')}${saring('ot.j', [['obat', 'Beli obat'], ['berobat', 'Berobat']], 'obat')}</div>
            ${fld('Isi pesan', k, { luas: 1, live: 1, isi: S.oto.t[h + j], x: 'rows="4"' })}
            <p class="redup kecil">{nama} diganti nama pasien. Jangan menulis nama penyakit atau hasil lab.</p>
            <div class="obrol"><p style="max-width:100%">${E(teks.replaceAll('{nama}', Pz(l[0]?.t.p)?.nama || 'Nama pasien'))}</p></div>
            <div>${btn('Simpan pesan', 'simpanOto', h + j, '', teks.trim() && teks !== S.oto.t[h + j] ? '' : 'disabled')}</div>
          </section>
          <section class="tumpuk">
            <h2>Dikirim hari ini (${l.length})</h2>
            ${l.length ? `<ul class="tahanL">${l.map(({ t, h }) => `<li><p><b class="tebal">${E(Pz(t.p).nama)}</b><small>${JENIS_T[t.j]} ${tglId(t.tgl, pendekT)}, pesan H+${h}</small></p>${btn('Kirim', 'kirimOto', `${t.id}/${h}`, 'pas', `aria-label="Kirim ke ${E(Pz(t.p).nama)}"`)}</li>`).join('')}</ul>`
        : `<p class="redup">${S.oto.h1 || S.oto.h3 ? 'Tidak ada pesan yang perlu dikirim hari ini.' : 'Pesan otomatis sedang dimatikan.'}</p>`}
            ${terkirim ? `<p class="redup">${terkirim} pesan sudah dikirim hari ini.</p>` : ''}
            <p class="redup kecil">Daftarnya terisi sendiri dari Penjualan dan Kasir, hanya untuk pasien yang bersedia menerima pesan. Supaya terkirim tanpa menekan tombol, nomor apotek perlu didaftarkan ke WhatsApp Business.</p>
          </section></div>`;
};

A.nyalaOto = h => {
    S.oto['h' + h] = !S.oto['h' + h];
    kabar(`Pesan H+${h} ${S.oto['h' + h] ? 'dinyalakan' : 'dimatikan'}.`);
};

A.simpanOto = k => {
    S.oto.t[k] = D('ot.t' + k, S.oto.t[k]).trim();
    delete S.d['ot.t' + k];
    kabar('Isi pesan tersimpan.');
};

A.kirimOto = v => {
    const [i, h] = v.split('/');
    const t = S.temu.find(x => x.id === +i);
    const p = Pz(t.p);
    if (!nomorWa(p.wa))
        return kabar('Nomor pasien ini hanya contoh, jadi tidak dikirim.'), false;
    window.open(tautanWa(p.wa, isiOto(h, t.j, p)), '_blank', 'noopener');
    t.kirim[h] = isoTgl();
    kabar('WhatsApp dibuka. Periksa pesannya, lalu tekan kirim.');
};
