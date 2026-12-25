/* Kabar pertanyaan baru untuk apoteker. Tampil di semua halaman sampai dibuka atau ditutup */

let notifTutup = '';

const tanyaBaru = () => punya('apoteker') && boleh('konsul') ? S.obrol.filter(o => !o.isi.at(-1)[0]) : [];

const gambarNotif = () => {
    const l = tanyaBaru();
    const o = l[0];
    const kunci = l.map(x => x.id + x.isi.length).join();
    const ada = o && S.hal !== 'konsul' && kunci !== notifTutup;
    $('notif').hidden = !ada;
    $('notif').innerHTML = !ada ? '' : `${ik('obrol')}<p><b>${l.length > 1 ? `${l.length} pertanyaan belum dijawab` : `Pertanyaan dari ${E(namaO(o))}`}</b><span>${E(o.isi.at(-1)[1])}</span></p>${btn('Jawab', 'keObrol', o.id, 'pas')}<button type="button" class="x" data-a="tutupNotif" aria-label="Tutup pemberitahuan">${ik('silang')}</button>`;
    if (l.length)
        document.title = `(${l.length}) ${document.title}`;
};

A.tutupNotif = () => {
    notifTutup = tanyaBaru().map(x => x.id + x.isi.length).join();
};
