// Sitenin kendi yazıları ve kapak çizimleri (özgün SVG).
const KAPAK = {
  nasil: `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kelime kutucuklarından oluşan bir dizi ve olasılık çubukları">
    <rect width="400" height="225" fill="#1F1A45"/>
    <g font-family="Bricolage Grotesque, sans-serif" font-size="15" font-weight="600">
      <rect x="24" y="40" width="74" height="34" rx="4" fill="#ECEBF4"/><text x="61" y="62" text-anchor="middle" fill="#17142E">Bugün</text>
      <rect x="106" y="40" width="74" height="34" rx="4" fill="#ECEBF4"/><text x="143" y="62" text-anchor="middle" fill="#17142E">hava</text>
      <rect x="188" y="40" width="74" height="34" rx="4" fill="#ECEBF4"/><text x="225" y="62" text-anchor="middle" fill="#17142E">çok</text>
      <rect x="270" y="40" width="106" height="34" rx="4" fill="none" stroke="#E8A32B" stroke-width="2" stroke-dasharray="5 4"/><text x="323" y="62" text-anchor="middle" fill="#E8A32B">?</text>
      <text x="270" y="110" fill="#ECEBF4" font-size="13">güzel</text><rect x="318" y="100" width="58" height="12" fill="#E8A32B"/>
      <text x="270" y="138" fill="#ECEBF4" font-size="13">soğuk</text><rect x="318" y="128" width="34" height="12" fill="#8E86E8"/>
      <text x="270" y="166" fill="#ECEBF4" font-size="13">sıcak</text><rect x="318" y="156" width="26" height="12" fill="#8E86E8"/>
      <text x="270" y="194" fill="#ECEBF4" font-size="13">mavi</text><rect x="318" y="184" width="6" height="12" fill="#8E86E8"/>
    </g>
    <path d="M60 90 C 60 160, 220 120, 260 150" stroke="#8E86E8" stroke-width="2" fill="none"/>
    <circle cx="60" cy="90" r="4" fill="#8E86E8"/><circle cx="260" cy="150" r="4" fill="#E8A32B"/>
  </svg>`,
  sozluk: `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Harflerden oluşan bir sözlük düzeni">
    <rect width="400" height="225" fill="#E8A32B"/>
    <g font-family="Bricolage Grotesque, sans-serif" font-weight="800" fill="#17142E">
      <text x="26" y="118" font-size="96">A</text><text x="104" y="118" font-size="96" opacity=".25">B</text>
      <text x="26" y="206" font-size="96" opacity=".25">L</text><text x="104" y="206" font-size="96">M</text>
    </g>
    <g fill="#17142E"><rect x="226" y="44" width="150" height="10" rx="2"/><rect x="226" y="64" width="110" height="6" rx="2" opacity=".55"/>
      <rect x="226" y="78" width="130" height="6" rx="2" opacity=".55"/><rect x="226" y="112" width="120" height="10" rx="2"/>
      <rect x="226" y="132" width="146" height="6" rx="2" opacity=".55"/><rect x="226" y="146" width="96" height="6" rx="2" opacity=".55"/>
      <rect x="226" y="180" width="140" height="10" rx="2"/></g>
  </svg>`,
  guvenli: `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bir kalkan ve içinde onay işareti">
    <rect width="400" height="225" fill="#DCD9F0"/>
    <g opacity=".5" stroke="#4B3FD9" stroke-width="1.5" fill="none">
      <circle cx="200" cy="112" r="96"/><circle cx="200" cy="112" r="70"/></g>
    <path d="M200 40 L256 62 V112 C256 148 232 170 200 184 C168 170 144 148 144 112 V62 Z" fill="#17142E"/>
    <path d="M176 112 l17 17 l33 -36" stroke="#E8A32B" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  istem: `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="İki konuşma balonu: kısa bir soru ve ayrıntılı bir istem">
    <rect width="400" height="225" fill="#4B3FD9"/>
    <path d="M30 40 h120 a10 10 0 0 1 10 10 v30 a10 10 0 0 1 -10 10 h-90 l-18 16 v-16 h-12 a10 10 0 0 1 -10 -10 v-30 a10 10 0 0 1 10 -10z" fill="#ECEBF4" opacity=".55"/>
    <rect x="44" y="58" width="80" height="8" rx="2" fill="#4B3FD9"/>
    <path d="M150 104 h220 a10 10 0 0 1 10 10 v70 a10 10 0 0 1 -10 10 h-12 v16 l-18 -16 h-190 a10 10 0 0 1 -10 -10 v-70 a10 10 0 0 1 10 -10z" fill="#ECEBF4"/>
    <g fill="#17142E"><rect x="164" y="120" width="54" height="8" rx="2" fill="#E8A32B"/><rect x="226" y="120" width="130" height="8" rx="2"/>
      <rect x="164" y="138" width="190" height="8" rx="2"/><rect x="164" y="156" width="40" height="8" rx="2" fill="#E8A32B"/>
      <rect x="212" y="156" width="120" height="8" rx="2"/><rect x="164" y="174" width="150" height="8" rx="2"/></g>
  </svg>`,
};

const YAZILAR = [
  { yol: "yazilar/yapay-zeka-nasil-calisir.html", baslik: "Yapay zekâ nasıl çalışır?", kapak: "nasil", sure: "7 dk",
    ozet: "Sohbet botlarının arkasındaki fikir: bir sonraki kelimeyi tahmin etmek. Kendiniz deneyin." },
  { yol: "yazilar/istem-yazma-rehberi.html", baslik: "İyi bir istem nasıl yazılır?", kapak: "istem", sure: "6 dk",
    ozet: "Rol, bağlam, görev ve biçim: yapay zekâdan işe yarar yanıt almanın dört parçası, örneklerle." },
  { yol: "yazilar/guvenli-kullanim.html", baslik: "Yapay zekâyı güvenle kullanmak", kapak: "guvenli", sure: "5 dk",
    ozet: "Uydurma yanıtlar, kişisel veriler ve kaynak kontrolü: günlük kullanımda dikkat edilecekler." },
  { yol: "yazilar/yapay-zeka-sozlugu.html", baslik: "Yapay zekâ sözlüğü", kapak: "sozluk", sure: "8 dk",
    ozet: "Token’dan ince ayara, haberlerde sık geçen 24 terimin sade Türkçe karşılığı." },
];

function yaziKarti(y) {
  return `<a class="yazi-kart" href="${KOK}${y.yol}">${KAPAK[y.kapak]}<div><h3>${y.baslik}</h3><p>${y.ozet}</p>
    <div class="kunye"><span>${y.sure} okuma</span></div></div></a>`;
}
