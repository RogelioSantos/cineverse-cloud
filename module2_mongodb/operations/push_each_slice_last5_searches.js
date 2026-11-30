/* =====================================================================
   Módulo 2 - Operación CRUD avanzada #2:
   Actualización controlada con $push + $each + $slice
   ---------------------------------------------------------------------
   Mantener las ÚLTIMAS 5 búsquedas del usuario en el arreglo 'searches'.

   $each  : inserta varios valores en un solo push (un array).
   $slice : recorta el arreglo. Con -5 conserva solo los últimos 5 elementos.
   (Los más recientes se insertan al FINAL con $each; $slice:-5 deja los 5 últimos.)
   ===================================================================== */

const db = db.getSiblingDB('cineverse_db');

const userId = 'user-002';

// 1) Estado actual del usuario (verifica que tenga menos de 5 búsquedas)
print('--- antes ---');
printjson(db.users.findOne({ _id: userId }, { _id: 0, name: 1, searches: 1 }));

// 2) Insertar un lote de nuevas búsquedas y conservar solo las últimas 5
//    $each recibe un array; $slice: -5 recorta a los 5 elementos finales.
const newSearches = ['sci-fi', '4k-hdr', 'drama', 'thriller', 'código neón', 'estación norte'];

db.users.updateOne(
  { _id: userId },
  {
    $push: {
      searches: {
        $each: newSearches,   // insertar varias de una vez
        $slice: -5            // mantener SOLO las últimas 5
      }
    }
  }
);

print('--- después ($each + $slice:-5) ---');
printjson(db.users.findOne({ _id: userId }, { _id: 0, name: 1, searches: 1 }));

/* ---------------------------------------------------------------------
   VARIANTE con una sola búsqueda (push individual + recorte a 5):
   Cada vez que el usuario busca algo, agregas 1 y recortas a 5.

   db.users.updateOne(
     { _id: userId },
     { $push: { searches: { $each: ['nueva búsqueda'], $slice: -5 } } }
   );

   ($each con un array de 1 es la forma correcta de combinar push + $slice;
    usar $push: { searches: 'x' } no permite $slice a la vez.)
   --------------------------------------------------------------------- */
