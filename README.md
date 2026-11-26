# Cineverse Cloud — Proyecto Integrador (BD No Relacionales)

Persistencia políglota NoSQL para streaming multimedia + grafo social.

> **Este repositorio contiene tu parte (Semana 1: Módulos 1 y 2).** El equipo agrega en Semana 2 los Módulos 3–5.

## Estructura

```
cineverse-cloud/
├── module1_xml/                # Módulo 1: XML semiestructurado, XPath, XQuery FLWOR
│   ├── syndication_feed.xml
│   ├── xpath_1_titulos_4k_esmx.xpath
│   ├── xpath_2_directores_scifi_premiados.xpath
│   ├── flwor_export_mongo.xq
│   └── README.md
├── module2_mongodb/            # Módulo 2: MongoDB cineverse_db, MQL, Aggregation, Índices
│   ├── seed_cineverse_db.js
│   ├── operations/
│   │   ├── elemMatch_query.js
│   │   └── push_each_slice_last5_searches.js
│   ├── aggregations/
│   │   ├── top5_minutes_watched.js
│   │   └── count_avg_rating_per_genre.js
│   ├── indexing/
│   │   ├── create_compound_index.js
│   │   ├── explain_colscan_before.js
│   │   └── explain_ixscan_after.js
│   └── README.md
├── module3_neo4j/              # (compañera) Neo4j, Cypher, PROFILE
├── module4_scalability/        # (compañera) Sharding, Replica Set, CAP
├── module5_integration/        # (equipo) Script integrador XML→Mongo→Neo4j + demo
└── evidence/                   # salidas explain('executionStats'), PROFILE, logs
```

## Requisitos

- **Módulo 1:** motor XQuery (BaseX recomendado; Saxon-HE). XPath 1.0/3.1.
- **Módulo 2:** MongoDB Community local o Atlas + mongosh.
- **Módulo 3:** Neo4j Desktop o AuraDB (compañera).
- **Módulo 5:** Python 3 o Node.js (equipo).

## Ejecución rápida (tu parte)

```bash
# Módulo 1 (BaseX)
cd module1_xml
basex -i syndication_feed.xml flwor_export_mongo.xq

# Módulo 2 (mongosh)
mongosh "mongodb://localhost:27017" < module2_mongodb/seed_cineverse_db.js
mongosh "mongodb://localhost:27017/cineverse_db" < module2_mongodb/aggregations/top5_minutes_watched.js
```

## Entrega

- Scripts XML, MQL, Cypher y de integración organizados + instrucciones claras.
- Justificación de diseño: embebido vs referencia; elección de Shard Key.
- Evidencia: `explain('executionStats')` (COLLSCAN→IXSCAN), `PROFILE`, ejecución del script integrador.

## Reproducibilidad Git

```bash
git init
git add .
git commit -m "Cineverse Cloud - Módulos 1 y 2 (Semana 1)"
```
