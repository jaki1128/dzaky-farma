/* Cari menu, pasien, dan obat */

const temu = q => {
    q = q.toLowerCase().trim();
    const h = x => x.toLowerCase().includes(q);
    return [
        ...SEMUA.filter(m => boleh(m[0]) && h(m[1])).slice(0, q ? 6 : 9).map(m => [m[2], m[1], 'Menu', 'buka', m[0]]),
        ...(q && boleh('erm')
            ? pasienU().filter(p => h(p.nama) || p.rm.includes(q)).slice(0, 5).map(p => ['berkas', p.nama, 'RM ' + p.rm, 'keErm', p.id])
            : []),
        ...(q && boleh('stok') ? S.obat.filter(o => h(o.n)).slice(0, 5).map(o => ['obat', o.n, 'Stok ' + N(o.stok), 'keObat', o.id]) : [])
    ];
};

let pilihC = 0;

const gambarCari = () => {
    const l = temu($('kata').value);
    pilihC = Math.max(0, Math.min(pilihC, l.length - 1));
    $('temuan').innerHTML = l.map((x, i) => `<li><button type="button" tabindex="-1" class="${i === pilihC ? 'kini' : ''}" data-a="${x[3]}" data-v="${x[4]}">${ik(x[0])}${E(x[1])}<small>${E(x[2])}</small></button></li>`)
        .join('') || '<li class="redup" style="padding:14px">Tidak ada yang cocok.</li>';
};
