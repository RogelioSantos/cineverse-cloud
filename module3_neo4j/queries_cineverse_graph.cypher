// ===== Cineverse Cloud - Módulo 3: consultas y profiling =====

// Consulta 1: recomendación social colaborativa
// Películas calificadas con 4.0 o más por amigos que sigue user-001 y que user-001 aún no ha visto
MATCH (me:User {id: 'user-001'})-[:FOLLOWS]->(amigo:User)-[r:RATED]->(rec:Movie)
WHERE r.score >= 4.0 AND NOT (me)-[:WATCHED]->(rec)
RETURN rec.title AS recomendacion, amigo.name AS recomendado_por, r.score AS calificacion
ORDER BY r.score DESC, rec.title;

// Consulta 2: camino mínimo (grados de separación social)
// Entre user-001 y la película Horizonte Cero (mov-009)

MATCH (u:User {id: 'user-001'}), (m:Movie {id: 'mov-009'})
MATCH camino = shortestPath((u)-[:FOLLOWS|WATCHED*]-(m))
RETURN camino, length(camino) AS grados_separacion;

// PROFILE de la consulta 1

PROFILE
MATCH (me:User {id: 'user-001'})-[:FOLLOWS]->(amigo:User)-[r:RATED]->(rec:Movie)
WHERE r.score >= 4.0 AND NOT (me)-[:WATCHED]->(rec)
RETURN rec.title AS recomendacion, amigo.name AS recomendado_por, r.score AS calificacion
ORDER BY r.score DESC, rec.title;