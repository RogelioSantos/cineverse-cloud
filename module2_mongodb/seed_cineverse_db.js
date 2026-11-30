/* =====================================================================
   Cineverse Cloud - Seed reproducible de cineverse_db (Módulo 2)
   ---------------------------------------------------------------------
   3 colecciones BSON, ≥10 documentos por colección:
     users             : 10 documentos
     media_catalog     : 10 documentos  (reparto y especificaciones técnicas EMBEBIDAS)
     playback_sessions : 14 documentos  (REFERENCIA user_id + movie_id)

   Ejecutar con mongosh:
     mongosh "mongodb://localhost:27017" < seed_cineverse_db.js
   o desde la carpeta module2_mongodb:
     mongosh cineverse_db seed_cineverse_db.js
   ===================================================================== */

const db = db.getSiblingDB('cineverse_db');

// Limpieza para reproducibilidad
db.users.drop();
db.media_catalog.drop();
db.playback_sessions.drop();

/* ----------------------------- users ----------------------------- */
const users = [
  { _id: 'user-001', name: 'Liam Cruz',      email: 'liam.cruz@example.com',      country: 'MX', plan: 'premium',  searches: [], created_at: new Date('2025-01-12T10:00:00Z') },
  { _id: 'user-002', name: 'Aisha Navarro',  email: 'aisha.navarro@example.com',  country: 'ES', plan: 'standard', searches: ['sci-fi'], created_at: new Date('2025-02-03T10:00:00Z') },
  { _id: 'user-003', name: 'Rosa Díaz',      email: 'rosa.diaz@example.com',      country: 'MX', plan: 'premium',  searches: ['drama','costa'], created_at: new Date('2025-01-20T10:00:00Z') },
  { _id: 'user-004', name: 'Karim Sato',     email: 'karim.sato@example.com',     country: 'JP', plan: 'standard', searches: [], created_at: new Date('2025-03-01T10:00:00Z') },
  { _id: 'user-005', name: 'Mateo Sol',      email: 'mateo.sol@example.com',      country: 'MX', plan: 'free',     searches: ['sci-fi','4k'], created_at: new Date('2025-01-05T10:00:00Z') },
  { _id: 'user-006', name: 'June Park',      email: 'june.park@example.com',      country: 'US', plan: 'premium',  searches: [], created_at: new Date('2025-02-14T10:00:00Z') },
  { _id: 'user-007', name: 'Caleb Ford',     email: 'caleb.ford@example.com',     country: 'US', plan: 'standard', searches: ['thriller'], created_at: new Date('2025-04-09T10:00:00Z') },
  { _id: 'user-008', name: 'Mara Kin',       email: 'mara.kin@example.com',       country: 'CA', plan: 'free',     searches: [], created_at: new Date('2025-05-21T10:00:00Z') },
  { _id: 'user-009', name: 'Tomas Ruiz',     email: 'tomas.ruiz@example.com',     country: 'MX', plan: 'standard', searches: ['drama','sci-fi','noir'], created_at: new Date('2025-01-30T10:00:00Z') },
  { _id: 'user-010', name: 'Priya Nair',     email: 'priya.nair@example.com',     country: 'IN', plan: 'premium',  searches: [], created_at: new Date('2025-06-02T10:00:00Z') },
];

/* ------------------------- media_catalog ------------------------- */
/* reparto (cast) y especificaciones técnicas (specs) EMBEBIDOS       */
const media_catalog = [
  { _id: 'mov-001', sku: 'CV-4K-001', title: 'Aurora en el Vacío', year: 2024, genre: ['Sci-Fi','Action'], critic_rating: 8.4, distributor: 'NovaFilm Syndication',
    director: { name: 'Elena Voss', award: true },
    specs: { resolution: '4K-HDR', audio_tracks: ['en-US','es-MX'], runtime_min: 138, codec: 'H.265', hdr: true },
    cast: [ { name: 'Liam Cruz', role: 'lead', award: true }, { name: 'Mara Kin', role: 'supporting', award: false }, { name: 'Tomas Ruiz', role: 'supporting', award: true } ] },
  { _id: 'mov-002', sku: 'CV-4K-002', title: 'Código Neón', year: 2019, genre: ['Sci-Fi','Thriller'], critic_rating: 7.8, distributor: 'Aperture Media',
    director: { name: 'Marcus Reyes', award: true },
    specs: { resolution: '4K-HDR', audio_tracks: ['en-US','es-MX'], runtime_min: 151, codec: 'H.265', hdr: true },
    cast: [ { name: 'Aisha Navarro', role: 'lead', award: false }, { name: 'Jonas Reed', role: 'supporting', award: true } ] },
  { _id: 'mov-003', sku: 'CV-HD-003', title: 'Sabor de la Costa', year: 2021, genre: ['Drama'], critic_rating: 7.9, distributor: 'Solstice Films',
    director: { name: 'Ana Luna', award: false },
    specs: { resolution: '1080p', audio_tracks: ['en-US','es-MX'], runtime_min: 102, codec: 'H.264', hdr: false },
    cast: [ { name: 'Rosa Díaz', role: 'lead', award: true } ] },
  { _id: 'mov-004', sku: 'CV-4K-004', title: 'Gravedad Roja', year: 2016, genre: ['Sci-Fi'], critic_rating: 8.7, distributor: 'Helix Entertainment',
    director: { name: 'Diego Marín', award: true },
    specs: { resolution: '4K-HDR', audio_tracks: ['en-US'], runtime_min: 144, codec: 'H.265', hdr: true },
    cast: [ { name: 'Karim Sato', role: 'lead', award: false }, { name: 'Priya Nair', role: 'supporting', award: true } ] },
  { _id: 'mov-005', sku: 'CV-4K-005', title: 'Estación Norte', year: 2025, genre: ['Sci-Fi','Drama'], critic_rating: 6.9, distributor: 'Northline Media',
    director: { name: 'Sofía Cárdenas', award: true },
    specs: { resolution: '4K-HDR', audio_tracks: ['en-US','es-MX'], runtime_min: 128, codec: 'H.265', hdr: true },
    cast: [ { name: 'Mateo Sol', role: 'lead', award: false } ] },
  { _id: 'mov-006', sku: 'CV-HD-006', title: 'El Último Tren', year: 2023, genre: ['Drama','Thriller'], critic_rating: 7.6, distributor: 'Railwave Studios',
    director: { name: 'Tomás Vega', award: false },
    specs: { resolution: '4K-HDR', audio_tracks: ['en-US','es-MX','en-CA'], runtime_min: 119, codec: 'H.265', hdr: true },
    cast: [ { name: 'June Park', role: 'lead', award: false }, { name: 'Caleb Ford', role: 'supporting', award: false } ] },
  { _id: 'mov-007', sku: 'CV-4K-007', title: 'Marea de Acero', year: 2022, genre: ['Action','Sci-Fi'], critic_rating: 8.1, distributor: 'Saltmarine Pictures',
    director: { name: 'Ingrid Holt', award: true },
    specs: { resolution: '4K-HDR', audio_tracks: ['en-US','es-MX'], runtime_min: 133, codec: 'H.265', hdr: true },
    cast: [ { name: 'Caleb Ford', role: 'lead', award: false }, { name: 'Liam Cruz', role: 'supporting', award: true } ] },
  { _id: 'mov-008', sku: 'CV-HD-008', title: 'Cuerdas de Seda', year: 2020, genre: ['Drama'], critic_rating: 8.3, distributor: 'Loom Cinema',
    director: { name: 'Haru Tanaka', award: false },
    specs: { resolution: '1080p', audio_tracks: ['en-US','es-MX','ja-JP'], runtime_min: 110, codec: 'H.264', hdr: false },
    cast: [ { name: 'Mara Kin', role: 'lead', award: true }, { name: 'June Park', role: 'supporting', award: false } ] },
  { _id: 'mov-009', sku: 'CV-4K-009', title: 'Horizonte Cero', year: 2018, genre: ['Sci-Fi','Drama'], critic_rating: 7.4, distributor: 'Axiom Releasing',
    director: { name: 'Noor Khan', award: false },
    specs: { resolution: '4K-HDR', audio_tracks: ['en-US','es-MX'], runtime_min: 156, codec: 'H.265', hdr: true },
    cast: [ { name: 'Priya Nair', role: 'lead', award: false }, { name: 'Tomas Ruiz', role: 'supporting', award: false } ] },
  { _id: 'mov-010', sku: 'CV-HD-010', title: 'Café de Medianoche', year: 2017, genre: ['Drama','Thriller'], critic_rating: 7.2, distributor: 'Central City Films',
    director: { name: 'Léa Moreau', award: false },
    specs: { resolution: '1080p', audio_tracks: ['en-US','es-MX','fr-FR'], runtime_min: 108, codec: 'H.264', hdr: false },
    cast: [ { name: 'Rosa Díaz', role: 'lead', award: true }, { name: 'Mateo Sol', role: 'supporting', award: false } ] },
];

/* ----------------------- playback_sessions ----------------------- */
/* REFERENCIA al usuario (user_id) y a la película (movie_id)        */
const playback_sessions = [
  { _id: 'sess-001', user_id: 'user-001', movie_id: 'mov-001', started_at: new Date('2026-11-20T20:00:00Z'), duration_min: 132, country: 'MX', score: 5 },
  { _id: 'sess-002', user_id: 'user-001', movie_id: 'mov-004', started_at: new Date('2026-11-21T21:00:00Z'), duration_min: 140, country: 'MX', score: 4 },
  { _id: 'sess-003', user_id: 'user-002', movie_id: 'mov-001', started_at: new Date('2026-11-20T19:30:00Z'), duration_min: 90,  country: 'ES', score: 4 },
  { _id: 'sess-004', user_id: 'user-002', movie_id: 'mov-002', started_at: new Date('2026-11-22T22:00:00Z'), duration_min: 145, country: 'ES', score: 5 },
  { _id: 'sess-005', user_id: 'user-003', movie_id: 'mov-003', started_at: new Date('2026-11-19T18:00:00Z'), duration_min: 100, country: 'MX', score: 5 },
  { _id: 'sess-006', user_id: 'user-003', movie_id: 'mov-008', started_at: new Date('2026-11-23T17:00:00Z'), duration_min: 108, country: 'MX', score: 4 },
  { _id: 'sess-007', user_id: 'user-004', movie_id: 'mov-004', started_at: new Date('2026-11-21T20:00:00Z'), duration_min: 144, country: 'JP', score: 5 },
  { _id: 'sess-008', user_id: 'user-004', movie_id: 'mov-001', started_at: new Date('2026-11-24T19:00:00Z'), duration_min: 120, country: 'JP', score: 4 },
  { _id: 'sess-009', user_id: 'user-005', movie_id: 'mov-005', started_at: new Date('2026-11-22T21:00:00Z'), duration_min: 128, country: 'MX', score: 3 },
  { _id: 'sess-010', user_id: 'user-005', movie_id: 'mov-007', started_at: new Date('2026-11-25T20:00:00Z'), duration_min: 133, country: 'MX', score: 4 },
  { _id: 'sess-011', user_id: 'user-006', movie_id: 'mov-006', started_at: new Date('2026-11-23T22:00:00Z'), duration_min: 115, country: 'US', score: 4 },
  { _id: 'sess-012', user_id: 'user-006', movie_id: 'mov-001', started_at: new Date('2026-11-26T20:00:00Z'), duration_min: 138, country: 'US', score: 5 },
  { _id: 'sess-013', user_id: 'user-007', movie_id: 'mov-006', started_at: new Date('2026-11-24T23:00:00Z'), duration_min: 60,  country: 'US', score: 3 },
  { _id: 'sess-014', user_id: 'user-009', movie_id: 'mov-009', started_at: new Date('2026-11-25T18:00:00Z'), duration_min: 150, country: 'MX', score: 4 },
];

db.users.insertMany(users);
db.media_catalog.insertMany(media_catalog);
db.playback_sessions.insertMany(playback_sessions);

// Resumen reproducible
print('=== cineverse_db seeded ===');
print('users:             ' + db.users.countDocuments());
print('media_catalog:     ' + db.media_catalog.countDocuments());
print('playback_sessions: ' + db.playback_sessions.countDocuments());
