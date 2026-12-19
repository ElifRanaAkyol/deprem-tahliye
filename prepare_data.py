from pathlib import Path
import json
import osmnx as ox
#yol ağını indirir ve veri dosyalarını oluştuur
DATA = Path(__file__).resolve().parent / 'data'
DATA.mkdir(exist_ok=True)
CENTER = (40.771, 30.363)
# Yaklasik 2 km yaricapli pilot bolge; koordinatlar ornektir.
G = ox.graph.graph_from_point(CENTER, dist=2000, network_type='walk')
ox.io.save_graphml(G, DATA / 'yol_agi.graphml')
_, edges = ox.convert.graph_to_gdfs(G)
edges = edges.reset_index()
print(edges["highway"].explode().value_counts())
edges['edge_id'] = [f'{min(u,v)}:{max(u,v)}' for u,v in zip(edges.u,edges.v)]
(DATA / 'yollar.geojson').write_text(edges[['edge_id','geometry']].drop_duplicates('edge_id').to_json(), encoding='utf-8')
# Bunlar AFAD tarafindan dogrulanmis alanlar DEGILDIR.
points = [(40.777,30.361),(40.769,30.355),(40.765,30.371),(40.775,30.373)]
features = []
for i,(lat,lon) in enumerate(points,1):
    n = ox.distance.nearest_nodes(G, X=lon, Y=lat)
    p = G.nodes[n]
    features.append({'type':'Feature','properties':{'id':i,'name':f'Örnek alan {i}','source':'Simülasyon - resmi alan değil'},'geometry':{'type':'Point','coordinates':[p['x'],p['y']]}})
p = DATA / 'toplanma_alanlari.geojson'
if not p.exists():
    p.write_text(json.dumps({'type':'FeatureCollection','features':features},ensure_ascii=False),encoding='utf-8')
print(f'Hazır: {len(G)} düğüm, {G.number_of_edges()} yönlü kenar.')
