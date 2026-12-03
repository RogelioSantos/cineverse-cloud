/* =====================================================================
   Módulo 2 - Evidencia DESPUÉS del índice: IXSCAN
   ---------------------------------------------------------------------
   Ejecutar DESPUÉS de create_compound_index.js.
   Guardar la salida como evidencia, p.ej. en evidence/explain_ixscan.json:

     mongosh ... indexing/explain_ixscan_after.js > evidence/explain_ixscan.json

   Misma consulta: películas Sci-Fi en 4K-HDR.
   totalDocsExamined debería bajar al número de documentos devueltos.
   ===================================================================== */

const db = db.getSiblingDB('cineverse_db');

const query = { genre: 'Sci-Fi', 'specs.resolution': '4K-HDR' };

const explain = db.media_catalog.find(query).explain('executionStats');

// La etapa puede ser IXSCAN o un FETCH encima de IXSCAN
const wp = explain.queryPlanner.winningPlan;
const stage = wp.stage;
const inputStage = wp.inputStage ? wp.inputStage.stage : null;

print('--- explain(executionStats) DESPUÉS del índice (esperado IXSCAN) ---');
printjson({
  winningPlan_stage: stage,
  inputStage_stage: inputStage,
  executionStats: {
    nReturned: explain.executionStats.nReturned,
    totalDocsExamined: explain.executionStats.totalDocsExamined,
    totalKeysExamined: explain.executionStats.totalKeysExamined,
    executionTimeMillis: explain.executionStats.executionTimeMillis
  },
  full: explain
});
