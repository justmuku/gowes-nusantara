// Tirai gelap untuk perpindahan tempat: menutup layar, menjalankan f, lalu membuka lagi.
let el = null;
export function tirai(teks, f, ms = 1500) {
  el ||= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'tirai' })); el.innerHTML = `<p>${teks}</p>`; clearTimeout(el.t); void el.offsetWidth; el.classList.add('on');
  return new Promise((ok) => { el.t = setTimeout(async () => { await f?.(); el.t = setTimeout(() => { el.classList.remove('on'); ok(); }, ms); }, window.__uji ? 0 : 380); });
}
