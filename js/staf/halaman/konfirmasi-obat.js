/* Konfirmasi obat ke pasien: tiap obat di resep bisa diambil semua, sebagian, atau tidak, dan obat bebas bisa ditambah.
   Tagihan dan stok mengikuti yang diambil. Resep asli dokter disimpan di k.resepAsli dan tidak pernah berubah */

const asliR = k => k.resepAsli || k.resep;
const ubahR = k => k.resepAsli ||= k.resep.map(r => [...r]);
const kunciR = k => !!k.tetap;

/* semua baris: obat dari dokter dulu, termasuk yang tidak diambil, lalu tambahannya */
const barisR = k => {
    const kini = o => k.resep.find(r => r[0] === o);
    const asli = asliR(k);
    return [
        ...asli.map(([o, q, a]) => ({ o, q: kini(o)?.[1] || 0, asli: q, a, tambah: 0 })),
        ...k.resep.filter(r => !asli.some(x => x[0] === r[0])).map(([o, q, a]) => ({ o, q, asli: 0, a, tambah: 1 }))
    ];
};

/* perbedaan dengan resep dokter dalam satu kalimat, kosong bila sama */
const bedaR = k => !k.resepAsli ? '' : [
    ['Tidak diambil', barisR(k).filter(b => !b.q).map(b => Ob(b.o).n)],
    ['Diambil sebagian', barisR(k).filter(b => b.q && b.asli && b.q < b.asli).map(b => `${Ob(b.o).n} ${N(b.q)} dari ${N(b.asli)}`)],
    ['Ditambah', barisR(k).filter(b => b.tambah).map(b => `${Ob(b.o).n} ${N(b.q)}`)]
].filter(x => x[1].length).map(x => `${x[0]}: ${x[1].join(', ')}`).join('. ');

const obatResep = (k, p) => {
    const kunci = kunciR(k);
    const q = D('kf.' + k.id).trim();
    const c = kunci ? [] : temuObat(q, o => !o.titip && !k.resep.some(r => r[0] === o.id));
    const cocok = c.filter(o => bebasJual(o) && o.stok > 0 && !larang(p, o));
    return `<ul class="ambilL">${barisR(k).map(b => {
        const o = Ob(b.o);
        const id = `${k.id}-${b.o}`;
        return `<li class="${b.q ? '' : 'tolak'}">
              <input type="checkbox" id="am-${id}" data-a="ambilO" data-v="${k.id}/${b.o}"${b.q ? ' checked' : ''}${kunci ? ' disabled' : ''} aria-label="${E(o.n)} diambil pasien">
              <div><label for="am-${id}"><b>${E(o.n)}</b></label>${b.tambah ? ' ' + lenc('Tambahan', 'b') : ''}<p>${E(b.a)}</p>
                <p class="kecil">${gol(o.g)}<span>${o.stok < b.q ? `<b class="merah tebal">Stok tinggal ${N(o.stok)}</b>` : `Stok ${N(o.stok)}`}, rak ${E(o.rak || 'belum diisi')}, kedaluwarsa ${blnThn(o.exp)}</span></p></div>
              <div class="q">${!b.q ? '<span class="redup">Tidak diambil</span>'
            : `<span class="jml">${kunci ? `<b class="tebal">${N(b.q)}</b>` : `<input id="jm-${id}" data-b="ambil:${k.id}:${b.o}" value="${b.q}" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Jumlah ${E(o.n)}">`}<span>${b.asli ? `dari ${N(b.asli)} ` : ''}${E(o.s)}</span></span><p class="angka" id="hr-${id}">${rp(o.h * b.q)}</p>`}</div>
            </li>`;
    }).join('')}</ul>
    ${kunci ? '<p class="redup">Resep ini sudah dibayar, jadi obatnya tidak bisa diubah lagi.</p>'
        : `<div class="tambahO">${fld('Pasien ingin menambah obat', 'kf.' + k.id, { live: 1, ph: 'Cari obat bebas atau vitamin' })}${cocok.length
            ? `<div class="usul">${cocok.map(o => `<button type="button" data-a="tambahAmbil" data-v="${k.id}/${o.id}"><span><b class="tebal">${E(o.n)}</b><br><span class="redup kecil">Stok ${N(o.stok)} ${E(o.s)}</span></span><span class="angka">${rp(o.h)}</span></button>`).join('')}</div>`
            : c.length ? `<p class="redup">${E(c[0].n)} tidak bisa ditambah di sini: ${larang(p, c[0]) ? 'pemicu alergi pasien ini' : !c[0].stok ? 'stoknya kosong' : 'obat ini harus diresepkan dokter'}.</p>`
            : q.length > 1 ? '<p class="redup">Tidak ada obat dengan nama itu.</p>' : ''}</div>`}`;
};

/* kembalikan urutannya seperti resep dokter */
const susunR = k => {
    const u = o => {
        const i = asliR(k).findIndex(r => r[0] === o);
        return i < 0 ? 99 : i;
    };
    k.resep.sort((a, b) => u(a[0]) - u(b[0]));
};

A.ambilO = v => {
    const [i, o] = v.split('/').map(Number);
    const k = Kj(i);
    const asli = ubahR(k).find(r => r[0] === o);
    if (k.resep.some(r => r[0] === o))
        k.resep = k.resep.filter(r => r[0] !== o);
    else {
        k.resep.push([...asli]);
        susunR(k);
    }
};

A.tambahAmbil = v => {
    const [i, o] = v.split('/').map(Number);
    const k = Kj(i);
    ubahR(k);
    k.resep.push([o, 1, 'Sesuai petunjuk di kemasan']);
    lupa('kf.');
    kabar(`${Ob(o).n} ditambahkan. Isi jumlahnya.`);
};

const totalR = k => `${k.resep.length} obat, ${rp(jum(k.resep, r => Ob(r[0]).h * r[1]))}`;

/* yang diresepkan dokter tidak bisa melebihi resepnya, kecuali obat bebas */
IKAT.ambil = (v, i, o) => {
    const k = Kj(i);
    const b = Ob(o);
    const asli = ubahR(k).find(r => r[0] === +o);
    const r = k.resep.find(r => r[0] === +o);
    const batas = asli && !bebasJual(b) ? asli[1] : Math.max(b.stok, asli?.[1] || 0);
    r[1] = Math.min(batas, Math.max(1, parseInt(v) || 1));
    $(`hr-${i}-${o}`).textContent = rp(b.h * r[1]);
    $('totalR').textContent = totalR(k);
};

document.addEventListener('change', e => {
    const [j, i, o] = (e.target.dataset?.b || '').split(':');
    if (j !== 'ambil')
        return;
    const n = Kj(i).resep.find(r => r[0] === +o)[1];
    if (parseInt(e.target.value) > n)
        kabar(bebasJual(Ob(o)) ? `Stok ${Ob(o).n} tinggal ${N(n)}.` : `Paling banyak ${N(n)}, sesuai resep dokter.`);
    e.target.value = n;
    /* jumlahnya dikurangi karena stok tidak cukup: tombol serahkan perlu dinyalakan */
    if ($('tombolSerah')?.disabled)
        gambar();
});
