from pathlib import Path
import networkx as nx
import osmnx as ox
from shapely.geometry import LineString, mapping

DATA = Path(__file__).resolve().parent / "data"


#yol id'sini oluşturuyoruz
def edge_id(u, v): #u: kenarın başlangıcı, v: kenarın bitiş düğümü
    return f"{min(u, v)}:{max(u, v)}"
#max min almamız sayesinde gidiş ya da dönüş olarak ayrı iki yol olarak sayılmayacak
#bu sayede kişi u-v yolunu kapattığında v-u yolu dışarıda kalmayacak çünkü ikisinin de id'si aynı


#ana fonskiyon
def calculate_route(
    G, #yol ağı grafı
    areas,  #toplanma alanları
    lat, #enlem 
    lon, #boylam
    closed, #kapalı yollar
    target_index=None #toplanma alanı index numarası
):

    # kullanıcıya en yakın yoluı buluyoruz. kullanıcı yol üzerinde bulunmayabilir
    start, snap = ox.distance.nearest_nodes(#en yakın düğüm, snap: kullanıcı ile düğüm arası mesafe, start: en yakın yol dğümünün idsi
        G,
        X=lon,
        Y=lat,
        return_dist=True
    )

    if snap > 200:
        raise ValueError(
            "Pilot bölgede bir yol seçin."
        )

    # yol aginin kopyasini olustur
    H = G.copy()

    # kapali yollari graf yapisindan cikar
    H.remove_edges_from([
        (u, v, k)
        for u, v, k in H.edges(keys=True)
        if edge_id(u, v) in closed
    ])

    # dijkstra. networkx kütüphanesinden hazır algoritmayı kullanıyoruz
    distances, paths = nx.single_source_dijkstra( #paths: geçilecek düğümlerin listesi, distance: düğümlerin başlangıca olan uzaklığı
        H,
        start,
        weight="length"
    )

    #erişilebilir toplanma alanlarını saklarız
    candidates = []

    # toplanma alanları için liste
    for index, feature in enumerate(areas["features"]):

        # kullanıcının manuel hedef seçmesi
        if target_index is not None:
            if index != target_index:
                continue

        geometry = feature.get("geometry")

        if not geometry or geometry["type"] != "Point":
            continue

        x, y = geometry["coordinates"][:2]

        target, gap = ox.distance.nearest_nodes(
            G,
            X=x,
            Y=y,
            return_dist=True
        )

        if gap <= 200 and target in distances:

            candidates.append((
                distances[target],
                target,
                feature,
                gap
            ))

    # Erisilebilir alan yoksa hata ver
    if not candidates:

        if target_index is not None:
            raise ValueError(
                "Seçilen toplanma alanına "
                "erişilebilir güzergâh bulunamadı."
            )

        raise ValueError(
            "Erişilebilir toplanma alanı bulunamadı."
        )

    # En uygun alani sec
    distance, target, area, gap = min(
        candidates,
        key=lambda c: c[0]
    )

    route = []

    node_path = paths[target]

    # Rota geometrisini olustur
    for u, v in zip(node_path, node_path[1:]):

        attrs = min(
            H[u][v].values(),
            key=lambda a: a["length"]
        )

        geom = attrs.get("geometry")

        if geom is None:

            geom = LineString([
                (H.nodes[u]["x"], H.nodes[u]["y"]),
                (H.nodes[v]["x"], H.nodes[v]["y"])
            ])

        route.append({
            "type": "Feature",
            "properties": {
                "edge_id": edge_id(u, v)
            },
            "geometry": mapping(geom)
        })

    return {
        "route": {
            "type": "FeatureCollection",
            "features": route
        },
        "area": area,
        "distance": round(distance),
        "minutes": round(distance / 75, 1),
        "snap_distance": round(snap),
        "target_snap_distance": round(gap),
        "start_node": [
            G.nodes[start]["y"],
            G.nodes[start]["x"]
        ]
    }