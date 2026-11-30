/* =====================================================================
   Módulo 2 - Operación CRUD avanzada #1: $elemMatch sobre arreglos internos
   ---------------------------------------------------------------------
   Buscar películas donde UN MISMO elemento del arreglo 'cast'
   cumpla AMBAS condiciones: role='lead' AND award=true.

   Sin $elemMatch, MongoDB podría combinar condiciones sobre distintos
   elementos del arreglo; con $elemMatch, deben coincidir en el MISMO elemento.
   ===================================================================== */

const db = db.getSiblingDB('cineverse_db');

// --- Consulta con $elemMatch ---
const query = {
  cast: { $elemMatch: { role: 'lead', award: true } }
};

const projection = {
  _id: 0, title: 1, year: 1, 'cast.name': 1, 'cast.role': 1, 'cast.award': 1
};

printjson(db.media_catalog.find(query, projection).toArray());

/* Ejemplo de contraste SIN $elemMatch (combina elementos distintos):
   db.media_catalog.find({ 'cast.role': 'lead', 'cast.award': true })
   Podría devolver un doc donde un elemento tiene role='lead' y OTRO distinto
   tiene award=true. $elemMatch exige el mismo elemento. (ver README)
*/
