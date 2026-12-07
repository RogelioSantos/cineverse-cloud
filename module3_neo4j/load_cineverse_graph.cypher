// ===== Cineverse Cloud - Módulo 3: grafo cineverse_graph =====

CREATE CONSTRAINT user_id_unique IF NOT EXISTS FOR (u:User) REQUIRE u.id IS UNIQUE;
CREATE CONSTRAINT movie_id_unique IF NOT EXISTS FOR (m:Movie) REQUIRE m.id IS UNIQUE;
CREATE CONSTRAINT person_name_unique IF NOT EXISTS FOR (p:Person) REQUIRE p.name IS UNIQUE;
CREATE CONSTRAINT genre_name_unique IF NOT EXISTS FOR (g:Genre) REQUIRE g.name IS UNIQUE;
CREATE INDEX movie_sku_idx IF NOT EXISTS FOR (m:Movie) ON (m.sku);

// Usuarios 
UNWIND [
  {id:'user-001', name:'Liam Cruz', country:'MX'},
  {id:'user-002', name:'Aisha Navarro', country:'ES'},
  {id:'user-003', name:'Rosa Díaz', country:'MX'},
  {id:'user-004', name:'Karim Sato', country:'JP'},
  {id:'user-005', name:'Mateo Sol', country:'MX'},
  {id:'user-006', name:'June Park', country:'US'},
  {id:'user-007', name:'Caleb Ford', country:'US'},
  {id:'user-008', name:'Mara Kin', country:'CA'},
  {id:'user-009', name:'Tomas Ruiz', country:'MX'},
  {id:'user-010', name:'Priya Nair', country:'IN'}
] AS u
MERGE (x:User {id: u.id})
SET x.name = u.name, x.country = u.country;

// Películas 
UNWIND [
  {id:'mov-001', sku:'CV-4K-001', title:'Aurora en el Vacío', year:2024},
  {id:'mov-002', sku:'CV-4K-002', title:'Código Neón', year:2019},
  {id:'mov-003', sku:'CV-HD-003', title:'Sabor de la Costa', year:2021},
  {id:'mov-004', sku:'CV-4K-004', title:'Gravedad Roja', year:2016},
  {id:'mov-005', sku:'CV-4K-005', title:'Estación Norte', year:2025},
  {id:'mov-006', sku:'CV-HD-006', title:'El Último Tren', year:2023},
  {id:'mov-007', sku:'CV-4K-007', title:'Marea de Acero', year:2022},
  {id:'mov-008', sku:'CV-HD-008', title:'Cuerdas de Seda', year:2020},
  {id:'mov-009', sku:'CV-4K-009', title:'Horizonte Cero', year:2018},
  {id:'mov-010', sku:'CV-HD-010', title:'Café de Medianoche', year:2017}
] AS m
MERGE (x:Movie {id: m.id})
SET x.sku = m.sku, x.title = m.title, x.year = m.year;

// Directores
UNWIND [
  {movie:'mov-001', director:'Elena Voss'},
  {movie:'mov-002', director:'Marcus Reyes'},
  {movie:'mov-003', director:'Ana Luna'},
  {movie:'mov-004', director:'Diego Marín'},
  {movie:'mov-005', director:'Sofía Cárdenas'},
  {movie:'mov-006', director:'Tomás Vega'},
  {movie:'mov-007', director:'Ingrid Holt'},
  {movie:'mov-008', director:'Haru Tanaka'},
  {movie:'mov-009', director:'Noor Khan'},
  {movie:'mov-010', director:'Léa Moreau'}
] AS d
MATCH (m:Movie {id: d.movie})
MERGE (p:Person {name: d.director})
MERGE (p)-[:DIRECTED]->(m);

// Géneros
UNWIND [
  {movie:'mov-001', genre:'Sci-Fi'}, {movie:'mov-001', genre:'Action'},
  {movie:'mov-002', genre:'Sci-Fi'}, {movie:'mov-002', genre:'Thriller'},
  {movie:'mov-003', genre:'Drama'},
  {movie:'mov-004', genre:'Sci-Fi'},
  {movie:'mov-005', genre:'Sci-Fi'}, {movie:'mov-005', genre:'Drama'},
  {movie:'mov-006', genre:'Drama'}, {movie:'mov-006', genre:'Thriller'},
  {movie:'mov-007', genre:'Action'}, {movie:'mov-007', genre:'Sci-Fi'},
  {movie:'mov-008', genre:'Drama'},
  {movie:'mov-009', genre:'Sci-Fi'}, {movie:'mov-009', genre:'Drama'},
  {movie:'mov-010', genre:'Drama'}, {movie:'mov-010', genre:'Thriller'}
] AS g
MATCH (m:Movie {id: g.movie})
MERGE (x:Genre {name: g.genre})
MERGE (m)-[:BELONGS_TO]->(x);

// Quién sigue a quién
UNWIND [
  {a:'user-001', b:'user-002', since:'2025-03-01'},
  {a:'user-001', b:'user-003', since:'2025-03-10'},
  {a:'user-001', b:'user-006', since:'2025-04-02'},
  {a:'user-002', b:'user-004', since:'2025-04-20'},
  {a:'user-003', b:'user-005', since:'2025-05-05'},
  {a:'user-004', b:'user-006', since:'2025-05-18'},
  {a:'user-005', b:'user-007', since:'2025-06-01'},
  {a:'user-006', b:'user-009', since:'2025-06-15'}
] AS f
MATCH (a:User {id: f.a}), (b:User {id: f.b})
MERGE (a)-[r:FOLLOWS]->(b)
SET r.since = f.since;

// Interacciones 
UNWIND [
  {u:'user-001', m:'mov-001', minutes:132, score:5.0},
  {u:'user-001', m:'mov-004', minutes:140, score:4.0},
  {u:'user-002', m:'mov-001', minutes:90,  score:4.0},
  {u:'user-002', m:'mov-002', minutes:145, score:5.0},
  {u:'user-003', m:'mov-003', minutes:100, score:5.0},
  {u:'user-003', m:'mov-008', minutes:108, score:4.0},
  {u:'user-004', m:'mov-004', minutes:144, score:5.0},
  {u:'user-004', m:'mov-001', minutes:120, score:4.0},
  {u:'user-005', m:'mov-005', minutes:128, score:3.0},
  {u:'user-005', m:'mov-007', minutes:133, score:4.0},
  {u:'user-006', m:'mov-006', minutes:115, score:4.0},
  {u:'user-006', m:'mov-001', minutes:138, score:5.0},
  {u:'user-007', m:'mov-006', minutes:60,  score:3.0},
  {u:'user-009', m:'mov-009', minutes:150, score:4.0}
] AS i
MATCH (u:User {id: i.u}), (m:Movie {id: i.m})
MERGE (u)-[w:WATCHED]->(m)
SET w.minutes = i.minutes
MERGE (u)-[r:RATED]->(m)
SET r.score = i.score;