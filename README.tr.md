<div align="center">

<img src="docs/assets/banner.svg" alt="OpenGlide — tüm oyuncu mouse'ları için tek kontrol paneli" width="100%" />

<br />
<br />

**Oyuncu mouse'ları için açık kaynaklı, tarayıcı tabanlı kontrol paneli.**<br />
DPI, polling rate ve sensör ayarlarını WebHID ile değiştir — şişkin üretici yazılımı yok, hesap yok, telemetri yok.

<br />

[![Canlı demo](https://img.shields.io/badge/▶_canlı_demo-cankaragoz11.github.io%2Fopenglide-5dde89?style=for-the-badge&labelColor=0d0f11)](https://cankaragoz11.github.io/openglide/)

[![Lisans: AGPL-3.0](https://img.shields.io/badge/lisans-AGPL--3.0-a78bfa?style=flat-square&labelColor=0d0f11)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-67d8ff?style=flat-square&logo=typescript&logoColor=white&labelColor=0d0f11)](https://www.typescriptlang.org/)
[![WebHID](https://img.shields.io/badge/API-WebHID-f5b454?style=flat-square&labelColor=0d0f11)](https://developer.mozilla.org/docs/Web/API/WebHID_API)

[English](README.md) · [**Canlı demo**](https://cankaragoz11.github.io/openglide/) · [Mouse'unu ekle](docs/ADDING_A_DRIVER.md) · [Yol haritası](docs/ROADMAP.md)

</div>

<br />

<p align="center">
  <img src="docs/screenshots/tr-buttons.png" alt="Türkçe arayüz — tuş atamaları" width="92%" />
</p>

## ✨ Neler yapabilir?

| | |
| --- | --- |
| 🎯 **Performans** | 5 renkli DPI kademesi, 8 kHz'e kadar polling rate, önizleme ve tek tıkla uygula (veya otomatik uygula). |
| 🔬 **Sensör** | Lift-off mesafesi, açı düzeltme, ripple control, motion sync, debounce, uyku süresi. |
| 🖱️ **Tuşlar ve RGB** | Etkileşimli mouse çiziminde tuşa tıkla, yeniden ata. Canlı aydınlatma önizlemesi. |
| 🧪 **Donanım testleri** | Gerçek polling rate grafiği, çift tıklama arıza testi, açı düzeltme (angle snapping) testi, tekerlek testi, ham girdi ile DPI ölçer. Her mouse ile çalışır. |
| ⬇️ **Sürücü merkezi** | 27 markanın doğrulanmış resmi sürücü bağlantıları (Logitech, Razer, SteelSeries, Rampage, Everest…). |
| 🔒 **Gizlilik** | Her şey tarayıcında çalışır. Ayarları JSON olarak dışa/içe aktar. Koyu/açık tema, Türkçe/İngilizce. |

## 🚀 Başlarken

**Online:** [cankaragoz11.github.io/openglide](https://cankaragoz11.github.io/openglide/) adresini Chrome, Edge veya Opera ile aç → mouse'u tak → **Mouse bağla**.
Mouse'un yanında değil mi? **Mouse olmadan dene** ile sanal mouse'la tüm ekranları gez.

**Kendi bilgisayarında:**

```bash
git clone https://github.com/cankaragoz11/openglide.git
cd openglide
npm install
npm run dev        # http://localhost:5173
```

## 🖱️ Desteklenen cihazlar

**65'ten fazla marka** — [OpenMouse](https://github.com/OpenMouse-Project/mouse-protocol) protokol sürücüleri sayesinde:

| Markalar | Ayarlar | Tuş atama |
| --- | --- | :---: |
| Razer · Pulsar · Lamzu · VGN · G-Wolves · Attack Shark · MCHOSE · Incott · Dareu · K-snake · Teevolution | DPI / kademeler · polling · lift-off · sensör | ✅ |
| ATK (A9 / A9 Plus, X1, F1, R1) · Endgame Gear | DPI kademeleri · 8 kHz'e kadar polling · lift-off · motion sync · ripple · açı düzeltme · debounce · uyku | 👁 salt okunur |
| Logitech · SteelSeries · Corsair · HyperX · Glorious · ASUS ROG · Keychron · Finalmouse · WLMouse · VXE · Redragon · Fantech ve diğerleri | DPI · polling · lift-off ve modele göre fazlası | — |
| 8BitDo · A4Tech · AJAZZ · AULA · Angry Miao · Bloody · Cooler Master · HUAWEI · ROCCAT · Rapoo · Thermaltake · Xiaomi ve diğerleri (0.2'de yeni) | Modele göre, bağlanınca sürücüden okunur | — |
| Amkette XS Flow alıcısı `32c2:0066` (T-Wolf X8 gibi farklı markalı olanlar da) | DPI kademesi, DPI tuşuna basınca canlı takip | 👁 sadece dinleme |
| **Diğer tüm mouse'lar** | Tanılama bilgisi + tüm donanım testleri | — |
| **Sanal** Glide One demo | Tüm özellikler | ✅ |

Mouse'un listede yok mu? Bağla, **Tanılama → Raporu kopyala** de ve [cihaz isteği aç](https://github.com/cankaragoz11/openglide/issues/new?template=device_request.yml). Üretici yazılımının USB kaydı işi çok hızlandırır ([nasıl kaydedilir](docs/CAPTURING_PACKETS.md), İngilizce).

## 🖥️ Masaüstü uygulaması

Protokol kodu (`packages/core`) arayüzden tamamen ayrı yazıldı; aynı sürücüler ileride **Tauri** tabanlı bir masaüstü uygulamasında (sistem tepsisi, oyuna göre profil, otomatik başlatma) kullanılacak. Plan için: [docs/ROADMAP.md](docs/ROADMAP.md).

## 📄 Lisans

[GNU AGPL-3.0-or-later](LICENSE) © 2026 cankaragoz11 ve OpenGlide katkıcıları. OpenGlide, AGPL-3.0-or-later lisanslı `@openmouse/protocol` paketini içerdiği için aynı lisansı kullanır; v0.1.0 ve öncesi MIT ile yayımlanmıştı. Değiştirilmiş bir kopyayı web sitesi olarak çalıştırırsanız, AGPL kullanıcılarınıza kaynak kodu sunmanızı ister. Hiçbir mouse üreticisiyle bağlantılı değildir. Üretici protokollerinin çoğu OpenMouse projesinin `@openmouse/protocol` paketinden gelir — bkz. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
