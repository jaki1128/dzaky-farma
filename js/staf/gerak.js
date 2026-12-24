/* Gerak: keadaan akhir selalu dari CSS, animasi hanya hiasan */

const LUNCUR = 'cubic-bezier(.2,.8,.2,1)';

const main = (e, k, o) => {
    if (!e?.animate || tenang() || document.hidden)
        return null;
    try {
        return e.animate(k, { easing: LUNCUR, duration: 220, ...o });
    }
    catch {
        return null;
    }
};

const sekali = (a, f) => {
    let s = 0;
    const g = () => {
        if (!s) {
            s = 1;
            f();
        }
    };
    if (!a)
        return g();
    a.onfinish = a.oncancel = g;
    setTimeout(g, 600);
};

let sorotLama = null;
let tabLama = null;
let geraK = [];

const masukHalus = (K, rumah) => {
    geraK.forEach(a => a?.cancel());
    geraK = [
        main(K, rumah ? { opacity: [0, 1] } : { opacity: [0, 1], transform: ['translateY(8px)', 'none'] }),
        main($('kepala'), { opacity: [0, 1] })
    ];
    ukurLancar();
};

const geserSorot = nv => {
    const k = nv.querySelector('.kini');
    const y = k?.offsetHeight ? k.offsetTop : null;
    const l = sorotLama;
    sorotLama = y;
    if (y === null || l === null || l === y || tenang() || document.hidden)
        return;
    const s = document.createElement('span');
    s.className = 'sorot';
    s.style.cssText = `top:${y}px;left:${k.offsetLeft}px;width:${k.offsetWidth}px;height:${k.offsetHeight}px`;
    nv.prepend(s);
    k.classList.add('jalan');
    sekali(main(s, { transform: [`translateY(${l - y}px)`, 'none'] }, { duration: 260 }), () => {
        s.remove();
        k.classList.remove('jalan');
    });
};

const geserTab = (w, b, tetap) => {
    if (!b) {
        tabLama = null;
        return;
    }
    const kini = [b.offsetLeft, b.offsetWidth];
    const l = tabLama;
    tabLama = kini;
    if (!tetap || !l || l[0] === kini[0] || tenang() || document.hidden)
        return;
    const s = document.createElement('span');
    s.className = 'garisT';
    s.style.cssText = `left:${kini[0]}px;width:${kini[1]}px`;
    w.append(s);
    b.classList.add('jalan');
    sekali(main(s, { transform: [`translateX(${l[0] - kini[0]}px) scaleX(${l[1] / kini[1]})`, 'none'] }, { duration: 260 }), () => {
        s.remove();
        b.classList.remove('jalan');
    });
};

const tutupHalus = P => {
    if (tenang() || document.hidden)
        return;
    document.querySelectorAll('.hantu').forEach(e => e.remove());
    const h = P.cloneNode(true);
    h.className = 'hantu';
    h.inert = true;
    h.setAttribute('aria-hidden', 'true');
    h.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    h.removeAttribute('id');
    P.after(h);
    sekali(main(h, { transform: ['none', 'translateX(36px)'], opacity: [1, 0] }, { duration: 160, easing: 'ease-in', fill: 'forwards' }), () => h.remove());
};

/* perangkat yang tersendat otomatis pindah ke mode ringan: tanpa buram kaca dan tanpa gerak */
const ringan = () => document.documentElement.classList.contains('ringan');

const jadiRingan = () => {
    document.documentElement.classList.add('ringan');
    try {
        localStorage.setItem('dzaky.ringan', Date.now());
    }
    catch {
    }
};

let lambat = 0;
let cobaU = 0;

const ukurLancar = () => {
    if (ringan() || tenang() || document.hidden || cobaU >= 8)
        return;
    cobaU++;
    let l = 0;
    let d = [];
    const f = t => {
        if (l)
            d.push(t - l);
        l = t;
        if (document.hidden)
            return;
        if (d.length < 14 && d.reduce((a, b) => a + b, 0) < 900)
            return requestAnimationFrame(f);
        d = d.slice(1).sort((a, b) => a - b);
        lambat = (d[d.length >> 1] || 0) > 42 ? lambat + 1 : 0;
        if (lambat >= 3)
            jadiRingan();
    };
    requestAnimationFrame(f);
};

try {
    const r = +localStorage.getItem('dzaky.ringan');
    if (r && Date.now() - r < 864e5 || navigator.deviceMemory <= 2)
        document.documentElement.classList.add('ringan');
}
catch {
}

const tenang = () => ringan() || matchMedia('(prefers-reduced-motion:reduce)').matches;

const buka = (h, t) => {
    if (t)
        S.tab[h] = t;
    S.hal = h;
    S.panel = null;
    document.body.classList.remove('laci');
    if (location.hash !== '#' + h)
        alamat('#' + h, 1);
    gambar();
};
