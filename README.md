# Cineverse Cloud

**Proyecto Integrador — Bases de Datos No Relacionales**

**Equipo:** Rogelio Rojas Santos · Diana Elisa Santos Cobaxin

Persistencia políglota NoSQL para una plataforma de streaming multimedia y grafo social. Un sistema monolítico relacional se reemplaza por una arquitectura que resuelve cuatro problemas con el motor adecuado:

1. **Ingesta semiestructurada:** metadatos de películas en XML heterogéneo.
2. **Latencia de catálogo / telemetría:** modelo de documentos embebidos en MongoDB.
3. **Recomendaciones sociales:** grafo de propiedades en Neo4j.
4. **Escalabilidad horizontal:** Sharding, Replica Sets y análisis CAP.

## Estructura del repositorio

```
cineverse-cloud/
├── module1_xml/                 # Módulo 1 — XML semiestructurado, XPath, XQuery FLWOR
│   ├── syndication_feed.xml     #   feed de sindicación (películas, distribuidoras)
│   ├── xpath_1_titulos_4k_esmx.xpath
│   ├── xpath_2_directores_scifi_premiados.xpath
│   ├── flwor_export_mongo.xq    #   XQuery FLWOR -> salida limpia para MongoDB
│   └── README.md
├── module2_mongodb/             # Módulo 2 — MongoDB (cineverse_db), MQL, Aggregation, índices
│   ├── seed_cineverse_db.js     #   users / media_catalog / playback_sessions (≥10 docs)
│   ├── operations/              #   $elemMatch, $push+$each+$slice
│   ├── aggregations/            #   Top 5 ($lookup), conteo + promedio por género ($unwind)
│   ├── indexing/                #   índice compuesto + explain('executionStats')
│   └── README.md
├── module3_neo4j/               # Módulo 3 — Neo4j, Cypher, PROFILE
├── module4_scalability/         # Módulo 4 — Shard Key, Replica Set, Matriz CAP
├── module5_integration/         # Módulo 5 — script integrador XML→Mongo→Neo4j + demo
├── evidence/                    # salidas explain('executionStats'), PROFILE, logs de ejecución
└── README.md
```

## Requisitos

| Módulo | Herramienta |
|---|---|
| 1 — XML / XPath / XQuery | motor XQuery (BaseX recomendado; Saxon-HE). XPath 1.0/3.1 |
| 2 — MongoDB | MongoDB Community local o Atlas + `mongosh` |
| 3 — Neo4j | Neo4j Desktop o AuraDB |
| 5 — Integración | Python 3 (`pymongo` y `neo4j`) |

**BaseX:** `basex` debe estar en PATH. En fish: `fish_add_path ~/basex/basex/bin`. BaseX se instala con el paquete oficial o desde https://basex.org.

**MongoDB:** `mongosh` disponible. Conexión local por defecto `mongodb://localhost:27017`.

## Instalación

```bash
git clone https://github.com/RogelioSantos/cineverse-cloud.git
cd cineverse-cloud
```

No hay dependencias compiladas para los módulos 1–4; los scripts se ejecutan directamente con las herramientas anteriores. Para el Módulo 5 (Python), se necesita crear un entorno virtual e instalar los drivers:

```bash
cd module5_integration
python3 -m venv .venv
source .venv/bin/activate
pip install pymongo neo4j
```

## Ejecución

### Módulo 1 — XML / XPath / XQuery (BaseX)

```bash
cd module1_xml

# XPath 1: títulos en 4K-HDR con pista de audio es-MX
basex -i syndication_feed.xml xpath_1_titulos_4k_esmx.xpath

# XPath 2: directores con premio en películas Sci-Fi
basex -i syndication_feed.xml xpath_2_directores_scifi_premiados.xpath

# XQuery FLWOR: critic_rating > 7.5, orden año descendente, salida limpia para MongoDB
basex -i syndication_feed.xml flwor_export_mongo.xq

# Guardar salida:
basex -i syndication_feed.xml -o movies_export.xml flwor_export_mongo.xq
```

### Módulo 2 — MongoDB

```bash
# Seed reproducible de cineverse_db
mongosh "mongodb://localhost:27017" < module2_mongodb/seed_cineverse_db.js

# Operaciones MQL
mongosh "mongodb://localhost:27017/cineverse_db" < module2_mongodb/operations/elemMatch_query.js
mongosh "mongodb://localhost:27017/cineverse_db" < module2_mongodb/operations/push_each_slice_last5_searches.js

# Aggregation Framework
mongosh "mongodb://localhost:27017/cineverse_db" < module2_mongodb/aggregations/top5_minutes_watched.js
mongosh "mongodb://localhost:27017/cineverse_db" < module2_mongodb/aggregations/count_avg_rating_per_genre.js

# Índice + evidencia explain('executionStats')  (COLLSCAN -> IXSCAN)
mongosh "mongodb://localhost:27017/cineverse_db" < module2_mongodb/indexing/explain_colscan_before.js
mongosh "mongodb://localhost:27017/cineverse_db" < module2_mongodb/indexing/create_compound_index.js
mongosh "mongodb://localhost:27017/cineverse_db" < module2_mongodb/indexing/explain_ixscan_after.js
```

### Módulo 3 — Neo4j (`module3_neo4j/`)

```bash
# Ejecutar el script DDL/DML reproducible con CONSTRAINT + MERGE
cypher-shell -u neo4j -p <password> -f module3_neo4j/load_cineverse_graph.cypher
# o cargar desde Neo4j Browser / Neo4j Desktop

# Consultas (recomendación social, camino mínimo) y PROFILE:
# ejecutar cada consulta de queries_cineverse_graph.cypher por separado en Neo4j Desktop (Query)
```

### Módulo 4 — Escalabilidad (`module4_scalability/`)

Análisis técnico (no requiere clúster físico): selección de Shard Key, diagrama de Replica Set de 3 nodos y Matriz CAP. Ver `module4_scalability/analisis_cap.md`.

### Módulo 5 — Integración (`module5_integration/`)

```bash
# Requisitos previos: MongoDB corriendo con el seed del Módulo 2 y el grafo del Módulo 3 cargado en Neo4j.
# Flujo end-to-end: lee película del XML -> inserta en MongoDB ->
# crea nodo + relación en Neo4j -> ejecuta consulta de recomendación social
source module5_integration/.venv/bin/activate
python module5_integration/integrate_cineverse.py
# El script pide la contraseña de Neo4j por teclado.
```

## Justificación de diseño

- **Embebido vs referencia (MongoDB):** `cast` (reparto) y `specs` (especificaciones técnicas) se embeben en `media_catalog` porque se leen junto a la película, son acotados y no cambian de dueño. `playback_sessions` es voluminosa y crece sin límite; referencia `user_id`/`movie_id` y se une con `$lookup`. `searches` (últimas 5) se embebe en `users`.
- **Shard Key (Módulo 4):** comparativa de clave monótona por fecha/ID vs clave compuesta zonal `{ country: 1, user_id: 'hashed' }`. Ver `module4_scalability/`.
- **CAP:** Catálogo/Streaming (AP / BASE) vs Facturación/Licencias (CP / ACID). Ver `module4_scalability/`.

## Evidencia de ejecución

En `evidence/`:

- Salidas de `explain('executionStats')`: `explain_colscan.json` (COLLSCAN) y `explain_ixscan.json` (IXSCAN) tras crear el índice compuesto `{ genre:1, 'specs.resolution':1 }`.
- `neo4j_profile.txt` y `neo4j_profile.png`: PROFILE de la recomendación social (Módulo 3), junto con las capturas `neo4j_conteo.png`, `neo4j_recomendacion_social.png` y `neo4j_camino_minimo.png`.
- `modulo5_ejecucion.png`: captura de la ejecución del script integrador (Módulo 5).
