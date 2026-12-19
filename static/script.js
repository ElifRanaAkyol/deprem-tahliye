// haritayı belirtilen koordinatlar içerisinde oluşturuyoruz
//leaflet kütüphanesidir. id=map olan html alanını bulur ve orada harita oluşturur
const map = L.map("map").setView(
    [40.771, 30.363],
    14//yakınlaştırma seviyesi
);

//osm altlığı
L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        maxZoom: 19,
        attribution: "© OpenStreetMap contributors"
    }
).addTo(map);



let position = null;
let selectedTargetIndex = null;
let userMarker = null;
let targetMarker = null;
let roadsLayer = null;
let areasLayer = null;
let mode = null;
let requestVersion = 0;

// Kapali yollarin ID bilgileri
const closed = new Set(); //set ile aynı değerin birden fazla alınamadığı veri yapısıdır
//closed.add(id) ile yolu kapatırız. closed.delete(id) ile silebiliriz vs. set bunu sağlar

//JV ile html elemanlarına erişim. 
const locateButton = document.getElementById("locate");//artık locatebutton üzerinden kontrol yapabiliriz
const pickButton = document.getElementById("pick");
const routeButton = document.getElementById("route");
const closeButton = document.getElementById("closeMode");
const resetButton = document.getElementById("reset");

const resultBox = document.getElementById("result");
const countBox = document.getElementById("count");


//rota katmanını tnaımlıyorux
const routeLayer = L.geoJSON(null, {
    interactive: false,
    style: {
        color: "#176bea",
        weight: 6,
        opacity: 0.9
    }
}).addTo(map);



function roadStyle(feature) {

    //yolun id değerini alarak metine çeviriyoruz
    const id = String(feature.properties.edge_id);

    if (closed.has(id)) {

        return {
            color: "#dc2626",
            weight: 5,
            opacity: 1,
            dashArray: "7 5"
        };

    }

    return {
        color: "#64748b",
        weight: 3,
        opacity: 0.6
    };

}



function clearRoute() {

    //her yeni rota işleminde arttırıyoruz
    // en güncel numara:requestVersion
    // fonksiyon çalışırkenki numara: currentRequest
    //yani her rota oluşturma bir version numarasına sahip ve eğer eşitlik yoksa işlem iptal edilir
    requestVersion++;

    routeLayer.clearLayers();

    if (targetMarker) {
        //rotaddaki tümçizgileri siler
        map.removeLayer(targetMarker);
        targetMarker = null;
    }

}



function setMode(newMode) {

    mode = newMode;

    //html elemanını CSS sınıfına ekleyip kaldırmayı sağlar
    pickButton.classList.toggle(
        "active",
        mode === "pick"
    );

    closeButton.classList.toggle(
        "active",
        mode === "close"
    );

    closeButton.textContent =
        mode === "close"
            ? "Yol Kapatma Modunu Kapat"
            : "Yol Kapatma Modunu Aç";

    map.getContainer().style.cursor =
        mode ? "crosshair" : "";

}



function updateClosedCount() {

    countBox.textContent =
        `Kapalı yol: ${closed.size}`;

}



async function loadRoads() {

    try {
        //flask sunucusundan veriler alınır
        const response = await fetch(
            "/data/yollar.geojson"
        );

        if (!response.ok) {
            throw new Error("Yol verisi alınamadı.");
        }

        const data = await response.json();

        //gelen yol verileri layer a eklenir
        roadsLayer = L.geoJSON(data, {

            style: roadStyle,

            onEachFeature: function(feature, layer) {

                layer.on("click", function(e) {
                    //yol kapatma modu kapalıysa return
                    if (mode !== "close") {
                        return;
                    }

                    L.DomEvent.stopPropagation(
                        e.originalEvent
                    );

                    const id = String(
                        feature.properties.edge_id
                    );

                    // yol kapaliysa ac
                    if (closed.has(id)) {

                        closed.delete(id);

                    } else {

                        // yol aciksa kapat
                        closed.add(id);

                    }

                    layer.setStyle(
                        roadStyle(feature)
                    );

                    updateClosedCount();

                    // baslangic konumu varsa
                    // rotayi yeniden hesapla
                    if (position) {

                        calculateRoute();

                    }

                });

            }

        }).addTo(map);

        routeLayer.bringToFront();

    } catch (error) {

        console.error(error);

        resultBox.textContent =
            "Yol verileri yüklenemedi.";

    }

}

//tahliye yerinin ismi bulunur
function getAreaName(properties = {}) {

    return properties.name
        || properties.Name
        || properties.NAME
        || properties.ad
        || properties.AD
        || properties.alan_adi
        || properties.ALAN_ADI
        || "Afet Toplanma Alanı";

}


//toplanma alanı yüklenir
async function loadAssemblyAreas() {

    try {

        const response = await fetch(
            "/data/toplanma_alanlari.geojson"
        );

        if (!response.ok) {
            throw new Error(
                "Toplanma alanları alınamadı."
            );
        }

        const data = await response.json();

        areasLayer = L.geoJSON(data, {

            pointToLayer: function(feature, latlng) {

                return L.circleMarker(latlng, {

                    radius: 8,
                    fillColor: "#16a34a",
                    color: "#ffffff",
                    weight: 2,
                    opacity: 1,
                    fillOpacity: 0.95

                });

            },

            onEachFeature: function(feature, layer) {

                const name = getAreaName(
                    feature.properties
                );

                const popup = document.createElement("div");

                const title = document.createElement("strong");
                title.textContent = name;

                const description = document.createElement("p");
                description.textContent =
                    "Afet ve Acil Durum Toplanma Alanı";

                popup.appendChild(title);
                popup.appendChild(description);

                layer.bindPopup(popup);
                // Toplanma alanina tiklaninca rota olustur
                layer.on("click", function(e) {

                    // manuel konum secme veya yol kapatma modunda hedef secme islemi yapilmaz
                    if (mode !== null) {
                        return;
                    }

                    L.DomEvent.stopPropagation(e.originalEvent);

                    // secilen alanin geojson'daki sira numarasini bul
                    const targetIndex = data.features.indexOf(feature);

                    if (targetIndex === -1) {
                        return;
                    }

                    selectedTargetIndex = targetIndex;

                    // baslangic konumu zaten varsa rota olustur
                    if (position) {

                        calculateRoute();

                    } else {

                        // Konum yoksa otomatik GPS konumu al
                        locateAndRoute(targetIndex);

                    }

                });

            }

        }).addTo(map);

    } catch (error) {

        console.error(error);

        resultBox.textContent =
            "Toplanma alanları yüklenemedi.";

    }

}



function setPosition(lat, lon) {

    selectedTargetIndex = null;

    clearRoute();

    position = {
        lat: lat,
        lon: lon
    };

    // eski konum isaretcisini sil
    if (userMarker) {

        map.removeLayer(userMarker);

    }

    // Yeni konumu mavi renkle goster
    userMarker = L.circleMarker(
        [lat, lon],
        {
            radius: 9,
            color: "#ffffff",
            fillColor: "#2563eb",
            fillOpacity: 1,
            weight: 3
        }
    ).addTo(map);

    userMarker.bindPopup(
        "Başlangıç konumunuz"
    ).openPopup();

    map.setView([lat, lon], 16);

    setMode(null);

    resultBox.textContent =
        "Başlangıç konumu belirlendi.\n" +
        `Enlem: ${lat.toFixed(6)}\n` +
        `Boylam: ${lon.toFixed(6)}\n\n` +
        "Rota oluşturabilirsiniz.";
        
    
    if (window.innerWidth <= 700) {
        setPanelCollapsed(false);
    }

}



function locateAndRoute(targetIndex) {

    if (!navigator.geolocation) {

        resultBox.textContent =
            "Tarayıcınız konum tespitini desteklemiyor.";

        return;

    }

    setMode(null);

    clearRoute();
    
    const locationRequest = requestVersion;

    resultBox.textContent =
        "Konumunuz belirleniyor...";

    navigator.geolocation.getCurrentPosition(

        function(location) {

            // Kullanici bu sirada baska bir konum
            // sectiyse eski istegi kullanma
            //yani her rota oluşturma bir version numarasına sahip ve eğer eşitlik yoksa işlem iptal edilir
            //rota oluşturma pythona gönderirken asenkron oluşabileceğinden kullanılır
            //böylece eski istekler güzergah üzerine yansımaz
            if (locationRequest !== requestVersion) {
                return;
            }

            setPosition(
                location.coords.latitude,
                location.coords.longitude
            );

            selectedTargetIndex = targetIndex;

            // Konum alindiktan sonra rota olustur
            calculateRoute();

        },

        function(error) {

            if (locationRequest !== requestVersion) {
                return;
            }

            console.error(error);

            resultBox.textContent =
                "Konum alınamadı. " +
                "Haritadan başlangıç konumu seçebilirsiniz.";

        },

        {
            enableHighAccuracy: true,
            timeout: 20000,
            maximumAge: 0
        }

    );

}


// ==========================================
// 13. GPS ILE KONUM ALMA
// ==========================================

locateButton.addEventListener(
    "click",
    function() {

        if (!navigator.geolocation) {

            resultBox.textContent =
                "Tarayıcınız konum tespitini desteklemiyor.";

            return;

        }

        setMode(null);

        resultBox.textContent =
            "Konumunuz belirleniyor...";

        navigator.geolocation.getCurrentPosition(

            function(location) {

                setPosition(
                    location.coords.latitude,
                    location.coords.longitude
                );

            },

            function(error) {

                console.error(error);

                resultBox.textContent =
                    "Konum alınamadı. " +
                    "Haritadan konum seçebilirsiniz.";

            },

            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }

        );

    }
);


// manuel konum seçme
pickButton.addEventListener(
    "click",
    function() {

        setMode(
            mode === "pick" ? null : "pick"
        );

        if (mode === "pick") {

            resultBox.textContent =
                "Başlangıç noktanızı haritadan seçin.";

            if (window.innerWidth <= 700) {

                setPanelCollapsed(true);

            }

        }

    }
);


map.on("click", function(e) {

    if (mode === "pick") {

        const lat = e.latlng.lat;
        const lon = e.latlng.lng;

        setPosition(lat, lon);
        calculateRoute();

    }

});



async function calculateRoute() {

    if (!position) {

        resultBox.textContent =
            "Önce başlangıç konumunuzu seçin.";

        return;

    }

    clearRoute();

    const currentRequest = requestVersion;

    resultBox.textContent =
        "En uygun güzergâh hesaplanıyor...";

    try {

        const response = await fetch(
            "/api/route",
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    lat: position.lat,
                    lon: position.lon,
                    closed: [...closed],

                    target_index: selectedTargetIndex

                })

            }
        );

        const data = await response.json();

        // daha yeni bir istek varsa eski sonucu kullanma
        if (currentRequest !== requestVersion) {
            return;
        }

        if (!response.ok) {

            throw new Error(
                data.error || "Rota hesaplanamadı."
            );

        }

        // yeni rotayi haritaya ekler
        routeLayer.addData(data.route);

        routeLayer.bringToFront();

        // dedef toplanma alaninin koordinatlari
        const coordinates =
            data.area.geometry.coordinates;

        const lon = coordinates[0];
        const lat = coordinates[1];

        const areaName = getAreaName(
            data.area.properties
        );

        // hedef yeşille işaretlenri
        targetMarker = L.circleMarker(
            [lat, lon],
            {
                radius: 12,
                color: "#ffffff",
                fillColor: "#15803d",
                fillOpacity: 1,
                weight: 3
            }
        ).addTo(map);

        const popup = document.createElement("div");

        popup.className = "area-popup";

        // toplanma alani adi
        const title = document.createElement("strong");

        title.textContent = areaName;

        //toplanma alanı açıklaması
        const description = document.createElement("p");

        description.textContent =
            selectedTargetIndex === null

            ? "Önerilen toplanma alanı"

            : "Seçilen toplanma alanı";

        // varış süresi
        const arrivalLabel = document.createElement("div");

        arrivalLabel.className = "popup-label";

        arrivalLabel.textContent = "Tahmini varış süresi";

        
        const arrivalTime = document.createElement("div");

        arrivalTime.className = "popup-time";

        arrivalTime.textContent =
            data.minutes + " dakika";

        // mesafe
        const walkingDistance = document.createElement("div");

        walkingDistance.className = "popup-distance";

        walkingDistance.textContent =
            "Yürüme mesafesi: " +

            (
                data.distance >= 1000

                ? (data.distance / 1000).toFixed(2) + " km"

                : data.distance + " m"
            );

        // popup
        popup.appendChild(title);
        popup.appendChild(description);
        popup.appendChild(arrivalLabel);
        popup.appendChild(arrivalTime);
        popup.appendChild(walkingDistance);

        
        targetMarker.bindPopup(popup);

        // hartia rotaya göre yakınlaştırılır
        const bounds = L.latLngBounds([
            [position.lat, position.lon],
            [lat, lon]
        ]);

        if (routeLayer.getBounds().isValid()) {
            bounds.extend(routeLayer.getBounds());
        }

        map.fitBounds(
            bounds,
            {
                padding: [40, 40],
                maxZoom: 17
            }
        );

        // mobil cihazda oanel oto kapatılır
        if (window.innerWidth <= 700) {

            setPanelCollapsed(true);

            map.invalidateSize({
                pan: false
            });

            map.fitBounds(bounds, {
                padding: [40, 40],
                maxZoom: 17
            });

        }

        targetMarker.openPopup();

        // Mesafe bilgisini bicimlendir
        const distance = data.distance >= 1000

            ? (data.distance / 1000).toFixed(2) + " km"

            : data.distance + " m";

        // Rota sonucunu goster
        resultBox.textContent =

            `Toplanma alanı: ${areaName}\n\n` +

            `Yürüme mesafesi: ${distance}\n` +

            `Tahmini süre: ${data.minutes} dakika\n` +

            `Kapalı yol sayısı: ${closed.size}\n` +

            `Yola bağlantı mesafesi: ${data.snap_distance} m\n\n` +

            (
                closed.size > 0

                ? "Kapalı yollar dikkate alınarak rota oluşturuldu."

                : "En kısa erişilebilir güzergâh oluşturuldu."
            );

    } catch (error) {

        if (currentRequest !== requestVersion) {
            return;
        }

        console.error(error);

        resultBox.textContent =
            "Rota oluşturulamadı: " + error.message;

    }

}



routeButton.addEventListener(
    "click",
    function() {

        setMode(null);

        // Ozel hedef secimini kaldir
        selectedTargetIndex = null;

        calculateRoute();

    }
);


//yol kapatma modu fonksiyonu
closeButton.addEventListener(
    "click",
    function() {

        setMode(
            mode === "close" ? null : "close"
        );

        if (mode === "close") {

            resultBox.textContent =
                "Kapatmak istediğiniz yola tıklayın. " +
                "Kapalı yola tekrar tıklarsanız yol açılır.";

        }

    }
);


//kapalı yolları açar
resetButton.addEventListener(
    "click",
    function() {

        closed.clear();

        if (roadsLayer) {

            roadsLayer.eachLayer(
                function(layer) {

                    layer.setStyle(
                        roadStyle(layer.feature)
                    );

                }
            );

        }

        updateClosedCount();

        setMode(null);

        if (position) {

            calculateRoute();

        } else {

            resultBox.textContent =
                "Bütün yollar açıldı.";

        }

    }
);


//bilgilendirme kutusu lejant
const legend = L.control({
    position: "bottomright"
});

legend.onAdd = function() {

    const div = L.DomUtil.create(
        "div",
        "map-legend"
    );

    div.innerHTML = `
        <strong>Harita Açıklamaları</strong>

        <div>
            <span style="background:#2563eb"></span>
            Kullanıcı konumu
        </div>

        <div>
            <span style="background:#16a34a"></span>
            Toplanma alanı
        </div>

        <div>
            <span style="background:#176bea"></span>
            Tahliye rotası
        </div>

        <div>
            <span style="background:#dc2626"></span>
            Kapalı yol
        </div>

        <div>
            <span style="background:#64748b"></span>
            Açık yol
        </div>
    `;

    L.DomEvent.disableClickPropagation(div);

    return div;

};

//mobilde panel açma kapama
const togglePanelButton =
    document.getElementById("togglePanel");

const controlPanel =
    document.getElementById("controlPanel");

const panelArrow =
    document.getElementById("panelArrow");


function setPanelCollapsed(collapsed) {

    if (!controlPanel || !togglePanelButton || !panelArrow) {
        console.error("Panel elemanları bulunamadı.");
        return;
    }

    controlPanel.classList.toggle(
        "collapsed",
        collapsed
    );

    panelArrow.textContent =
        collapsed ? "▼" : "▲";

    togglePanelButton.setAttribute(
        "aria-expanded",
        String(!collapsed)
    );

    requestAnimationFrame(function() {

        map.invalidateSize({
            pan: false
        });

    });

}


if (togglePanelButton && controlPanel) {

    togglePanelButton.addEventListener(
        "click",
        function() {

            const collapsed =
                controlPanel.classList.contains(
                    "collapsed"
                );

            setPanelCollapsed(!collapsed);

        }
    );

}

legend.addTo(map);


// başlatma
async function initialize() {

    await loadRoads();

    await loadAssemblyAreas();

    updateClosedCount();

}

initialize();