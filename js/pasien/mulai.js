/* Mulai, dan ikut berubah saat apotek memperbarui pesanan atau membalas */

gambarBeli();
gambarTanya();
gambarNilai();
bukaTab(location.hash.slice(1));

addEventListener('hashchange', () => bukaTab(location.hash.slice(1)));

const segarkan = () => {
    /* data contoh dikembalikan dari halaman staf: pesanan dan pertanyaan lama ikut hilang */
    if (obrolku() && !isiObrol().length) {
        gudang.tulis('obrolku', '');
        $('percakapan').innerHTML = '';
    }
    gambarBeli();
    gambarTanya();
};

addEventListener('storage', e => /^dzaky\.(apotek|pesanan|tanya)$/.test(e.key) && segarkan());
addEventListener('pageshow', e => e.persisted && segarkan());
