// Gecikmeli yargı (derdest süre) hesabı.
// TC_MAHKEME_DOSYA_TAKIP core/derdest.py içindeki ekle() ve hesap() fonksiyonlarının tarih kısmının JS karşılığıdır.
// Uyum tools/uyum_testi.py ile doğrulanır. Tarihler ISO (YYYY-AA-GG) metin olarak alınır.

function dIso(s) {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return (d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3]) ? d : null;
}
function dStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// core/derdest.py ekle(d, ay, gun)
function derdestEkle(d, ay, gun = 0) {
  const toplam = d.getFullYear() * 12 + d.getMonth() + ay;
  const y = Math.floor(toplam / 12), m = toplam % 12;
  const sonGun = new Date(y, m + 1, 0).getDate();
  const r = new Date(y, m, Math.min(d.getDate(), sonGun));
  r.setDate(r.getDate() + gun);
  return r;
}

// core/derdest.py hesap() — tarih ve süre kısmı.
// girdi: { ilk, acilis, karar, kapali (bool), esasYili (sayı, isteğe bağlı) }; ref: ISO; ay, gun: sayı
function derdestHesap(girdi, refIso, ay = 36, gun = 0) {
  const ref = dIso(refIso);
  if (!ref) throw new Error("Geçerli bir referans tarihi girin.");
  if (!(ay >= 0 && ay <= 1200 && gun >= 0 && gun <= 366)) throw new Error("Ay 0–1200, gün 0–366 olmalı.");
  const ilk = dIso(girdi.ilk), ac = dIso(girdi.acilis), kar = dIso(girdi.karar);
  const bas = ilk || ac;
  const son = kar ? (kar < ref ? kar : ref) : ref;
  const hata = [];
  const yil = girdi.esasYili ? +girdi.esasYili : null;
  if (!ac && ilk) hata.push("Mevcut esas açılış tarihi eksik");
  if (!bas) hata.push("Açılış tarihi eksik");
  if (yil && ac && ac.getFullYear() !== yil) hata.push("Mevcut açılış yılı esasla uyumsuz");
  if (ilk && ((yil && ilk.getFullYear() > yil) || (ac && ilk > ac))) hata.push("İlk açılış mevcut esastan sonra");
  if (kar && (ac || bas) && kar < (ac || bas)) hata.push("Karar açılıştan önce");
  const acik = kar ? kar > ref : !girdi.kapali;
  const ileride = Boolean((ac && ac > ref) || (bas && bas > ref));
  if (ileride) hata.push("Referans tarihinde açılmamış");
  const aktif = acik && !ileride;
  const esik = bas ? derdestEkle(bas, ay, gun) : null;
  const gec = Boolean(aktif && bas && esik < ref);
  if (girdi.kapali && !kar) hata.push("Kapalı kayıtta karar tarihi yok");
  let sure = "—";
  if (bas && bas <= son) {
    let n = (son.getFullYear() - bas.getFullYear()) * 12 + son.getMonth() - bas.getMonth();
    if (derdestEkle(bas, n) > son) n -= 1;
    const kalanGun = Math.round((son - derdestEkle(bas, n)) / 86400000);
    sure = `${Math.floor(n / 12)} yıl ${n % 12} ay ${kalanGun} gün`;
  }
  return {
    baslangic: bas ? dStr(bas) : "", esik: esik ? dStr(esik) : "",
    aktif, gec, sure, hata,
    gecgun: gec ? Math.max(0, Math.round((ref - esik) / 86400000)) : 0,
    durum: ileride ? "Henüz açılmamış" : !aktif ? "Kararlı" : gec ? "Eşik üstü" : "Derdest",
  };
}
