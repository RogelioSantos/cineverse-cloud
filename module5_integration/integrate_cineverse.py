import os
import xml.etree.ElementTree as ET
from getpass import getpass

from pymongo import MongoClient
from neo4j import GraphDatabase

carpeta = os.path.dirname(os.path.abspath(__file__))
ruta_xml = os.path.join(carpeta, "..", "module1_xml", "syndication_feed.xml")

peli = ET.parse(ruta_xml).getroot().findall("movie")[-1]
director = peli.find("director")
specs = peli.find("specs")

sku = peli.get("id")
movie_id = "mov-" + sku.split("-")[-1]

pelicula = {
    "sku": sku,
    "title": peli.findtext("title"),
    "year": int(peli.findtext("release_year")),
    "genre": [g.text for g in peli.findall("genre")],
    "critic_rating": float(peli.findtext("critic_rating")),
    "distributor": peli.get("distributor"),
    "director": {"name": director.get("name"), "award": director.get("award") == "true"},
    "specs.resolution": specs.get("resolution"),
    "specs.audio_tracks": [a.get("track") for a in specs.findall("audio")],
    "specs.runtime_min": int(peli.findtext("runtime_min")),
    "cast": [{"name": m.get("name"), "role": m.get("role"), "award": m.get("award") == "true"}
             for m in peli.findall("cast/member")],
}
print("1) Leída del XML:", sku, "-", pelicula["title"])

cliente = MongoClient("mongodb://localhost:27017", serverSelectionTimeoutMS=3000)
catalogo = cliente["cineverse_db"]["media_catalog"]
resultado = catalogo.update_one({"_id": movie_id}, {"$set": pelicula}, upsert=True)
if resultado.upserted_id:
    print("2) MongoDB: película nueva insertada")
else:
    print("2) MongoDB: la película ya existía, se actualizó")
cliente.close()

password = getpass("Contraseña de Neo4j: ")
driver = GraphDatabase.driver("bolt://localhost:7687", auth=("neo4j", password))

driver.execute_query(
    """
    MERGE (m:Movie {id: $id})
    SET m.sku = $sku, m.title = $title, m.year = $year
    MERGE (p:Person {name: $director})
    MERGE (p)-[:DIRECTED]->(m)
    WITH m
    UNWIND $generos AS nombre
    MERGE (g:Genre {name: nombre})
    MERGE (m)-[:BELONGS_TO]->(g)
    """,
    id=movie_id, sku=sku, title=pelicula["title"], year=pelicula["year"],
    director=director.get("name"), generos=pelicula["genre"],
)
print("3) Neo4j: nodo y relaciones creados para", movie_id)

registros, _, _ = driver.execute_query(
    """
    MATCH (me:User {id: 'user-001'})-[:FOLLOWS]->(amigo:User)-[r:RATED]->(rec:Movie)
    WHERE r.score >= 4.0 AND NOT (me)-[:WATCHED]->(rec)
    RETURN rec.title AS recomendacion, amigo.name AS recomendado_por, r.score AS calificacion
    ORDER BY r.score DESC, rec.title
    """
)
print("\nRecomendaciones para user-001:")
for fila in registros:
    print("-", fila["recomendacion"], "| recomendado por", fila["recomendado_por"],
          "| calificación", fila["calificacion"])

driver.close()