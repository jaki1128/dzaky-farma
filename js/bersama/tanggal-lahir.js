/* Tanggal lahir, dipakai formulir pasien dan halaman staf.
   Tampil seperti 17 Agustus 1990, disimpan seperti 1990-08-17. Kalendernya di kalender.js */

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

/* 17/8/1990, 17-08-1990, 17081990, 17 Agustus 1990, atau 1990-08-17; kosong bila bukan tanggal lahir */
const tanggalDari = v => {
    const s = String(v ?? '').trim().toLowerCase();
    const a = s.match(/^(\d{4})-(\d\d)-(\d\d)$/);
    if (a)
        return isoLahir(a[3], a[2], a[1]);
    const m = s.match(/^(\d{1,2})[\s/.-]+(\d{1,2}|[a-z]{3,})[\s/.-]+(\d{4})$/) || s.match(/^(\d\d)(\d\d)(\d{4})$/);
    if (!m)
        return '';
    const b = /\d/.test(m[2]) ? m[2] : BULAN.findIndex(n => n.toLowerCase().startsWith(m[2] === 'agt' ? 'agu' : m[2])) + 1;
    return isoLahir(m[1], String(b), m[3]);
};

const nikSah = n => /^\d{16}$/.test(n);
