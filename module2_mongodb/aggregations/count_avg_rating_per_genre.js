/* =====================================================================
   Módulo 2 - Aggregation Framework #2:
   Conteo y calificación promedio por GÉNERO desarmando arreglos con $unwind
   ---------------------------------------------------------------------
   'genre' es un arreglo embebido en media_catalog. Con $unwind se produce
   un documento por género, luego se agrupa y se calcula:
     - count: cuántas películas hay por género
     - avg_critic_rating: calificación crítica promedio por género
   ===================================================================== */

const db = db.getSiblingDB('cineverse_db');

const pipeline = [
  // 1) Desarmar el arreglo 'genre': un documento por (película, género)
  { $unwind: '$genre' },
  // 2) Agrupar por género
  { $group: {
      _id: '$genre',
      count: { $sum: 1 },
      avg_critic_rating: { $avg: '$critic_rating' }
  } },
  // 3) Redondear a 2 decimales
  { $project: {
      _id: 0,
      genre: '$_id',
      count: 1,
      avg_critic_rating: { $round: ['$avg_critic_rating', 2] }
  } },
  // 4) Ordenar por conteo descendente
  { $sort: { count: -1 } }
];

printjson(db.media_catalog.aggregate(pipeline).toArray());

/* ---------------------------------------------------------------------
   VARIANTE con calificación de USUARIOS (no solo crítica):
   Si prefieres calificación promedio por género sobre las sesiones,
   une con $lookup y desarma genre de la película:

   db.playback_sessions.aggregate([
     { $lookup: { from: 'media_catalog', localField: 'movie_id',
                  foreignField: '_id', as: 'movie' } },
     { $unwind: '$movie' },
     { $unwind: '$movie.genre' },
     { $group: { _id: '$movie.genre',
                 count: { $sum: 1 },
                 avg_user_score: { $avg: '$score' } } },
     { $sort: { count: -1 } }
   ])
   --------------------------------------------------------------------- */
