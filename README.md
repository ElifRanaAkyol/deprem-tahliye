# Serdivan Tahliye Sistemi

### CBS Tabanlı Deprem Sonrası Dinamik Tahliye Rotası ve Toplanma Alanı Belirleme Sistemi

## Proje Hakkında

Serdivan Evacuation System, deprem sonrasında afet toplanma alanlarına erişimi desteklemek amacıyla geliştirilmiş Coğrafi Bilgi Sistemleri (CBS) tabanlı bir web uygulamasıdır.

Sistem, belediyeden elde edilen gerçek afet toplanma alanı verilerini ve OpenStreetMap yol ağını kullanmaktadır. Kullanıcının mevcut konumuna veya harita üzerinden belirlediği başlangıç noktasına göre Dijkstra algoritması ile en uygun yaya tahliye güzergâhını hesaplamaktadır.

Kullanıcı, en yakın erişilebilir toplanma alanına otomatik olarak yönlendirilebildiği gibi harita üzerinden istediği toplanma alanını seçerek de güzergâh oluşturabilmektedir.

## Projenin Amacı

Deprem sonrasında meydana gelebilecek yol kapanmalarının afet toplanma alanlarına erişim üzerindeki etkisini değerlendirmek ve değişen ulaşım koşullarına göre dinamik tahliye güzergâhları oluşturmaktır.

## Özellikler

### Konum ve Harita İşlemleri

- Gerçek afet toplanma alanlarının harita üzerinde gösterilmesi
- GPS ve tarayıcı konum servisleri üzerinden kullanıcı konumunun belirlenmesi
- Harita üzerinden manuel başlangıç konumu seçimi
- İnteraktif WebGIS arayüzü
- Harita lejantı ve bilgilendirme kutuları

### Akıllı Güzergâh Hesaplama

- Dijkstra algoritması ile en kısa yaya güzergâhının hesaplanması
- En yakın erişilebilir toplanma alanının otomatik belirlenmesi
- Kullanıcının istediği toplanma alanını haritadan seçebilmesi
- Toplanma alanına tıklandığında otomatik rota oluşturulması
- Başlangıç konumu belirlenmemişse otomatik konum tespiti
- Tahmini varış süresi ve yürüme mesafesi hesaplama
- Rota sonuçlarının harita üzerindeki popup içerisinde gösterilmesi

### Dinamik Yol Kapanma Simülasyonu

- Harita üzerinden yolların kapatılması ve yeniden açılması
- Kapalı yolların graf yapısından dinamik olarak çıkarılması
- Alternatif tahliye güzergâhlarının hesaplanması
- Seçilen hedefe erişim durumunun yeniden değerlendirilmesi
- Erişilebilir güzergâh bulunamadığında kullanıcıya bilgi verilmesi
- Bütün yolların başlangıç durumuna döndürülmesi

## Projenin Farklılığı

Standart toplanma alanı sorgulama uygulamaları genellikle kullanıcının konumuna yakın afet toplanma alanlarını göstermeye odaklanmaktadır.

Bu sistem ise yol kapanma senaryolarını dikkate alarak ulaşım ağının erişilebilirliğini dinamik biçimde değerlendirmektedir.

Kapatılan yollar yalnızca harita üzerinde görsel olarak işaretlenmemekte, aynı zamanda Dijkstra algoritmasının kullandığı graf yapısından çıkarılmaktadır. Böylece sistem, değişen ulaşım koşullarına göre alternatif güzergâhlar hesaplayabilmektedir.

Ayrıca kullanıcıya otomatik hedef belirleme ve manuel hedef seçimi olmak üzere iki farklı tahliye planlama yöntemi sunulmaktadır.

## Kullanılan Teknolojiler

| Teknoloji | Kullanım Amacı |
|---|---|
| Python | Backend geliştirme |
| Flask | Web sunucusu ve REST API |
| QGIS | Coğrafi veri hazırlama ve düzenleme |
| OpenStreetMap | Yol ağı ve harita verileri |
| OSMnx | Yaya yol ağının elde edilmesi |
| NetworkX | Graf işlemleri ve ağ analizi |
| Dijkstra | En kısa yol hesaplama |
| Leaflet.js | İnteraktif web haritası |
| Geolocation API | Kullanıcı konumunun belirlenmesi |
| GeoJSON | Coğrafi veri aktarımı |
| GraphML | Yol ağı grafının saklanması |
| HTML | Web arayüzü |
| CSS | Arayüz tasarımı |
| JavaScript | Harita etkileşimleri ve API iletişimi |

## Sistem Mimarisi

Sistem, üç temel bileşenden oluşmaktadır:

**Veri katmanı:** OpenStreetMap yol ağı ve belediye toplanma alanı verileri QGIS ortamında hazırlanmakta, GeoJSON ve GraphML formatlarında saklanmaktadır.

**Backend:** Python, Flask, OSMnx ve NetworkX kullanılarak mekânsal ağ analizi ve Dijkstra tabanlı güzergâh hesaplama işlemleri gerçekleştirilmektedir.

**Frontend:** Leaflet.js, HTML, CSS ve JavaScript kullanılarak kullanıcı etkileşimleri, harita görselleştirmeleri ve rota sonuçları sunulmaktadır.

## Sistemin Çalışma Mantığı

1. OpenStreetMap üzerinden yaya yol ağı elde edilir.
2. Gerçek afet toplanma alanı verileri QGIS ortamında hazırlanır.
3. Kullanıcının başlangıç koordinatları belirlenir.
4. Başlangıç konumu en yakın yol düğümüyle eşleştirilir.
5. Kullanıcının seçtiği hedef veya en yakın erişilebilir toplanma alanı belirlenir.
6. Dijkstra algoritması ile güzergâh hesaplanır.
7. Rota, mesafe ve tahmini varış süresi web haritasında gösterilir.
8. Yol kapanması durumunda ilgili kenarlar graf yapısından çıkarılır.
9. Değişen ulaşım koşullarına göre yeni güzergâh hesaplanır.

## API Uç Noktaları

| Metot | Endpoint | Açıklama |
|---|---|---|
| GET | / | Ana web uygulaması |
| GET | /data/yollar.geojson | Yol ağı verileri |
| GET | /data/toplanma_alanlari.geojson | Afet toplanma alanları |
| POST | /api/route | Dinamik güzergâh hesaplama |

### Rota Hesaplama Parametreleri

- `lat`: Kullanıcının enlem bilgisi
- `lon`: Kullanıcının boylam bilgisi
- `closed`: Kapalı yol ID'lerinin listesi
- `target_index`: Kullanıcı tarafından seçilen toplanma alanının sıra numarası

Hedef parametresi belirtilmediğinde sistem en yakın erişilebilir toplanma alanını otomatik olarak belirlemektedir.

## Proje Dosya Yapısı

```text
serdivan-evacuation-system/
├── app.py
├── routing.py
├── prepare_data.py
├── requirements.txt
├── README.md
├── .gitignore
│
├── data/
│   ├── yol_agi.graphml
│   ├── yollar.geojson
│   └── toplanma_alanlari.geojson
│
├── templates/
│   └── index.html
│
└── static/
    ├── script.js
    └── style.css
```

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

Gerekli Python kütüphanelerini yükleyin:

```bash
pip install -r requirements.txt
```

Yol ağı dosyaları mevcut değilse veri hazırlama kodunu çalıştırın:

```bash
python prepare_data.py
```

Gerçek toplanma alanı verilerinin `data/toplanma_alanlari.geojson` dosyasında bulunduğundan emin olun.

Uygulamayı başlatın:

```bash
python app.py
```

Tarayıcı üzerinden uygulamaya erişin:

http://127.0.0.1:5000

## Kullanım

### Otomatik Tahliye Rotası

Konumumu Bul butonuna basarak konumunuzu belirleyin veya Haritadan Konum Seç özelliğini kullanın. Ardından En Yakın Erişilebilir Alanı Bul butonuyla güzergâh oluşturun.

### Manuel Hedef Seçimi

Harita üzerindeki yeşil toplanma alanlarından herhangi birine tıklayın. Sistem, mevcut başlangıç konumunuzdan seçilen alana otomatik olarak güzergâh oluşturacaktır.

Başlangıç konumu henüz belirlenmemişse tarayıcı üzerinden konum izni istenecektir.

### Yol Kapanma Simülasyonu

Yol Kapatma Modunu Aç butonuna basın ve harita üzerinden kapatmak istediğiniz yolları seçin. Sistem, kapalı yolları dikkate alarak yeni bir güzergâh hesaplayacaktır.

Tüm Yolları Aç butonuyla simülasyonu sıfırlayabilirsiniz.

## Veri Kaynakları

- OpenStreetMap: Yol ağı ve harita altlığı
- Belediye: Gerçek afet ve acil durum toplanma alanları
- QGIS: Coğrafi veri hazırlama ve düzenleme

OpenStreetMap verileri Open Database License (ODbL) kapsamındadır.

© OpenStreetMap contributors

## Sınırlılıklar

- Uygulama belirlenen pilot çalışma bölgesi ile sınırlıdır.
- Yol kapanmaları simülasyon amaçlıdır.
- Tahmini varış süresi ortalama 4,5 km/sa yürüme hızı üzerinden hesaplanmaktadır.
- Yol ağı ile başlangıç ve hedef noktaları arasındaki bağlantı mesafeleri tahmini yürüyüş süresine dahil değildir.
- Konum doğruluğu kullanılan cihaz ve tarayıcıya bağlıdır.
- Gerçek zamanlı afet hasar verisi kullanılmamaktadır.
- Hesaplanan güzergâhların afet sonrasındaki güvenliği doğrulanmamıştır.

## Gelecekte Yapılabilecek Geliştirmeler

- Canlı GPS destekli navigasyon
- Birden fazla alternatif toplanma alanının karşılaştırılması
- Bölgesel hasar ve tampon bölge analizi
- Risk ağırlıklı güzergâh hesaplama
- Toplanma alanı kapasite analizi
- Çevrimdışı harita desteği

## Geliştirici

**Rana Akyol**

Sakarya Üniversitesi – Bilgisayar Mühendisliği

Tasarım Projesi

---

Bu uygulama eğitim ve araştırma amacıyla geliştirilmiş bir CBS karar destek prototipidir. Gerçek afet durumlarında yetkili kurumların yönlendirmeleri esas alınmalıdır.
