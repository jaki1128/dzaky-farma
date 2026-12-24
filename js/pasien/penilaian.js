/* Penilaian kunjungan, masuk ke menu Survey di halaman staf */

const SOAL = ['Pelayanan petugas', 'Lama menunggu', 'Kebersihan klinik'];
const KATA = ['', 'Kurang sekali', 'Kurang', 'Cukup', 'Baik', 'Baik sekali'];
let nilai = [0, 0, 0];

function gambarNilai(selesai) {
    $('isi-nilai').innerHTML = selesai
        ? '<div class="usai"><svg aria-hidden="true"><use href="#hex"/></svg><h2>Terima kasih</h2><p>Penilaian Anda sudah sampai ke pengelola klinik.</p><button type="button" id="nilaiLagi">Isi penilaian lain</button></div>'
        : `<form class="isi" id="form-nilai" novalidate>${SOAL.map((s, i) => `<fieldset>
              <legend>${s}</legend>
              <div class="heks">${[1, 2, 3, 4, 5].map(n => `<label class="${n <= nilai[i] ? 'on' : ''}" for="n${i}${n}"><input type="radio" name="n${i}" id="n${i}${n}" value="${n}"${n === nilai[i] ? ' checked' : ''} aria-label="${KATA[n]}"><svg aria-hidden="true"><use href="#hex"/></svg><span>${n}</span></label>`).join('')}<em id="k${i}">${KATA[nilai[i]]}</em></div>
            </fieldset>`).join('')}
            <div><label for="saran">Saran, boleh dikosongkan</label><textarea id="saran" rows="3" maxlength="400"></textarea>
              <div class="pesan"><p class="salah" id="salah-nilai" role="alert"></p></div></div>
            <button class="tombol">Kirim penilaian</button>
            <p class="kecil">Nama Anda tidak ikut dikirim.</p>
          </form>`;
}

$('isi-nilai').addEventListener('change', e => {
    const i = +e.target.name?.slice(1);
    if (!/^n\d$/.test(e.target.name))
        return;
    nilai[i] = +e.target.value;
    document.querySelectorAll(`[name=n${i}]`).forEach((x, n) => x.parentNode.classList.toggle('on', n < nilai[i]));
    $('k' + i).textContent = KATA[nilai[i]];
    pesan('nilai');
});

$('isi-nilai').addEventListener('submit', e => {
    e.preventDefault();
    const kurang = nilai.findIndex(x => !x);
    if (kurang >= 0) {
        pesan('nilai', `Beri nilai untuk ${SOAL[kurang].toLowerCase()}.`);
        return $(`n${kurang}3`).focus();
    }
    const l = gudang.daftar('nilai');
    l.push({ id: 'SV-' + Date.now(), nilai, saran: $('saran').value.trim(), t: Date.now() });
    gudang.tulis('nilai', l);
    nilai = [0, 0, 0];
    gambarNilai(true);
});

$('isi-nilai').addEventListener('click', e => {
    if (e.target.id === 'nilaiLagi')
        gambarNilai();
});
