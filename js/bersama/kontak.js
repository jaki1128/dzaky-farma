/* Alamat dan nomor apotek, serta tautan WhatsApp. Ganti cukup di sini,
   kecuali alamat di index.html (bagian Lokasi) yang ditulis langsung di halamannya */

const APOTEK = {
    alamat: 'Jl. Sao Sao No. 209 A, Kota Kendari',
    wa: '6281340486161'
};

/* 0812 3456 7890 menjadi 6281234567890; kosong bila bukan nomor sungguhan */
const nomorWa = w => {
    const a = String(w || '').replace(/[\s.()+-]/g, '');
    return waSah(a) ? a.replace(/^0/, '62') : '';
};

const tautanWa = (w, teks) => `https://wa.me/${nomorWa(w)}?text=${encodeURIComponent(teks)}`;
