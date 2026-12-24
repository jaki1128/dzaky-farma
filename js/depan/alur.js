/* Alur kunjungan mengikuti gulir */

const nama = ['Daftar', 'Dokter', 'Obat', 'Kasir'];
const ikon = ['daftar', 'dokter', 'obat', 'kasir'];
const Y = [34, 188, 342, 496];
const X = [31, 95, 31, 95];

$('stasiun').innerHTML = nama.map((n, i) => `<li style="top:${Y[i] - 34.5}px;left:${X[i] - 31}px"><a href="#l${i + 1}"><span class="simpul"><svg><use href="#hex"/></svg><svg class="ikon"><use href="#i-${ikon[i]}"/></svg></span><b>${n}</b></a></li>`)
    .join('');

const st = [...$('stasiun').children];
const panel = [1, 2, 3, 4].map(i => $('l' + i));
const tirai = document.querySelector('.tirai');
const dalam = tirai.firstElementChild;
const pion = document.querySelector('.pion');
const jal = $('isi-jalur');
const peta = [];

{
    const L = jal.getTotalLength();
    for (let i = 0; i <= 240; i++) {
        const p = jal.getPointAtLength(L * i / 240);
        peta.push([p.x, p.y]);
    }
}

let tengahPanel = [];
let vh = 0;
let minta = 0;
let kini = -1;

function ukur() {
    vh = innerHeight;
    tengahPanel = panel.map(p => {
        const r = p.getBoundingClientRect();
        return r.top + scrollY + r.height / 2;
    });
    gambarGaris();
    geser();
}

function geser() {
    minta = 0;
    const c = scrollY + vh * .54;
    const a = tengahPanel;
    let i = 0;
    while (i < 3 && c > a[i + 1])
        i++;
    const f = Math.min(1, Math.max(0, (c - a[i]) / ((a[i + 1] || a[i] + 1) - a[i])));
    const aw = c < a[0] ? Math.max(0, 1 - (a[0] - c) / (vh * .75)) : 1;
    const p = c >= a[3] ? 3 : i + f;
    const y = c < a[0] ? -60 + (Y[0] + 60) * aw : Y[Math.floor(p)] + ((Y[Math.floor(p) + 1] || Y[3]) - Y[Math.floor(p)]) * (p % 1);
    let lo = 0;
    let hi = 240;
    while (lo < hi) {
        const m = lo + hi >> 1;
        peta[m][1] < y ? lo = m + 1 : hi = m;
    }
    const q = peta[lo];
    const t = q[1] + 90 - 640;
    tirai.style.transform = `translate3d(0,${t}px,0)`;
    dalam.style.transform = `translate3d(0,${-t}px,0)`;
    pion.style.transform = `translate3d(${q[0]}px,${q[1]}px,0)`;
    $('stasiun').style.setProperty('--p', Math.min(1, p / 3));
    const k = c < a[0] - vh * .5 ? -1 : Math.min(3, Math.round(p));
    if (k !== kini) {
        kini = k;
        st.forEach((s, j) => s.className = j < k ? 'lewat' : j === k ? 'kini' : '');
        panel.forEach((s, j) => j <= k && s.classList.add('aktif'));
    }
}

addEventListener('scroll', () => {
    minta || (minta = requestAnimationFrame(geser));
}, { passive: true });

const pantau = new ResizeObserver(() => {
    akar.classList.contains('buka') || ukur();
});

pantau.observe(document.body);
ukur();
