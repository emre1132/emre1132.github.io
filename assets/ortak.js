// Sayfalar arası ortak yardımcılar. Hiçbir veri sunucuya gönderilmez.
const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function trTarih(iso) {
  if (!iso) return "—";
  const [y, m, d] = String(iso).slice(0, 10).split("-");
  return `${d}.${m}.${y}`;
}
function isoTarih(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function bugunIso() { return isoTarih(new Date()); }
function isoDate(iso) { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); }
function gunAdi(iso) { return ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"][isoDate(iso).getDay()]; }

// Tatil verisinin kapsadığı son yıl (kesinlesme-motor.js yüklüyse)
function sonTatilYili() {
  const r = (window.RESMI_TATIL_VERISI || {}).resmi || [];
  return r.length ? Math.max(...r.map(([s]) => +s.slice(0, 4))) : null;
}

// Mühür kutusu
function muhur(ustYazi, iso, altYazi) {
  return `<div class="muhur bas" role="status"><span class="ust-yazi">${esc(ustYazi)}</span>` +
    `<span class="tarih">${trTarih(iso)}</span><span class="alt-yazi">${esc(altYazi || gunAdi(iso))}</span></div>`;
}

// Başlangıçtan kesinleşmeye takvim şeridi (motorun tatil işlevlerini kullanır)
function takvimSeridi(basIso, sonIso, kesIso) {
  let bas = isoDate(basIso);
  const kes = isoDate(kesIso);
  const gunSay = Math.round((kes - bas) / 86400000);
  let not = "";
  if (gunSay > 70) { bas = ksAddDays(kes, -45); not = `<p class="ipucu">Şerit son 45 günü gösteriyor.</p>`; }
  const hucre = [];
  for (let d = bas; d <= kes; d = ksAddDays(d, 1)) {
    const i = ksToISODate(d);
    const sinif = [];
    let baslik = `${trTarih(i)} ${KS_GUN_ISIMLERI[d.getDay()]}`;
    if (ksIsResmiTatil(d) || ksIsYarimTatil(d)) { sinif.push("tt"); baslik += " · " + (ksGetHolidayName(d) || "resmî tatil"); }
    else if (ksIsWeekend(d)) sinif.push("ht");
    if (ksInAdliTatil(d)) { sinif.push("at"); baslik += " · adlî tatil"; }
    if (i === basIso) sinif.push("bas");
    if (i === sonIso) { sinif.push("son"); baslik += " · son gün"; }
    if (i === kesIso) { sinif.push("kes"); baslik += " · kesinleşme"; }
    const etiket = d.getDate() === 1 || i === ksToISODate(bas) ? `${d.getDate()}.${d.getMonth() + 1}` : d.getDate();
    hucre.push(`<span class="${sinif.join(" ")}" title="${esc(baslik)}">${etiket}</span>`);
  }
  return `${not}<div class="serit" aria-hidden="true">${hucre.join("")}</div>
  <div class="lejant"><span><i style="background:#fff;border:2px solid var(--murekkep)"></i>başlangıç / son gün</span>
  <span><i style="background:#E9ECEF"></i>hafta sonu</span><span><i style="background:var(--tatil)"></i>resmî tatil / arife</span>
  <span><i style="background:repeating-linear-gradient(45deg,#FFF3C4 0 4px,#fff 4px 8px)"></i>adlî tatil</span>
  <span><i style="background:var(--muhur)"></i>kesinleşme</span></div>`;
}

function kontrolListesi(kontroller) {
  return `<ul class="kontrol">${kontroller.map((k) =>
    `<li class="${k.seviye}">${esc(k.mesaj)}${k.detay && k.detay.length ? `<ul>${k.detay.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ul>`;
}

// Sekmeler
function sekmeleriKur(kok) {
  const dugmeler = $$("[role=tab]", kok);
  dugmeler.forEach((b) => b.addEventListener("click", () => {
    dugmeler.forEach((x) => { x.setAttribute("aria-selected", x === b); $("#" + x.getAttribute("aria-controls")).hidden = x !== b; });
  }));
}
