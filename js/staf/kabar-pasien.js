/* Kabar untuk pasien lewat WhatsApp. Pesannya disiapkan di sini, staf yang menekan kirim di WhatsApp */

const kabarKunj = k => {
    const n = S.kunj.filter(x => x.unit === k.unit && x.st === 'tunggu' && x.no < k.no).length;
    return `Halo ${Pz(k.p).nama}, ini ${Un(k.unit).n} Dzaky Farma. ` + {
        tunggu: `Nomor antrean Anda ${k.no}. ${n ? `Masih ada ${n} orang sebelum Anda.` : 'Setelah ini giliran Anda, silakan datang ke klinik.'}`,
        periksa: `Nomor ${k.no} sudah dipanggil. Silakan masuk ke ruang periksa.`,
        lab: 'Silakan ke ruang laboratorium. Setelah itu dokter akan memanggil Anda lagi.',
        obat: 'Obat Anda sedang disiapkan apoteker.',
        kasir: 'Silakan ke kasir untuk membayar.',
        selesai: 'Kunjungan Anda sudah selesai. Semoga lekas sehat.'
    }[k.st];
};

const kabarPesan = p => `Halo ${p.nama}, ini Apotek Dzaky Farma. Pesanan ${p.id} ` + [
    `sudah kami terima. Totalnya ${rp(totP(p))}.`,
    'sedang kami siapkan.',
    p.kirim === 'Diantar' ? 'sedang diantar ke alamat Anda.' : `sudah siap diambil di ${APOTEK.alamat}.`,
    'sudah selesai. Terima kasih.'
][p.st];

const KABAR = {
    kunj: v => [Pz(Kj(v).p).wa, kabarKunj(Kj(v))],
    pesan: v => {
        const p = S.pesan.find(x => x.id === v);
        return [p.wa, kabarPesan(p)];
    }
};

/* bagian di panel rincian: isi pesan dan tombolnya */
const kotakWa = (j, v) => {
    const [w, t] = KABAR[j](v);
    const ada = nomorWa(w);
    return `<section class="kabarWa">
          <h3>Kabar untuk pasien</h3>
          <div class="obrol"><p>${E(t)}</p></div>
          <div>${btn('Kirim lewat WhatsApp', 'kirimKabar', `${j}/${v}`, 'b2', ada ? '' : 'disabled')}</div>${ada ? '' : '<p class="redup kecil">Nomor WhatsApp pasien ini belum ada atau hanya contoh.</p>'}
        </section>`;
};

A.kirimKabar = v => {
    const [j, i] = v.split('/');
    window.open(tautanWa(...KABAR[j](i)), '_blank', 'noopener');
    kabar('WhatsApp dibuka. Periksa pesannya, lalu tekan kirim.');
    return false;
};

/* contoh tampilan QRIS. Isinya hanya tulisan, jadi tidak bisa dipakai membayar */
const qrisContoh = t => `<div class="qris">
      <p><b>QRIS Dzaky Farma</b><br><span class="angka">${rp(t)}</span></p>
      ${svgQr('Contoh, jangan dibayar. QRIS Dzaky Farma belum aktif.', 'Contoh kode QRIS, tidak bisa dibayar')}
      <p class="cth">Contoh, jangan dibayar</p>
    </div><p class="redup kecil">Cocokkan dulu uang yang masuk, baru terima pembayarannya.</p>`;
