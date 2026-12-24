/* Anjungan */

HAL.anjungan = {
    sub: () => 'Layar daftar mandiri di tablet dekat pintu masuk',
    isi() {
        const l = S.kios.l;
        return `<section class="kios">${l === 'awal'
            ? `<h2>Selamat datang di Dzaky Farma</h2>
                <div class="baris">${btn('Punya kode booking', 'kios', 'kode', 'gede emas')}${btn('Pernah berobat di sini', 'kios', 'nik', 'gede')}</div>
                <p>Baru pertama kali? Silakan ke loket pendaftaran.</p>`
            : l === 'klinik'
                ? `<h2>Mau ke klinik mana?</h2>
                    <div class="baris" style="max-width:520px">${U4.map(u => btn(UNIT[u].n, 'kiosU', u, 'gede')).join('')}</div>${btn('Kembali', 'kios', 'awal')}`
                : l === 'nomor'
                    ? `<h2>Nomor antrean Anda</h2>
                        <div class="nomor">${S.kios.no}</div>
                        <p>${E(S.kios.nama)}, silakan duduk di depan ${S.kios.u}. Nomor akan dipanggil.</p>${btn('Selesai', 'kios', 'awal')}`
                    : `<h2>${l === 'kode' ? 'Ketik empat angka kode booking' : 'Ketik nomor rekam medis'}</h2><output class="layar">${l === 'kode' ? 'KD-' : ''}${S.kios.k.padEnd(l === 'kode' ? 4 : 6, '·')}</output><div class="tuts">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'Hapus', 0, 'OK'].map(x => `<button type="button" id="tt${x}" data-a="tuts" data-v="${x}"${typeof x === 'string' ? ' style="font-size:17px"' : ''}>${x}</button>`)
                        .join('')}</div>
                        <p>${l === 'kode' ? 'Contoh: 4830' : 'Contoh: 000101'}</p>${btn('Kembali', 'kios', 'awal')}`}</section>`;
    }
};

A.kios = v => {
    S.kios = { l: v, k: '' };
};

A.tuts = v => {
    const s = S.kios;
    const m = s.l === 'kode' ? 4 : 6;
    if (v === 'Hapus')
        s.k = s.k.slice(0, -1);
    else if (v !== 'OK') {
        if (s.k.length < m)
            s.k += v;
    }
    else {
        if (s.l === 'kode') {
            const i = S.online.findIndex(o => o.kode === 'KD-' + s.k && o.kapan === 'Hari ini');
            if (i < 0)
                return kabar('Kode tidak ditemukan untuk hari ini.'), false;
            const o = S.online[i];
            if (!o.unit) {
                S.kios = { l: 'klinik', k: '', kode: o.kode };
                return;
            }
            S.online.splice(i, 1);
            kiosJadi(daftarkan(baru(o.nama, o.wa), { asal: 'Anjungan', kel: o.kel, kode: o.kode, unit: o.unit }));
        }
        else {
            const p = S.pasien.find(x => x.rm === s.k);
            if (!p)
                return kabar('Nomor rekam medis tidak ditemukan.'), false;
            const k = S.kunj.find(x => x.p === p.id && x.st !== 'selesai');
            if (k)
                kiosJadi(k);
            else
                S.kios = { l: 'klinik', k: '', p: p.id };
        }
    }
};

const kiosJadi = k => {
    S.kios = { l: 'nomor', k: '', no: k.no, nama: Pz(k.p).nama, u: Un(k.unit).n };
};

A.kiosU = u => {
    const s = S.kios;
    if (s.kode) {
        const o = S.online.splice(S.online.findIndex(o => o.kode === s.kode), 1)[0];
        kiosJadi(daftarkan(baru(o.nama, o.wa), { asal: 'Anjungan', kel: o.kel, kode: o.kode, unit: u }));
    }
    else
        kiosJadi(daftarkan(Pz(s.p), { asal: 'Anjungan', kel: 'Belum diisi', unit: u }));
};
