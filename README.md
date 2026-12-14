# Serdivan Evacuation System

## Proje Hakkında

Serdivan Evacuation System, deprem sonrası afet toplanma alanlarına erişimi desteklemek amacıyla geliştirilmiş Coğrafi Bilgi Sistemleri (CBS) tabanlı bir web uygulamasıdır.

Uygulama, belediyeden elde edilen gerçek afet toplanma alanı verilerini ve OpenStreetMap yol ağını kullanmaktadır. Kullanıcının mevcut konumuna veya harita üzerinden belirlediği başlangıç noktasına göre Dijkstra algoritması ile en yakın erişilebilir toplanma alanına tahliye güzergâhı oluşturmaktadır.

## Projenin Amacı

Deprem sonrasında meydana gelebilecek yol kapanmalarının toplanma alanlarına erişim üzerindeki etkisini değerlendirmek ve değişen ulaşım koşullarına göre alternatif tahliye güzergâhları oluşturmak amaçlanmaktadır.

## Özellikler

- Gerçek afet toplanma alanlarının haritada gösterilmesi
- Tarayıcı üzerinden kullanıcı konumunun alınması
- Harita üzerinden manuel başlangıç konumu seçimi
- Dijkstra algoritması ile en kısa güzergâh hesaplama
- En yakın erişilebilir toplanma alanının belirlenmesi
- Dinamik yol kapatma ve açma simülasyonu
- Kapalı yolları dikkate alan alternatif rota hesaplama
- Yürüme mesafesi ve tahmini varış süresi hesaplama
- İnteraktif WebGIS arayüzü

## Kullanılan Teknolojiler

| Teknoloji | Kullanım Amacı |
|---|---|
| Python | Backend geliştirme |
| Flask | Web sunucusu ve API |
| QGIS | Coğrafi veri hazırlama ve inceleme |
| OpenStreetMap | Yol ağı ve harita verileri |
| OSMnx | Yol ağının elde edilmesi |
| NetworkX | Graf işlemleri ve ağ analizi |
| Dijkstra | En kısa yol hesaplama |
| Leaflet.js | İnteraktif harita |
| GeoJSON | Coğrafi veri formatı |
| GraphML | Yol ağının saklanması |
| HTML, CSS, JavaScript | Web arayüzü |

## Sistemin Çalışma Mantığı

1. OpenStreetMap üzerinden yaya yol ağı elde edilir.
2. Toplanma alanı verileri QGIS ortamında hazırlanır.
3. Kullanıcının başlangıç koordinatları belirlenir.
4. Başlangıç konumuna en yakın yol düğümü bulunur.
5. Dijkstra algoritması ile erişilebilir toplanma alanları değerlendirilir.
6. En kısa güzergâh web haritasında gösterilir.
7. Yol kapanması durumunda ilgili kenarlar graf yapısından çıkarılır.
8. Güzergâh değişen yol ağına göre yeniden hesaplanır.


## Uygulama Ekran Görüntüleri

### Ana Ekran

![Ana ekran](screenshots/main-page.png)

### Tahliye Rotası

![Tahliye rotası](screenshots/route.png)

### Yol Kapanması ve Alternatif Güzergâh

![Alternatif rota](screenshots/alternative-route.png)

### QGIS Veri Katmanları

![QGIS katmanları](screenshots/qgis.png)



## Projenin Farklılığı

Uygulama, standart toplanma alanı sorgulama sistemlerinden farklı olarak yol kapanmalarının ulaşım ağı üzerindeki etkisini simüle etmektedir.

Kapatılan yollar yalnızca harita üzerinde işaretlenmemekte, aynı zamanda algoritmanın kullandığı graf yapısından çıkarılmaktadır. Böylece değişen ulaşım koşullarına göre erişilebilir toplanma alanları yeniden değerlendirilmekte ve alternatif tahliye güzergâhları oluşturulmaktadır.

## Veri Kaynakları

- OpenStreetMap: Yol ağı ve harita altlığı
- Belediye: Afet ve acil durum toplanma alanları
- QGIS: Coğrafi veri düzenleme ve görselleştirme

OpenStreetMap verileri, Open Database License (ODbL) kapsamındadır.

## Kurulum

Projeyi bilgisayarınıza klonlayın:

```bash
git clone https://github.com/KULLANICI_ADI/serdivan-evacuation-system.git
cd serdivan-evacuation-system
```

Python sanal ortamını oluşturun:

```bash
python -m venv .venv
```

Windows üzerinde sanal ortamı etkinleştirin:

```powershell
.\.venv\Scripts\Activate.ps1
```

Gerekli kütüphaneleri yükleyin:

```bash
pip install -r requirements.txt
```

Yol ağı dosyaları mevcut değilse veri hazırlama kodunu çalıştırın:

```bash
python prepare_data.py
```

Uygulamayı başlatın:

```bash
python app.py
```

Tarayıcı üzerinden aşağıdaki adrese erişin:

http://127.0.0.1:5000

## Kullanım

- Konumumu Bul veya Haritadan Konum Seç butonuyla başlangıç noktasını belirleyin.
- En Yakın Erişilebilir Alanı Bul butonuyla tahliye rotası oluşturun.
- Yol Kapatma Modunu Aç butonuyla seçilen yolları kapatın.
- Sistemin yeni ulaşım koşullarına göre güzergâh oluşturmasını gözlemleyin.
- Tüm Yolları Aç butonuyla yol ağını başlangıç durumuna döndürün.

## Sınırlılıklar

- Uygulama belirlenen pilot bölge ile sınırlıdır.
- Yol kapanmaları simülasyon amaçlıdır.
- Tahmini yürüyüş süresi ortalama 4,5 km/sa yürüme hızı üzerinden hesaplanmaktadır.
- Başlangıç ve hedef noktalarının yol düğümlerine bağlantı mesafeleri rota süresine dahil değildir.
- Afet sonrası gerçek yol güvenliği doğrulanmamaktadır.

## Geliştirici

Rana Akyol

Sakarya Üniversitesi – Bilgisayar Mühendisliği

Bilgisayar Mühendisliği Tasarım Projesi

---

Bu proje eğitim amaçlı geliştirilmiş bir CBS karar destek prototipidir. Gerçek afet durumlarında yetkili kurumların yönlendirmeleri esas alınmalıdır.
