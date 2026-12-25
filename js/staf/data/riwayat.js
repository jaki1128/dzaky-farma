/* Enam bulan transaksi contoh, dihitung mundur dari stok hari ini. Penjualan, faktur, stok, gaji, dan buku besar
   berasal dari hitungan yang sama, jadi angkanya saling cocok. Rincian hariannya disimpan sejak tanggal 1 bulan lalu,
   yang lebih lama diringkas per bulan. Nanti semuanya diganti transaksi sungguhan */

/* angka acak yang selalu sama untuk masukan yang sama, dari 0 sampai 1 */
const acak = (...n) => {
    let x = 2166136261;
    for (const a of n)
        x = Math.imul(x ^ a, 16777619) ^ x >>> 13;
    return (x >>> 0) % 10007 / 10007;
};

/* seberapa ramai, dari Minggu sampai Sabtu. Klinik tutup di hari Minggu */
const RAMAI_APOTEK = [.7, 1.15, 1, .95, 1, .95, 1.1];
const RAMAI_KLINIK = [0, 1.2, 1, .95, 1, .85, 1.05];

/* pasien sehari, peluang tindakan, tindakan yang dipilih (nomor di daftar tarif), dan porsi pasien BPJS */
const POLA_KLINIK = {
    umum: [9, .22, [5, 4, 7, 5, 6], .25],
    anak: [5, .15, [4], 0],
    tht: [3, .35, [10], 0],
    gigi: [4, .65, [8, 11, 9, 8], .12]
};

/* belanja tiap berapa hari untuk tiap pemasok, dimulai berapa hari yang lalu */
const BELANJA = [[9, 3], [11, 4], [15, 9]];

/* biaya bulanan: [tanggal, keterangan, akun, bagian apotek, bagian klinik] */
const BIAYA_BULANAN = [
    [5, 'Listrik dan air', 'listrik', 480000, 870000],
    [6, 'Internet dan telepon', 'listrik', 210000, 215000],
    [10, 'Kebersihan gedung', 'rawat', 200000, 400000],
    [12, 'Kertas nota dan alat tulis', 'atk', 160000, 125000],
    [18, 'Servis AC dan alat', 'rawat', 0, 450000],
    [20, 'Iklan media sosial', 'promosi', 200000, 0]
];

const isiRiwayat = s => {
    const kini = new Date();
    const bulan = m => new Date(kini.getFullYear(), kini.getMonth() + m, 1, 12);
    const rinci = iso(bulan(-1));
    const n = Math.round((new Date(kini).setHours(12, 0, 0, 0) - bulan(-6)) / 864e5);
    const H = Array.from({ length: n + 1 }, (_, d) => {
        const t = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() - d, 12);
        return {
            t,
            tgl: iso(t),
            d: t.getDate(),
            w: t.getDay(),
            akhir: new Date(+t + 864e5).getDate() === 1,
            k: Math.round(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5),
            f: 1.03 - d * .0011,
            jual: 0, hpp: 0, titip: [], bahan: 0, beli: {}
        };
    });
    const saat = (h, jam, mnt) => new Date(h.t).setHours(jam, mnt, 0, 0);
    const cari = id => s.obat.find(o => o.id === id);

    /* yang keluar hari ini */
    const kini0 = {};
    const keluar = (id, q, t, ket) => {
        kini0[id] = (kini0[id] || 0) + q;
        s.mutasi.push([t, id, -q, ket, 0]);
    };
    s.nota.forEach(x => x.isi.forEach(r => keluar(r.o, r.q, x.t, 'Nota ' + x.no)));
    const jamT = j => new Date().setHours(...j.split('.').map(Number), 0, 0);
    s.kunj.filter(k => k.serah).forEach(k => k.resep.forEach(([o, q]) => keluar(o, q, jamT(k.serah), `Resep ${k.no}, ${UNIT[k.unit].n}`)));
    const hariIni = s.mutasi.length;

    /* stok tiap obat, mundur dari hari ini */
    for (const o of s.obat) {
        const sehari = o.jual / 30;
        const kotak = o.kem?.[1] || 1;
        const keKlinik = o.kat === 'Obat tindakan' ? 1 : o.g === 'alkes' ? .6 : 0;
        const [tiap, dari] = BELANJA[o.pem] || [14, 6 + o.id % 5];
        const masukL = [];
        let sisa = o.stok + (kini0[o.id] || 0);
        let bulanIni = kini0[o.id] || 0;
        let sebulan = bulanIni;
        for (let d = 1; d <= n; d++) {
            const h = H[d];
            const a = acak(h.k, o.id);
            const kira = sehari * (1 - keKlinik) * RAMAI_APOTEK[h.w] * h.f * (.6 + .8 * a);
            const q = /tablet|kapsul/.test(o.s) ? Math.round(kira / 10) * 10 : Math.floor(kira + acak(h.k, o.id, 3));
            const kirim = keKlinik && h.w === 1 ? Math.max(1, Math.round(sehari * 7 * keKlinik * h.f * (.9 + .2 * a))) : 0;
            /* barang datang dua minggu sekali kira-kira, tidak pernah di hari Minggu */
            const datang = h.w !== 0 && ((d - dari) % tiap === 0 && d >= dari || H[d - 1].w === 0 && d - 1 >= dari && (d - 1 - dari) % tiap === 0);
            let masuk = 0;
            if (datang) {
                masuk = Math.min(Math.ceil(sehari * 20 / kotak), Math.floor((sisa + q + kirim - o.min * .6) / kotak)) * kotak;
                if (masuk < sehari * 6)
                    masuk = 0;
            }
            const pagi = sisa + q + kirim - masuk;
            if (d <= 14) {
                q && s.mutasi.push([saat(h, 21, 30), o.id, -q, o.g === 'keras' ? 'Resep hari itu' : 'Penjualan hari itu', sisa]);
                masuk && s.mutasi.push([saat(h, 10, 15), o.id, masuk, o.titip ? 'Titipan masuk' : 'Pembelian', pagi - kirim + masuk]);
                kirim && s.mutasi.push([saat(h, 9, 0), o.id, -kirim, 'Dikirim ke klinik', pagi - kirim]);
            }
            if (d <= 30)
                sebulan += q + kirim;
            if (h.tgl >= iso(bulan(0)))
                bulanIni += q;
            if (o.titip)
                q && h.titip.push([o, q]);
            else {
                h.jual += q * o.h;
                h.hpp += q * o.b;
                h.bahan += kirim * o.b;
                if (masuk) {
                    (h.beli[o.pem] ||= []).push([o, masuk]);
                    masukL.push([h, masuk]);
                }
            }
            sisa = pagi;
        }
        o.jual = sebulan;
        o.awal = sisa;
        if (o.titip)
            o.titip.laku = bulanIni;
        /* isi rak: berasal dari pembelian terakhir */
        const kodeB = t => o.awalan + String(t.getFullYear()).slice(2) + String(t.getMonth() + 1).padStart(2, '0');
        const exp = (t, b) => iso(new Date(t.getFullYear(), t.getMonth() + b, 1)).slice(0, 7);
        let isi = o.stok;
        o.bts = [];
        const lama = { 6: [2, 24], 10: [1, 90] }[o.id];
        if (lama) {
            o.bts.push([kodeB(bulan(lama[0] - 24)), exp(kini, lama[0]), lama[1]]);
            isi -= lama[1];
        }
        const baru = [];
        for (const [h, q] of masukL) {
            if (isi <= 0)
                break;
            baru.unshift([kodeB(h.t), exp(h.t, 20 + o.id % 6), Math.min(isi, q)]);
            isi -= q;
        }
        if (isi > 0)
            baru.unshift(o.titip ? ['Titipan', exp(kini, 18 - o.id % 5), isi] : [kodeB(bulan(-3)), exp(bulan(-3), 20 + o.id % 6), isi]);
        baru.forEach(b => {
            const l = o.bts.find(x => x[0] === b[0]);
            l ? l[2] += b[2] : o.bts.push(b);
        });
        [o.batch, o.exp] = o.bts[0];
    }
    s.mutasi.sort((a, b) => b[0] - a[0]);
    /* sisa di baris hari ini dihitung mundur dari stok sekarang */
    const sudah = {};
    s.mutasi.slice(0, hariIni).forEach(x => {
        const o = cari(x[1]);
        x[4] = o.stok + (sudah[o.id] || 0);
        sudah[o.id] = (sudah[o.id] || 0) - x[2];
    });

    /* faktur pembelian, dari yang terbaru */
    let noF = 124;
    H.forEach((h, d) => Object.keys(h.beli).map(Number).sort().forEach(pem => {
        const isi = h.beli[pem].map(([o, q]) => {
            const kode = o.awalan + String(h.t.getFullYear()).slice(2) + String(h.t.getMonth() + 1).padStart(2, '0');
            return { o: o.id, q, h: o.b, d: 0, b: kode, e: iso(new Date(h.t.getFullYear(), h.t.getMonth() + 20 + o.id % 6, 1)).slice(0, 7) };
        });
        const total = jum(isi, r => r.q * r.h);
        const tempo = s.pemasok[pem].tempo;
        const f = {
            no: 'PB-' + String(noF--).padStart(4, '0'),
            po: '',
            pem,
            faktur: ['F-', 'INV-', 'AJ-'][pem] + (1000 + (h.k * 7 + pem * 1311) % 9000),
            tgl: h.tgl,
            jt: iso(new Date(+h.t + tempo * 864e5)),
            cara: 'Hutang',
            isi,
            disk: 0,
            ppn: 0,
            kirim: 0,
            total,
            oleh: 'apt. Maya Kusuma',
            bayar: [],
            retur: []
        };
        if (d - tempo >= 1) {
            f.bayar.push([H[d - tempo].tgl, total, 'Transfer']);
            (H[d - tempo].bayar ||= []).push(f);
        }
        (h.faktur ||= []).push(f);
        s.beli.push(f);
    }));

    /* buku besar, maju dari enam bulan lalu sampai kemarin */
    const J = [];
    const c = (h, w, k, ket, l, x = {}) => J.push({ tgl: h.tgl, w, k, ket, l: l.filter(r => r[1]).map(r => [r[0], Math.round(r[1]), ...(r[2] ? [r[2]] : [])]), ...x });
    const pecah = t => {
        const a = Math.round(t * .46 / 500) * 500;
        const b = Math.round(t * .36 / 500) * 500;
        return [['kas', a], ['qris', b], ['bank', t - a - b]];
    };
    const upah = { apotek: 0, klinik: 0 };
    s.peg.forEach(p => {
        const g = p.pokok + Math.round(p.tunj * .95 / 1000) * 1000;
        if (p.bag === 'dua') {
            upah.apotek += g / 2;
            upah.klinik += g / 2;
        }
        else
            upah[p.bag] += g;
    });
    const buka = H[n];
    const stokAwal = jum(s.obat.filter(o => !o.titip), o => o.awal * o.b);
    c(buka, '00.00', 'awal', 'Modal awal', [['kas', 300000], ['bank', 48e6], ['alat', 145e6], ['stok', stokAwal], ['modal', -(193.3e6 + stokAwal)]]);
    let qris = 0;
    let bpjsLalu = 3200000;
    let bpjsIni = 0;
    c(buka, '00.00', 'awal', 'Tagihan BPJS yang belum cair', [['bpjs', bpjsLalu], ['modal', -bpjsLalu]]);
    const hutangD = { umum: 0, anak: 0, tht: 0, gigi: 0 };
    const hutangT = {};
    for (let d = n; d >= 1; d--) {
        const h = H[d];
        let tunai = 0;
        let qrisB = 0;
        const uang = t => {
            const p = pecah(t);
            tunai += p[0][1];
            qrisB += p[1][1];
            return p;
        };
        if (qris)
            c(h, '07.30', 'cair', 'QRIS kemarin masuk rekening', [['bank', qris], ['qris', -qris]]);
        if (h.d === 1) {
            bpjsLalu += bpjsIni;
            bpjsIni = 0;
        }
        if (h.bahan)
            c(h, '09.00', 'bahan', 'Obat dan alat dikirim ke klinik', [['bahan', h.bahan], ['stok', -h.bahan]], { b: 'klinik' });
        (h.faktur || []).forEach(f => c(h, '10.15', 'beli', `Faktur ${f.faktur}, ${s.pemasok[f.pem].n}`, [['stok', f.total], ['pemasok', -f.total]], { no: f.no, b: 'apotek' }));
        (h.bayar || []).forEach(f => c(h, '11.00', 'bayar', `Bayar faktur ${f.faktur}, ${s.pemasok[f.pem].n}`, [['pemasok', f.total], ['bank', -f.total]], { no: f.no, b: 'apotek' }));
        BIAYA_BULANAN.filter(x => x[0] === h.d).forEach(([, ket, akun, a, k]) => {
            const v = .95 + .1 * acak(h.k, 77);
            const bulat = x => Math.round(x * v / 1000) * 1000;
            c(h, '11.20', 'biaya', ket, [[akun, bulat(a), 'apotek'], [akun, bulat(k), 'klinik'], ['bank', -bulat(a) - bulat(k)]]);
        });
        if (h.w === 6) {
            c(h, '16.00', 'biaya', 'Air minum dan perlengkapan ruang tunggu', [['rawat', 85000, 'klinik'], ['kas', -85000]]);
            tunai -= 85000;
        }
        if (h.d === 2)
            c(h, '09.30', 'prive', 'Diambil pemilik', [['prive', 5e6], ['bank', -5e6]]);
        if (h.d === 15 && bpjsLalu) {
            c(h, '13.00', 'klaim', 'Klaim BPJS bulan lalu cair', [['bank', bpjsLalu], ['bpjs', -bpjsLalu]], { b: 'klinik' });
            bpjsLalu = 0;
        }
        if (h.w)
            for (const u of U4) {
                const [ramai, peluang, tind, bpjs] = POLA_KLINIK[u];
                const j = Math.max(1, Math.round(ramai * RAMAI_KLINIK[h.w] * h.f * (.75 + .5 * acak(h.k, u.length, u.charCodeAt(0)))));
                const tarif = s.tarif.find(t => t[4] && t[2].includes(u))[1];
                let t = 0;
                for (let i = 0; i < j; i++)
                    if (acak(h.k, i, u.charCodeAt(1)) < peluang)
                        t += s.tarif[tind[(h.k + i) % tind.length]][1];
                const nb = Math.round(j * bpjs);
                const bp = nb * tarif;
                const jasa = j * tarif;
                const bagi = Math.round((jasa + t) * s.bagi[u] / 100);
                hutangD[u] += bagi;
                bpjsIni += bp;
                c(h, '17.00', 'kunj', `${UNIT[u].n}, ${j} pasien`, [
                    ...uang(jasa + t - bp),
                    ['bpjs', bp],
                    ['jasa', -jasa],
                    ['tindakan', -t],
                    ['bagiDokter', bagi],
                    ['dokter', -bagi],
                    ['bagiKlinik', jasa + t - bagi],
                    ['dariPraktik', bagi - jasa - t]
                ], { u, n: j });
            }
        if (h.w) {
            const v = Math.round(5.5 * h.f * (.6 + .8 * acak(h.k, 41))) * 35000;
            c(h, '17.10', 'lab', `Laboratorium, ${v / 35000} pemeriksaan`, [...uang(v), ['lab', -v]], { b: 'klinik' });
        }
        if (h.k % 2 === 0) {
            const m = 2 + (acak(h.k, 9) > .5);
            c(h, '14.00', 'ranap', `Rawat inap ${m} hari`, [...uang(m * s.tarifKamar), ['ranap', -m * s.tarifKamar]], { b: 'klinik' });
        }
        /* seperdua belas penjualan datang dari pesanan online, dibayar lewat QRIS */
        const ol = Math.round(h.jual * .08 / 500) * 500;
        const hpOl = Math.round(h.hpp * .08);
        const toko = h.jual - ol;
        c(h, '21.30', 'jual', `Penjualan obat, ${Math.max(1, Math.round(toko / 24000))} nota`, [...uang(toko), ['obat', -toko], ['hpp', h.hpp - hpOl], ['stok', hpOl - h.hpp]], { b: 'apotek' });
        c(h, '21.30', 'online', `Penjualan online, ${Math.max(1, Math.round(ol / 28000))} pesanan`, [['qris', ol], ['online', -ol], ['hpp', hpOl], ['stok', -hpOl]], { b: 'apotek' });
        qrisB += ol;
        h.titip.forEach(([o, q]) => {
            hutangT[o.id] = (hutangT[o.id] || 0) + q * o.b;
            c(h, '21.30', 'jual', `${o.n} × ${q}`, [...uang(q * o.h), ['jualTitip', -q * o.h], ['setoran', q * o.b], ['titipan', -q * o.b]], { b: 'apotek' });
        });
        if (h.akhir)
            for (const id in hutangT) {
                const v = hutangT[id];
                v && c(h, '20.00', 'titip', `Setoran titipan ${cari(+id).titip.pem}`, [['titipan', v], ['bank', -v]], { b: 'apotek' });
                hutangT[id] = 0;
            }
        if (h.d === 28) {
            c(h, '15.00', 'gaji', 'Gaji pegawai', [['gaji', upah.apotek, 'apotek'], ['gaji', upah.klinik, 'klinik'], ['bank', -upah.apotek - upah.klinik]]);
            for (const u of U4) {
                hutangD[u] && c(h, '15.10', 'jasaD', `Bagian ${UNIT[u].dok}`, [['dokter', hutangD[u]], ['bank', -hutangD[u]]], { u });
                hutangD[u] = 0;
            }
        }
        /* dua shift sehari. Kemarin pagi uangnya kurang Rp2.000 */
        if (d <= 4) {
            const pagi = Math.round(tunai * .55 / 500) * 500;
            const kurang = d === 1 ? -2000 : 0;
            const S2 = (buka, tutup, oleh, masuk, selisih) => s.shiftL.push({
                no: '', tgl: h.tgl, buka, tutup, oleh, modal: 300000, harus: 300000 + masuk, selisih,
                alasan: selisih ? 'Uang kembalian kelebihan' : '', ke: 'Dian Pratama', setor: masuk + selisih
            });
            S2('08.01', '15.03', 'apt. Maya Kusuma', pagi, kurang);
            S2('15.05', '22.02', 'Lina Astuti', tunai - pagi, 0);
            if (kurang)
                c(h, '15.03', 'selisih', 'Selisih uang laci', [['selisih', -kurang, 'apotek'], ['kas', kurang]]);
            tunai += kurang;
        }
        if (tunai)
            c(h, '22.00', 'setorB', 'Uang laci disetor ke bank', [['bank', tunai], ['kas', -tunai]]);
        qris = qrisB;
    }
    s.shiftL.sort((a, b) => a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : a.buka < b.buka ? 1 : -1).forEach((x, i) => x.no = 'SH-' + (211 - i));
    s.gajiBulan = kini.getDate() > 28 ? iso(kini).slice(0, 7) : '';

    /* hari ini */
    const ini = H[0];
    if (qris)
        c(ini, '07.30', 'cair', 'QRIS kemarin masuk rekening', [['bank', qris], ['qris', -qris]]);
    s.nota.forEach(x => c(ini, pukul(x.t), 'jual', `Nota ${x.no}${x.plg ? ', ' + x.plg : ''}`, isiNota(x, cari), { no: x.no, b: 'apotek', s: s.shift.no }));
    s.kunj.forEach(k => {
        const v = k.serah ? jum(k.resep, ([o, q]) => q * cari(o).b) : 0;
        v && c(ini, k.serah, 'serah', `Obat resep ${k.no}`, [['hpp', v], ['stok', -v]], { no: k.no, b: 'apotek' });
        k.bayar && c(ini, pukul(k.sejak), 'kunj', `${k.no}, ${UNIT[k.unit].n}`, isiTagihan(k.tetap, k.bayar, s.bagi[k.unit]), { no: k.no, u: k.unit, n: 1, s: s.shift.no });
    });

    /* ringkas yang lebih lama dari bulan lalu */
    const rekap = {};
    const saldo = {};
    for (const r of J) {
        if (r.k !== 'awal' && r.tgl.slice(0, 7) < iso(kini).slice(0, 7))
            r.l.filter(x => /pendapatan|pokok|beban/.test(kelompok(x[0]))).forEach(x => {
                const m = rekap[r.tgl.slice(0, 7)] ||= {};
                const a = x[0] + '/' + bagianL(r, x);
                m[a] = (m[a] || 0) + x[1];
            });
        if (r.tgl < rinci)
            r.l.forEach(x => {
                const a = /pendapatan|pokok|beban/.test(kelompok(x[0])) ? 'laba' : x[0];
                const u = a === 'dokter' ? r.u : '';
                saldo[a + '/' + u] = (saldo[a + '/' + u] || 0) + x[1];
            });
    }
    s.rekap = Object.entries(rekap).sort().map(([bln, m]) => ({ bln, l: Object.entries(m).map(([a, v]) => [a.split('/')[0], v, a.split('/')[1]]) }));
    const tutup = iso(new Date(kini.getFullYear(), kini.getMonth() - 1, 0));
    const awalB = { tgl: tutup, w: '23.59', k: 'awal', ket: 'Saldo awal' };
    const per = Object.entries(saldo).filter(x => x[1]).map(([a, v]) => [...a.split('/'), v]);
    const utama = per.filter(x => !x[1]).map(([a, , v]) => [a, v]);
    s.jurnal = [
        ...J.filter(r => r.tgl >= rinci),
        { ...awalB, l: [...utama, ['laba', -jum(utama, x => x[1])]] },
        ...per.filter(x => x[1]).map(([a, u, v]) => ({ ...awalB, u, l: [[a, v], ['laba', -v]] }))
    ].sort((a, b) => a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : a.w < b.w ? 1 : a.w > b.w ? -1 : 0);
    s.beli = s.beli.filter(f => f.tgl >= rinci || !f.bayar.length || f.bayar[0][0] >= rinci);
    s.obat.forEach(o => delete o.awal);
};
