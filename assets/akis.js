// Ortak akış yardımcıları: veriyi yükler, haber ve video kartlarını çizer.
const KOK = document.documentElement.dataset.kok || "";
const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function akisiYukle() {
  const y = await fetch(KOK + "data/akis.json", { cache: "no-cache" });
  if (!y.ok) throw new Error("Akış yüklenemedi");
  const veri = await y.json();
  const g = $("#guncel-yazi");
  if (g) g.textContent = `Güncellendi: ${goreli(veri.guncellendi)}`;
  return veri;
}

const RTF = new Intl.RelativeTimeFormat("tr", { numeric: "auto" });
function goreli(iso) {
  const fark = (new Date(iso) - Date.now()) / 1000;
  const birim = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [b, s] of birim) if (Math.abs(fark) >= s) return RTF.format(Math.round(fark / s), b);
  return "az önce";
}
function saat(iso) {
  const d = new Date(iso), bugun = new Date();
  const ayni = d.toDateString() === bugun.toDateString();
  return ayni ? d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
}

function gorsel(h, sinif = "gorsel") {
  const bas = esc(h.kaynak.slice(0, 2));
  if (!h.gorsel) return `<div class="${sinif} yok" aria-hidden="true">${bas}</div>`;
  return `<div class="${sinif}"><img src="${esc(h.gorsel)}" alt="" loading="lazy" referrerpolicy="no-referrer"
    onerror="this.parentNode.classList.add('yok');this.parentNode.textContent='${bas}'"></div>`;
}
const dilEtiketi = (h) => (h.ceviri
  ? `<span class="dil" title="İngilizce kaynaktan otomatik çeviri. Özgün başlık: ${esc(h.orijinal || "")}">Çeviri</span>` : "");
const kunye = (h) => `<div class="kunye"><span class="kaynak">${esc(h.kaynak)}</span>${dilEtiketi(h)}<time datetime="${esc(h.tarih)}">${goreli(h.tarih)}</time></div>`;
const disLink = (h) => `href="${esc(h.link)}" target="_blank" rel="noopener noreferrer"`;

function haberKarti(h) {
  return `<a class="haber" ${disLink(h)}>${gorsel(h)}<h3>${esc(h.baslik)}</h3>${h.ozet ? `<p>${esc(h.ozet)}</p>` : ""}${kunye(h)}</a>`;
}
function listeHaber(h) {
  return `<a class="liste-haber" ${disLink(h)}>${gorsel(h)}<div><h3>${esc(h.baslik)}</h3>${kunye(h)}</div></a>`;
}
function liderHaber(h) {
  return `<a class="lider" ${disLink(h)}>${gorsel(h)}<h1>${esc(h.baslik)}</h1>${h.ozet ? `<p>${esc(h.ozet)}</p>` : ""}${kunye(h)}</a>`;
}
function akisOgesi(h) {
  return `<li><time datetime="${esc(h.tarih)}">${saat(h.tarih)}</time><div><a ${disLink(h)}>${esc(h.baslik)}</a><span class="k">${esc(h.kaynak)}</span></div></li>`;
}

const OYNAT = `<span class="oynat" aria-hidden="true"><svg width="20" height="22" viewBox="0 0 20 22"><path d="M2 1.5v19L19 11z" fill="#17142E"/></svg></span>`;
function videoKarti(v) {
  return `<article class="video"><div class="oynatici">
    <button type="button" data-vid="${esc(v.id)}" aria-label="Oynat: ${esc(v.baslik)}">
      <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy">${OYNAT}</button></div>
    <h3>${esc(v.baslik)}</h3>
    <div class="kunye"><span class="kaynak">${esc(v.kanal)}</span><time datetime="${esc(v.tarih)}">${goreli(v.tarih)}</time>
      <a href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener noreferrer">YouTube’da aç</a></div></article>`;
}
// Oynat'a basılana kadar YouTube'a bağlanılmaz (yalnızca küçük resim yüklenir)
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-vid]");
  if (!b) return;
  const f = document.createElement("iframe");
  f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.vid)}?autoplay=1&rel=0`;
  f.title = b.getAttribute("aria-label").replace(/^Oynat: /, "");
  f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
  f.allowFullscreen = true;
  b.replaceWith(f);
});

function hataGoster(kutu, err) {
  kutu.innerHTML = `<p class="bos">Akış şu anda yüklenemedi (${esc(err.message)}). Sayfayı birazdan yenileyin.</p>`;
}
