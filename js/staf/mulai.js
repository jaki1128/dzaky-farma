/* Mulai: muat data lalu gambar halaman pertama */

const mulai = () => {
    muatBrowser();
    ambilSemua();
    const h = location.hash.slice(1);
    if (NM[h])
        S.hal = h;
    siap = true;
    gambar();
    simpanBrowser();
};

mulai();
