# Módulo 3: Neo4j

Esta es la parte del grafo de Cineverse Cloud. Lo hice en Neo4j Desktop con una instancia local.

## Qué hay en la carpeta

- `load_cineverse_graph.cypher`: crea las restricciones y carga todos los datos con MERGE.
- `queries_cineverse_graph.cypher`: las dos consultas que pedía el proyecto y el PROFILE.

## Cómo armé el grafo

Usé los mismos datos del seed de MongoDB (`module2_mongodb/seed_cineverse_db.js`) para que los módulos coincidan entre sí: 10 usuarios, 10 películas, sus directores y géneros, y las reproducciones y calificaciones que salen de `playback_sessions`. Lo único que agregué fueron los `FOLLOWS`, porque en MongoDB no hay seguidores.

Los nodos son `User`, `Movie`, `Person` (los directores) y `Genre`. Las relaciones son:

- `DIRECTED`: director a película.
- `BELONGS_TO`: película a género.
- `FOLLOWS`: usuario a usuario, con la fecha en `since`.
- `WATCHED`: usuario a película, con los minutos vistos.
- `RATED`: usuario a película, con la calificación en `score`.

Cada película guarda el `id` de MongoDB y el `sku` del XML. Lo hice así para que el script del Módulo 5 pueda encontrarla con cualquiera de los dos.

En total quedan 34 nodos y 63 relaciones.

## Cómo correrlo

En Neo4j Desktop, abrir Query, pegar el contenido de `load_cineverse_graph.cypher` y darle Run. Si la base ya tiene datos de antes, conviene borrarlos primero con:

```
MATCH (n) DETACH DELETE n;
```

Como el script usa MERGE y `IF NOT EXISTS`, correrlo dos veces no duplica nada. También se puede ejecutar con cypher-shell:

```
cypher-shell -u neo4j -p <password> -f module3_neo4j/load_cineverse_graph.cypher
```

Para comprobar que cargó bien, el conteo de nodos debe dar 34 y el de relaciones 63. Después se corre cada consulta de `queries_cineverse_graph.cypher` por separado.

## Resultados

**Recomendación social.** Para `user-001` (Liam Cruz) salen 4 películas que calificaron con 4.0 o más los usuarios que sigue y que él todavía no ha visto: Código Neón (Aisha Navarro, 5.0), Sabor de la Costa (Rosa Díaz, 5.0), Cuerdas de Seda (Rosa Díaz, 4.0) y El Último Tren (June Park, 4.0). Aurora en el Vacío no aparece porque ya la vio.

**Camino mínimo.** Entre `user-001` y Horizonte Cero hay 3 grados de separación: Liam Cruz sigue a June Park, June Park sigue a Tomas Ruiz y Tomas Ruiz vio la película.

**PROFILE.** La consulta de recomendación gasta 62 db hits en total. Lo que más me interesaba ver era que `NodeUniqueIndexSeek` encuentra al usuario con el índice de la restricción `user_id_unique`, con solo 2 db hits, en lugar de revisar todos los usuarios. Lo demás es recorrer los `FOLLOWS` y los `RATED` de ese usuario y filtrar.

## Evidencia

Está en la carpeta `evidence/`:

- `neo4j_conteo.png`
- `neo4j_recomendacion_social.png`
- `neo4j_camino_minimo.png`
- `neo4j_profile.txt` y `neo4j_profile.png`