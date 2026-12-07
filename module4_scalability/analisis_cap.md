# Módulo 4: Distribución, Escalabilidad y Teorema CAP

## 1. Selección de Shard Key para `playback_sessions`

| Criterio | Candidata A: monótona (`{ started_at: 1 }` o `_id`) | Candidata B: zonal compuesta (`{ country: 1, user_id: 'hashed' }`) |
|---|---|---|
| Distribución de escrituras | Las sesiones nuevas siempre tienen la fecha más alta, así que todas se insertan en el último chunk, en un solo shard. | El hash de `user_id` reparte las inserciones entre varios shards. |
| Riesgo de *hot shard* | Alto: un shard recibe todo y además el balanceador le quita chunks, lo que lo carga más. | Bajo: aunque un país tenga mucho tráfico, dentro de su zona los usuarios se reparten por el hash. |
| Consultas por usuario | Buscar por `user_id` no usa la clave y se va a todos los shards. En cambio, los rangos de fecha salen rápidos. | Con `country` y `user_id` va a un solo shard. Solo con `user_id` pregunta a varios. |
| Localidad geográfica (zonas) | No se puede agrupar por región. | Se pueden hacer zonas por `country` para dejar los datos de cada región cerca de sus usuarios. |

**Decisión:** me quedo con la candidata B. `playback_sessions` recibe una sesión cada vez que alguien reproduce una película, así que lo que más pesa son las escrituras. Con la clave por fecha todas caerían en un shard y lo saturarían, y con `{ country: 1, user_id: 'hashed' }` se reparten. Además `country` y `user_id` ya vienen en cada documento del seed, así que no hay que cambiar el modelo. Lo que pierdo son los reportes por rango de fecha, pero en esta colección importan menos que las inserciones.

## 2. Replica Set de 3 nodos

```mermaid
flowchart TD
    APP["App de Cineverse<br/>(driver de MongoDB)"]
    subgraph RS["Replica Set rs0"]
        N1[("Nodo 1<br/>PRIMARIO")]
        N2[("Nodo 2<br/>secundario")]
        N3[("Nodo 3<br/>secundario")]
    end
    APP -- "escribe sesiones<br/>w: majority" --> N1
    N1 -- "copia del oplog" --> N2
    N1 -- "copia del oplog" --> N3
    N1 -. "heartbeat" .- N2
    N1 -. "heartbeat" .- N3
    N2 -. "heartbeat" .- N3
```

El primario recibe las escrituras y las anota en su oplog. Los dos secundarios copian ese oplog y aplican los mismos cambios, así que los tres nodos terminan con los mismos datos.

**Papel de `writeConcern: { w: 'majority' }`:** hace que MongoDB le avise a la aplicación que la escritura se hizo hasta que la mayoría de los nodos (2 de 3) ya la guardó. Si el primario se cae justo después, el dato ya está en un secundario y no se pierde cuando se elige al nuevo primario. Lo malo es que cada escritura tarda un poco más porque espera la confirmación. Lo usaría para datos que no se pueden perder, como las sesiones de reproducción.

**Elección automática ante caída del primario:** los nodos se mandan heartbeats cada 2 segundos. Si los secundarios llevan más de `electionTimeoutMillis` (10 segundos por defecto) sin saber nada del primario, uno se postula y pide votos. Gana si consigue la mayoría, o sea 2 de 3 votos, y tiene el oplog al día. Ese pasa a ser el nuevo primario y el otro secundario empieza a copiarlo. Mientras se elige no hay primario, así que las escrituras se detienen unos segundos. Cuando el nodo caído regresa, entra como secundario. Con 3 nodos aguanta que se caiga uno, pero si se caen dos ya no hay mayoría.

## 3. Matriz CAP simplificada

| Dominio | Prioridad | Modelo | Justificación |
|---|---|---|---|
| Catálogo / Streaming | AP | BASE | Lo importante es que siempre responda. Si una película nueva tarda unos segundos en verse para todos, no pasa nada, y los datos terminan igualándose (consistencia eventual). |
| Facturación / Licencias | CP | ACID | Un cobro no puede duplicarse ni perderse, y una licencia debe valer lo mismo en todos los nodos. Es mejor esperar o rechazar la operación que contestar algo inconsistente. |

## Conclusión

Cada parte del sistema necesita algo distinto. El catálogo y el streaming prefieren estar siempre disponibles aunque los datos lleguen un poco atrasados, y la facturación y las licencias prefieren ser consistentes aunque a veces tengan que esperar. En MongoDB eso se controla con la shard key, que reparte la carga, y con el write concern, que decide cuánta garantía tiene cada escritura. Para Cineverse usaría `{ country: 1, user_id: 'hashed' }` en `playback_sessions` y un replica set de 3 nodos con `w: 'majority'` para los datos que no se pueden perder.
