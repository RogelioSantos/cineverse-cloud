/* =====================================================================
   Módulo 2 - Aggregation Framework #1:
   Top 5 de contenidos por minutos TOTALES reproducidos
   ---------------------------------------------------------------------
   Une sesiones + catálogo con $lookup, suma duration_min por película,
   ordena descendente y limita a 5.
   ===================================================================== */

const db = db.getSiblingDB('cineverse_db');

const pipeline = [
  // 1) Unir cada sesión con su película en 'media_catalog'
  { $lookup: {
      from: 'media_catalog',
      localField: 'movie_id',     // campo en playback_sessions (REFERENCIA)
      foreignField: '_id',        // campo en media_catalog
      as: 'movie'
  } },
  // 2) Aplanar el arreglo resultado del lookup
  { $unwind: '$movie' },
  // 3) Agrupar por película sumando minutos reproducidos
  { $group: {
      _id: '$movie_id',
      title: { $first: '$movie.title' },
      total_minutes_watched: { $sum: '$duration_min' },
      num_sessions: { $sum: 1 }
  } },
  // 4) Ordenar por minutos totales descendente
  { $sort: { total_minutes_watched: -1 } },
  // 5) Top 5
  { $limit: 5 },
  // 6) Limpiar salida
  { $project: { _id: 0, title: 1, total_minutes_watched: 1, num_sessions: 1 } }
];

printjson(db.playback_sessions.aggregate(pipeline).toArray());
