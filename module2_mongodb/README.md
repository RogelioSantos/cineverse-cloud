# Módulo 2 — MongoDB y MQL (`cineverse_db`)

Parte de **Cineverse Cloud**. Requiere **MongoDB Community** local o **Atlas** + **mongosh**.

## Colecciones BSON (≥10 docs cada una)

| Colección | Docs | Modelo |
|---|---:|---|
| `users` | 10 | datos del usuario + `searches` (últimas búsquedas). |
| `media_catalog` | 10 | película; **`cast` (reparto) y `specs` (especificaciones técnicas) EMBEBIDOS**. |
| `playback_sessions` | 14 | telemetría; **REFERENCIA** `user_id` → `users._id`, `movie_id` → `media_catalog._id`. |

### Embebido vs referencia (justificación)

- **Embebido en `media_catalog`:** `cast` y `specs` siempre se leen junto con la película, son acotados y no cambian de dueño → una sola lectura, sin `$lookup`. Evita latencia de JOINs al renderizar la ficha.
- **Embebido en `users`:** `searches` (últimas 5) es pequeño y se lee/escribe junto con el usuario.
- **Referencia en `playback_sessions`:** las sesiones son voluminosas, crecen sin límite y una película/usuario puede aparecer en muchas; duplicar el catálogo dentro de cada sesión sería redundante. Se une con `$lookup`. Esto también resuelve el problema de "latencia por múltiples JOINs" sin perder integridad lógica.

## Ejecución

```bash
# 1) Seed reproducible
mongosh "mongodb://localhost:27017" < seed_cineverse_db.js

# 2) Operaciones MQL avanzadas
mongosh "mongodb://localhost:27017/cineverse_db" < operations/elemMatch_query.js
mongosh "mongodb://localhost:27017/cineverse_db" < operations/push_each_slice_last5_searches.js

# 3) Aggregation Framework
mongosh "mongodb://localhost:27017/cineverse_db" < aggregations/top5_minutes_watched.js
mongosh "mongodb://localhost:27017/cineverse_db" < aggregations/count_avg_rating_per_genre.js

# 4) Indexación + evidencia explain('executionStats')
mongosh "mongodb://localhost:27017/cineverse_db" < indexing/explain_colscan_before.js   # ANTES  -> COLLSCAN
mongosh "mongodb://localhost:27017/cineverse_db" < indexing/create_compound_index.js    # crea índice
mongosh "mongodb://localhost:27017/cineverse_db" < indexing/explain_ixscan_after.js      # DESPUÉS -> IXSCAN
```

Guardar las salidas de `explain` como evidencia, p.ej. en `evidence/`.

## Requisitos cubiertos

- `$elemMatch` sobre arreglo interno (`cast.role='lead' AND cast.award=true`, mismo elemento).
- `$push` + `$each` + `$slice:-5` para mantener las últimas 5 búsquedas.
- Pipeline 1: Top 5 por minutos totales reproducidos con `$lookup`.
- Pipeline 2: conteo + calificación promedio por género con `$unwind`.
- Índice compuesto `{ genre:1, 'specs.resolution':1 }` + `explain('executionStats')` COLLSCAN → IXSCAN.
