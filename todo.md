# Yapılacaklar

## İlk Site (Muayene Polikliniği)
- [x] İçerik planını muayene polikliniği odaklı yeniden yazmak (randevu, hizmetler, hasta yolu, sıkça sorulanlar)
- [x] Botanik dekoratif görselleri ve hero arka plan dokusunu üret
- [x] Editorial Botanic Clinic teması için Tailwind/CSS değişkenleri ve fontları kur
- [x] Bileşenler: Header, Hero, Hakkında, Hizmetler, Muayene Süreci, Hasta Deneyimleri, SSS, İletişim & Randevu, Footer
- [x] Mobil uyum kontrolü
- [x] Checkpoint kaydet
- [x] Sonucu kullanıcıya sun
- [x] Kaynak kodu GitHub'a public repo olarak gönder

## Polen Haritası Entegrasyonu (/harita)
- [x] Projeyi web-db-user kapasitesine yükselt (db, server, user)
- [x] Polen reposundan server/pollen.ts ve _core/pollenProxy.ts'i taşı
- [x] env.ts'e GOOGLE_POLLEN_API_KEY ekle
- [x] routers.ts'e pollen router'ı ekle ve _core/index.ts'e tile proxy'sini kaydet
- [x] PollenMap, data/pollen.ts, data/doctor.ts'i sandbox'a kopyala
- [x] /harita rotası için Editorial Botanic temalı Harita.tsx oluştur
- [x] App.tsx'e /harita rotasını kaydet
- [x] Header'a Polen Haritası linkini ekle (mobil + desktop)
- [x] GOOGLE_POLLEN_API_KEY secret'ını talep et ve ayarla
- [x] Pollen router için vitest yaz ve canlı API çağrısını doğrula
- [x] Checkpoint kaydet
- [x] GitHub repoyu güncelle
- [x] Sonucu kullanıcıya sun

## Polen Haritası Güncelleme Senkronu (1:1 Tam Senkron)
- [x] ankara-polen-haritasi reposunun güncel sürümünü çek ve önceki snapshot ile diff al (8 yeni commit)
- [x] Server tarafı: airQuality.ts + airProxy.ts + pollen.ts (plant görselleri) + routers.ts + index.ts kaydı
- [x] Client tarafı: AirQualityCard, PlantSpotlight, güncel PollenMap, data/pollen.ts (audience tabs, plants), data/doctor.ts (whatsapp/instagram/facebook/puanlar)
- [x] /harita sayfasını (Harita.tsx) yeni veri/UI sözleşmesine uyarla (Home.tsx 1:1 import + return-to-home strip)
- [x] index.css'e bg-elegant-grain ve gold-divider utility'lerini ekle
- [x] AirQuality router için vitest yaz ve canlı API çağrısını doğrula (7/7 test pass)
- [x] Manuel /harita kontrolü - canlı veri tüm bileşenlerde çalışıyor
- [x] Checkpoint kaydet (4e516d44)
- [ ] GitHub repoyu güncelle
- [ ] Sonucu kullanıcıya sun
