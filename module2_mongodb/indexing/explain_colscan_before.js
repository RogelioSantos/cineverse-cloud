/* =====================================================================
   Módulo 2 - Evidencia ANTES del índice: COLLSCAN
   ---------------------------------------------------------------------
   Ejecutar ANTES de create_compound_index.js.
   Guardar la salida como evidencia, p.ej. en evidence/explain_colscan.json:

     mongosh ... indexing/explain_colscan_before.js > evidence/explain_colscan.json

   Consulta: películas Sci-Fi en 4K-HDR.
   ===================================================================== */

const db = db.getSiblingDB('cineverse_db');

const query = { genre: 'Sci-Fi', 'specs.resolution': '4K-HDR' };

const explain = db.media_catalog.find(query).explain('executionStats');

// Mostrar lo esencial + el plan completo
print('--- explain(executionStats) ANTES del índice (esperado COLLSCAN) ---');
printjson({
  queryPlanner_winningPlan_stage: explain.queryPlanner.winningPlan.stage,
  executionStats: {
    nReturned: explain.executionStats.nReturned,
    totalDocsExamined: explain.executionStats.totalDocsExamined,
    totalKeysExamined: explain.executionStats.totalKeysExamined,
    executionTimeMillis: explain.executionStats.executionTimeMillis
  },
  full: explain
});
