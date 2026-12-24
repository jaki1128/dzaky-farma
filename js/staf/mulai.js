/* Mulai: muat data lalu gambar halaman pertama */

const mulai = d => {
    if (d && d.noU && d.shift)
        S = d;
    else
        muatBrowser();
    ambilDaftar();
    const h = location.hash.slice(1);
    if (NM[h])
        S.hal = h;
    siap = true;
    gambar();
    simpanBrowser();
};

hot?.ready ? hot.ready(mulai) : mulai();
