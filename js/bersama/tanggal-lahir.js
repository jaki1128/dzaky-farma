/* Tanggal lahir, dipakai formulir pasien dan halaman staf.
   Diisi lewat tiga kotak (tanggal, bulan, tahun), disimpan seperti 1990-08-17 */

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/* kosong bila tanggalnya tidak ada, belum terjadi, atau belum lengkap */
const isoLahir = (d, b, t) => {
    if (!/^\d{1,2}$/.test(d) || !/^\d{1,2}$/.test(b) || !/^(19|20)\d\d$/.test(t))
        return '';
    const h = new Date(+t, b - 1, +d);
    return h.getMonth() === b - 1 && h.getDate() === +d && h <= new Date() ? iso(h) : '';
};

/* 1990-08-17 menjadi ['17', '8', '1990'] */
const uraiLahir = s => /^\d{4}-\d\d-\d\d$/.test(s) ? s.split('-').reverse().map(x => String(+x)) : ['', '', ''];

const bacaLahir = s => {
    const [d, b, t] = uraiLahir(s);
    return d ? `${d} ${BULAN[b - 1]} ${t}` : '';
};

const nikSah = n => /^\d{16}$/.test(n);
