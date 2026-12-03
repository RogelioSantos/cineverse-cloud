/* =====================================================================
   Módulo 2 - Indexación: crear ÍNDICE COMPUESTO
   ---------------------------------------------------------------------
   Índice compuesto en media_catalog: { genre: 1, 'specs.resolution': 1 }
   Optimiza la consulta filtrando por género + resolución.
   ===================================================================== */

const db = db.getSiblingDB('cineverse_db');

// Crear el índice compuesto (1 = ascendente)
const result = db.media_catalog.createIndex(
  { genre: 1, 'specs.resolution': 1 },
  { name: 'idx_genre_resolution' }
);

print('Índice creado: ' + result);

// Ver índices actuales de la colección
print('--- índices en media_catalog ---');
printjson(db.media_catalog.getIndexes());
