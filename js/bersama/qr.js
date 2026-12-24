/* Pembuat kode QR, tanpa layanan luar. Isi teks, hasilnya kisi true (hitam) dan false (putih).
   Tingkat koreksi M, versi 1 sampai 9, cukup untuk alamat web sampai 180 huruf. */

const kisiQr = teks => {
    const KOREKSI = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22];
    const BLOK = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5];
    const TOTAL = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292];
    const SEJAJAR = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46]];

    const isi = [...new TextEncoder().encode(teks)];
    const muat = v => TOTAL[v] - KOREKSI[v] * BLOK[v];
    const v = [1, 2, 3, 4, 5, 6, 7, 8, 9].find(v => muat(v) >= isi.length + 2);
    if (!v)
        throw new Error('Teks terlalu panjang untuk kode QR');

    /* 1. teks menjadi bit, lalu bilangan 8 bit */
    const bit = [];
    const tambah = (n, p) => {
        for (let i = p - 1; i >= 0; i--)
            bit.push(n >>> i & 1);
    };
    tambah(4, 4);
    tambah(isi.length, 8);
    isi.forEach(x => tambah(x, 8));
    tambah(0, Math.min(4, muat(v) * 8 - bit.length));
    while (bit.length % 8)
        bit.push(0);
    const data = [];
    for (let i = 0; i < bit.length; i += 8)
        data.push(parseInt(bit.slice(i, i + 8).join(''), 2));
    for (let i = 0; data.length < muat(v); i++)
        data.push(i % 2 ? 17 : 236);

    /* 2. koreksi kesalahan Reed Solomon */
    const kali = (a, b) => {
        let z = 0;
        for (let i = 7; i >= 0; i--)
            z = z << 1 ^ (z >>> 7) * 285 ^ (b >>> i & 1) * a;
        return z;
    };
    const p = KOREKSI[v];
    const pembagi = Array(p).fill(0);
    pembagi[p - 1] = 1;
    let akar = 1;
    for (let i = 0; i < p; i++) {
        for (let j = 0; j < p; j++)
            pembagi[j] = kali(pembagi[j], akar) ^ (pembagi[j + 1] || 0);
        akar = kali(akar, 2);
    }
    const koreksi = d => {
        const s = Array(p).fill(0);
        for (const b of d) {
            const f = b ^ s.shift();
            s.push(0);
            pembagi.forEach((c, i) => s[i] ^= kali(c, f));
        }
        return s;
    };

    /* 3. blok diselang-seling */
    const pendek = Math.floor(muat(v) / BLOK[v]);
    const nPendek = BLOK[v] - muat(v) % BLOK[v];
    const blok = [];
    for (let i = 0, k = 0; i < BLOK[v]; i++) {
        const n = pendek + (i >= nPendek ? 1 : 0);
        blok.push(data.slice(k, k += n));
    }
    const ek = blok.map(koreksi);
    const urut = [];
    for (let i = 0; i <= pendek; i++)
        blok.forEach(b => i < b.length && urut.push(b[i]));
    for (let i = 0; i < p; i++)
        ek.forEach(e => urut.push(e[i]));

    /* 4. pola tetap */
    const n = 17 + v * 4;
    const m = Array.from({ length: n }, () => Array(n).fill(false));
    const tetap = Array.from({ length: n }, () => Array(n).fill(false));
    const taruh = (x, y, h) => {
        m[y][x] = !!h;
        tetap[y][x] = true;
    };
    for (let i = 0; i < n; i++) {
        taruh(6, i, i % 2 === 0);
        taruh(i, 6, i % 2 === 0);
    }
    for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]])
        for (let dy = -4; dy <= 4; dy++)
            for (let dx = -4; dx <= 4; dx++) {
                const x = cx + dx;
                const y = cy + dy;
                const j = Math.max(Math.abs(dx), Math.abs(dy));
                if (x >= 0 && x < n && y >= 0 && y < n)
                    taruh(x, y, j !== 2 && j !== 4);
            }
    const S = SEJAJAR[v];
    S.forEach((cy, a) => S.forEach((cx, b) => {
        if (!a && !b || !a && b === S.length - 1 || a === S.length - 1 && !b)
            return;
        for (let dy = -2; dy <= 2; dy++)
            for (let dx = -2; dx <= 2; dx++)
                taruh(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));
    if (v >= 7) {
        let r = v;
        for (let i = 0; i < 12; i++)
            r = r << 1 ^ (r >>> 11) * 7973;
        const b = v << 12 | r;
        for (let i = 0; i < 18; i++) {
            const a = n - 11 + i % 3;
            const c = Math.floor(i / 3);
            taruh(a, c, b >>> i & 1);
            taruh(c, a, b >>> i & 1);
        }
    }
    const format = topeng => {
        let r = topeng;
        for (let i = 0; i < 10; i++)
            r = r << 1 ^ (r >>> 9) * 1335;
        const b = (topeng << 10 | r) ^ 21522;
        const g = i => b >>> i & 1;
        for (let i = 0; i <= 5; i++)
            taruh(8, i, g(i));
        taruh(8, 7, g(6));
        taruh(8, 8, g(7));
        taruh(7, 8, g(8));
        for (let i = 9; i < 15; i++)
            taruh(14 - i, 8, g(i));
        for (let i = 0; i < 8; i++)
            taruh(n - 1 - i, 8, g(i));
        for (let i = 8; i < 15; i++)
            taruh(8, n - 15 + i, g(i));
        taruh(8, n - 8, 1);
    };
    format(0);

    /* 5. data mengisi sisa kisi, berkelok dari kanan bawah */
    let k = 0;
    for (let kn = n - 1; kn >= 1; kn -= 2) {
        if (kn === 6)
            kn = 5;
        for (let t = 0; t < n; t++)
            for (let j = 0; j < 2; j++) {
                const x = kn - j;
                const y = kn + 1 & 2 ? t : n - 1 - t;
                if (!tetap[y][x] && k < urut.length * 8) {
                    m[y][x] = !!(urut[k >>> 3] >>> 7 - (k & 7) & 1);
                    k++;
                }
            }
    }

    /* 6. pilih topeng yang paling mudah dibaca kamera */
    const TOPENG = [
        (x, y) => (x + y) % 2,
        (x, y) => y % 2,
        x => x % 3,
        (x, y) => (x + y) % 3,
        (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
        (x, y) => x * y % 2 + x * y % 3,
        (x, y) => (x * y % 2 + x * y % 3) % 2,
        (x, y) => ((x + y) % 2 + x * y % 3) % 2
    ];
    const pakai = t => m.forEach((b, y) => b.forEach((_, x) => {
        if (!tetap[y][x] && !TOPENG[t](x, y))
            m[y][x] = !m[y][x];
    }));
    const nilai = () => {
        let s = 0;
        for (const garis of [m, m[0].map((_, x) => m.map(b => b[x]))])
            for (const b of garis) {
                const t = b.map(Number).join('');
                for (const r of t.match(/0+|1+/g))
                    if (r.length >= 5)
                        s += r.length - 2;
                for (const pola of ['10111010000', '00001011101'])
                    for (let i = t.indexOf(pola); i >= 0; i = t.indexOf(pola, i + 1))
                        s += 40;
            }
        for (let y = 1; y < n; y++)
            for (let x = 1; x < n; x++)
                if (m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1])
                    s += 3;
        const hitam = m.flat().filter(Boolean).length;
        return s + Math.floor(Math.abs(hitam * 20 - n * n * 10) / (n * n)) * 10;
    };
    let baik = 0;
    let kecil = 1 / 0;
    for (let t = 0; t < 8; t++) {
        format(t);
        pakai(t);
        const s = nilai();
        if (s < kecil) {
            kecil = s;
            baik = t;
        }
        pakai(t);
    }
    format(baik);
    pakai(baik);
    return m;
};

/* gambar SVG dengan tepi putih 4 kotak supaya mudah dipindai */
const svgQr = (teks, nama = 'Kode QR') => {
    const m = kisiQr(teks);
    const n = m.length + 8;
    const d = m.map((b, y) => b.map((h, x) => h ? `M${x + 4} ${y + 4}h1v1h-1z` : '').join('')).join('');
    return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="${nama}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#000" d="${d}"/></svg>`;
};
