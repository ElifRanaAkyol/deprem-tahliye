import networkx as nx

G = nx.Graph()

G.add_weighted_edges_from([
    ("A", "B", 100),
    ("B", "D", 150),
    ("A", "C", 200),
    ("C", "D", 180)
], weight="length")

# Normal rota testi
distance, path = nx.single_source_dijkstra(
    G, "A", "D", weight="length"
)

assert distance == 250
assert path == ["A", "B", "D"]

print("TEST 1 BASARILI:", path, distance)

# Yol kapatma testi
G.remove_edge("B", "D")

distance, path = nx.single_source_dijkstra(
    G, "A", "D", weight="length"
)

assert distance == 380
assert path == ["A", "C", "D"]

print("TEST 2 BASARILI:", path, distance)