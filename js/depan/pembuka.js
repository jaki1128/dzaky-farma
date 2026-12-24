/* Adegan pembuka */

let jam = [];
let gerak = [];

const G = (el, k, o) => {
    const a = el.animate(k, { fill: 'both', easing: 'cubic-bezier(.2,.8,.2,1)', ...o });
    gerak.push(a);
    return a;
};

function selesai() {
    if (!akar.classList.contains('buka'))
        return;
    jam.forEach(clearTimeout);
    akar.classList.remove('buka');
    gerak.forEach(a => a.cancel());
    gerak = [];
    tengah.style.opacity = '';
    for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown'])
        removeEventListener(e, selesai);
}

function pembuka() {
    gambarGaris();
    akar.classList.add('buka');
    const gambar = (p, o) => {
        const L = p.getTotalLength();
        G(p, { opacity: [0, 1] }, { delay: o.delay || 0, duration: 1 });
        return G(p, { strokeDasharray: [`0 ${L + 20}`, `${L + 20} 0`] }, o);
    };
    const lunak = 'cubic-bezier(.45,.05,.3,1)';
    const lingkar = $('lingkar');
    tengah.style.opacity = 0;
    gambar(kiri, { duration: 680, easing: 'cubic-bezier(.5,0,.6,.7)' });
    gambar(lingkar, { delay: 620, duration: 720, easing: 'cubic-bezier(.3,.3,.35,1)' });
    G($('dasar'), { opacity: [0, 1] }, { delay: 1240, duration: 200 });
    G($('isi-hex'), { transform: ['scale(0)', 'scale(1)'], opacity: [0, 1, 1] }, { delay: 1180, duration: 460 });
    G($('batang'), { transform: ['scale(.6)', 'scale(1)'], opacity: [0, 1] }, { delay: 1400, duration: 420 });
    gambar($('g1'), { delay: 1480, duration: 420, easing: lunak });
    gambar($('g2'), { delay: 1840, duration: 220, easing: lunak });
    gambar($('g3'), { delay: 1960, duration: 380, easing: lunak });
    const T = 2520;
    const m = document.querySelector('.merek svg').getBoundingClientRect();
    const n = document.querySelector('.nav');
    const A = atas.getBoundingClientRect();
    const nx = n.offsetLeft + 16 - A.left + (m.width / 2);
    const ny = 16 + n.offsetHeight / 2 - A.top;
    const s0 = besar;
    const s1 = m.width / 290;
    G(panggung, { transform: [`translate(${pusat[0]}px,${pusat[1]}px) scale(${s0})`, `translate(${nx}px,${ny}px) scale(${s1})`] }, { delay: T, duration: 820, easing: 'cubic-bezier(.6,0,.15,1)' });
    G(n, { opacity: [0, 1, 1], transform: ['translateY(-110px)', 'none'] }, { delay: T + 260, duration: 620 });
    G(n.querySelector('.merek svg'), { opacity: [0, 1] }, { delay: T + 815, duration: 1 });
    gambar(kanan, { delay: T + 60, duration: 620, easing: lunak });
    G(tengah, { opacity: [0, 1] }, { delay: T, duration: 120 });
    document.querySelectorAll('.baris>span').forEach((e, i) => G(e, { transform: ['translateY(160%)', 'none'] }, { delay: T + 400 + i * 110, duration: 820 }));
    G(atas.querySelector(':scope>p'), { opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { delay: T + 620, duration: 600 });
    G(map, {
        visibility: ['visible', 'visible', 'visible', 'visible'],
        clipPath: [
            `inset(${strip}% 50% ${100 - strip}% 50% round 40px)`,
            `inset(${strip - .6}% 34% ${99.4 - strip}% 34% round 40px)`,
            `inset(${strip - 3}% 0% ${97 - strip}% 0% round 26px)`,
            'inset(-70px -60px -90px -60px round 0px)'
        ],
        offset: [0, .16, .44, 1]
    }, { delay: T + 300, duration: 1000, easing: 'cubic-bezier(.45,0,.12,1)' });
    map.querySelectorAll('.depan>.isi,.depan>.tiket,.depan>.papan').forEach((e, i) => G(e, { opacity: [0, 1] }, { delay: T + 800 + i * 90, duration: 420, easing: 'ease-out' }));
    document.querySelectorAll('.kaca').forEach((e, i) => G(e, { opacity: [0, 1], transform: ['translateY(60px) scale(.8)', 'none'] }, { delay: T + 480 + i * 80, duration: 800 }));
    jam = [setTimeout(selesai, T + 1560)];
    for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown'])
        addEventListener(e, selesai, { passive: true, once: true });
}

if (akar.classList.contains('buka')) {
    const mulai = () => {
        if (mulai.sudah)
            return;
        mulai.sudah = 1;
        pembuka();
    };
    Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 900))]).then(() => requestAnimationFrame(mulai));
}

$('ulang').onclick = () => {
    const naik = () => scrollTo({ top: 0, behavior: 'instant' });
    if (tenang)
        return naik();
    if (document.querySelector('.lapis'))
        return;
    const l = document.createElement('div');
    l.className = 'lapis';
    l.style.height = atas.offsetHeight + 'px';
    document.body.append(l);
    l.animate({ opacity: [0, 1] }, { duration: 340, easing: 'ease-in-out', fill: 'both' }).onfinish = () => {
        naik();
        pembuka();
        l.remove();
    };
};

if (!tenang && matchMedia('(hover:hover)').matches)
    atas.addEventListener('pointermove', e => {
        atas.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3));
        atas.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3));
    }, { passive: true });
