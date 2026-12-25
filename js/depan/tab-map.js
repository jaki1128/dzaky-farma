/* Tab Daftar berobat dan Cek antrean */

const tab = [$('tab-daftar'), $('tab-cek')];
const isi = [$('isi-daftar'), $('isi-cek')];
let depan = 0;
let giliran = 0;

function pilih(i, fokus) {
    if (i !== depan) {
        const baru = isi[i];
        const lama = isi[depan];
        const g = ++giliran;
        depan = i;
        tab.forEach((t, j) => {
            t.setAttribute('aria-selected', j === i);
            t.tabIndex = j === i ? 0 : -1;
        });
        for (const e of [...isi, ...tab])
            e.getAnimations().forEach(a => a instanceof CSSTransition || a.cancel());
        map.getAnimations().forEach(a => a.cancel());
        baru.classList.remove('depan', 'naik', 'susut');
        lama.classList.add('depan');
        lama.classList.remove('naik', 'susut');
        const beres = () => {
            baru.classList.add('depan');
            baru.classList.remove('naik');
            lama.classList.remove('depan', 'susut');
        };
        const turun = { duration: 520, easing: 'cubic-bezier(.3,.7,.15,1)' };
        const naik = { duration: 210, easing: 'cubic-bezier(.3,0,.6,1)' };
        const label = (a, b, o) => tab[i].animate({ transform: [`translateY(${a}px)`, `translateY(${b}px)`] }, o);
        if (tenang)
            beres();
        else {
            label(-11, -74, naik);
            baru.animate({ transform: ['translateY(-11px)', 'translateY(-74px) rotate(-.7deg)'] }, naik).onfinish = () => {
                if (g !== giliran)
                    return;
                const tinggi = map.offsetHeight;
                baru.classList.add('depan', 'naik');
                lama.classList.add('susut');
                if (map.offsetHeight !== tinggi)
                    map.animate({ height: [tinggi + 'px', map.offsetHeight + 'px'] }, turun);
                label(-74, 0, turun);
                baru.animate({
                    transform: ['translateY(-74px) rotate(-.7deg)', 'none'],
                    clipPath: ['inset(-70px -60px calc(100% - 74px) -60px)', 'inset(-70px -60px -90px -60px)']
                }, turun).onfinish = () => {
                    if (g !== giliran)
                        return;
                    beres();
                    lama.animate({ transform: ['none', 'translateY(-11px)'] }, { duration: 300, easing: turun.easing });
                };
            };
        }
    }
    if (fokus)
        tab[i].focus();
}

tab.forEach((t, i) => {
    t.onclick = () => pilih(i);
    t.onkeydown = e => {
        if (/Arrow(Left|Right)|Home|End/.test(e.key)) {
            e.preventDefault();
            pilih(e.key === 'Home' ? 0 : e.key === 'End' ? 1 : 1 - i, true);
        }
    };
});

/* pesan salah membuka pelan supaya isian di bawahnya tidak melonjak; teks yang berganti muncul halus */
function pesan(id, isi) {
    const p = $(id);
    const w = p.parentNode;
    if (isi) {
        p.textContent = isi;
        w.classList.add('ada');
    }
    else if (w.classList.contains('ada')) {
        w.classList.remove('ada');
        setTimeout(() => w.classList.contains('ada') || (p.textContent = ''), tenang ? 0 : 340);
    }
}

function ubah(e, isi) {
    if (e.textContent === isi)
        return;
    e.textContent = isi;
    tenang || e.animate({ opacity: [0, 1], transform: ['translateY(5px)', 'none'] }, { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' });
}
