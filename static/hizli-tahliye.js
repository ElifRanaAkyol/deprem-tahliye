(function () {
    "use strict";

    const result = document.getElementById("result");

    
    const style = document.createElement("style");

    style.textContent = `
        #quickEvacuation {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 4px;
            width: min(240px, calc(100vw - 86px));
            min-height: 64px;
            padding: 13px 10px;
            margin: 0;
            border: 2px solid #991b1b;
            background: #b91c1c;
            color: white;
            border-radius: 10px;
            box-shadow: 0 3px 8px #b91c1c33;
            font-family: Arial, sans-serif;
            font-weight: 800;
            font-size: 16px;
            cursor: pointer;
            text-align: center;
        }

        #quickEvacuation small {
            font-size: 12px;
            font-weight: 500;
        }

        #quickEvacuation:hover {
            background: #991b1b;
        }

        #quickEvacuation:disabled {
            opacity: 0.75;
            cursor: wait;
        }

        .leaflet-control.quick-evacuation-control {
            margin-top: 12px;
            margin-right: 12px;
        }

        @media (max-width: 480px) {
            #quickEvacuation {
                width: min(220px, calc(100vw - 86px));
                min-height: 56px;
                font-size: 14px;
                padding: 9px 8px;
            }

            #quickEvacuation small {
                font-size: 11px;
            }
        }
    `;

    document.head.appendChild(style);

    
    const button = document.createElement("button");

    button.type = "button";
    button.id = "quickEvacuation";

    const label = document.createElement("span");
    label.textContent = "ROTAYI HEMEN BUL";

   

    button.append(label);

    // Butonun haritanın sağ üst köşesine eklenmesi
    const quickControl = L.control({
        position: "topright"
    });

    quickControl.onAdd = function () {

        const container = L.DomUtil.create(
            "div",
            "quick-evacuation-control"
        );

        container.appendChild(button);

        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.disableScrollPropagation(container);

        return container;
    };

    quickControl.addTo(map);

    let runId = 0;
    let pending = false;

    function setBusy(busy, status) {

        pending = busy;
        button.disabled = busy;

        button.setAttribute("aria-busy", String(busy));

        label.textContent =
            status || "HIZLI TAHLİYE ROTASI";
    }

    // Başka bir işlem seçilirse eski GPS isteğini yok say
    function cancelPending() {

        if (!pending) return;

        runId++;

        setBusy(false);
    }

    ["locate", "pick", "route", "closeMode", "reset"]
        .forEach(function (id) {

            document.getElementById(id)
                ?.addEventListener(
                    "click",
                    cancelPending,
                    true
                );
        });

    // hızlı tahliye butonu
    button.addEventListener("click", function () {

        if (pending) return;

        if (!window.isSecureContext ||
            !navigator.geolocation) {

            result.textContent =
                "Konum alınamıyor. HTTPS veya localhost kullanın.";

            return;
        }

        setMode(null);
        clearRoute();

        selectedTargetIndex = null;

        const currentRun = ++runId;
        const currentVersion = requestVersion;

        setBusy(true, "Konum belirleniyor...");

        result.textContent =
            "Güncel konumunuz alınıyor...";

        navigator.geolocation.getCurrentPosition(

            async function (location) {

                if (currentRun !== runId) return;

                if (currentVersion !== requestVersion) {

                    setBusy(false);
                    return;
                }

                const {
                    latitude,
                    longitude,
                    accuracy
                } = location.coords;

                // konum doğruluğunu kontrol et
                if (!Number.isFinite(accuracy) ||
                    accuracy > 100) {

                    result.textContent =
                        "Konum doğruluğu yetersiz. " +
                        "Haritadan konum seçin veya tekrar deneyin.";

                    setBusy(false);
                    return;
                }

                try {

                    setPosition(latitude, longitude);

                    selectedTargetIndex = null;

                    setBusy(true, "Rota hesaplanıyor...");

                    await calculateRoute();

                } catch (error) {

                    if (currentRun === runId) {

                        result.textContent =
                            "Rota oluşturulamadı: " +
                            error.message;
                    }

                } finally {

                    if (currentRun === runId) {

                        setBusy(false);
                    }
                }
            },

            function (error) {

                if (currentRun !== runId) return;

                if (currentVersion === requestVersion) {

                    result.textContent =
                        error.code === 1
                            ? "Konum izni verilmedi."
                            : "Konum alınamadı. Tekrar deneyin.";
                }

                setBusy(false);
            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    });

})();