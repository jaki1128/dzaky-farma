/* Penyimpanan browser: jembatan antara halaman depan, layanan apotek, dan halaman staf.
   Hanya untuk contoh. Nanti diganti basis data supaya semua perangkat melihat data yang sama. */

const gudang = {
    baca(k) {
        try {
            return JSON.parse(localStorage.getItem('dzaky.' + k));
        }
        catch {
            return null;
        }
    },
    daftar(k) {
        const l = this.baca(k);
        return Array.isArray(l) ? l : [];
    },
    tulis(k, v) {
        try {
            localStorage.setItem('dzaky.' + k, JSON.stringify(v));
            return true;
        }
        catch {
            return false;
        }
    }
};

/* tanggal seperti 2026-12-25; isoTgl(1) = besok */
const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');

const isoTgl = (o = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + o);
    return iso(d);
};

const kodeAcak = (awalan, dipakai) => {
    let k;
    do
        k = awalan + (1000 + Math.floor(Math.random() * 9000));
    while (dipakai(k));
    return k;
};

const waSah = w => /^(08|628)\d{7,11}$/.test(w);
