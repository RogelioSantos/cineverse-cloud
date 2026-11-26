# Módulo 1 — Datos Semiestructurados: XML, XPath y XQuery

Parte de **Cineverse Cloud**. Requiere un motor XQuery 1.0/3.1 (recomendado **BaseX**; también funciona **Saxon-HE**).

## Archivos

| Archivo | Descripción |
|---|---|
| `syndication_feed.xml` | Feed de sindicación: **6 películas de 6 distribuidoras distintas**, esquema heterogéneo (atributos, subdocumentos, arreglos). |
| `xpath_1_titulos_4k_esmx.xpath` | XPath 1: títulos en `4K-HDR` con pista de audio `es-MX`. |
| `xpath_2_directores_scifi_premiados.xpath` | XPath 2: directores con `@award="true"` en películas `Sci-Fi`. |
| `flwor_export_mongo.xq` | XQuery FLWOR: `critic_rating > 7.5`, `order by year descending`, salida XML limpia lista para MongoDB. |

## Ejecución con BaseX

```bash
# BaseX ya está instalado. Agrégalo a PATH, p.ej. en fish:
fish_add_path ~/basex/basex/bin
# o usa la ruta completa: ~/basex/basex/bin/basex ...
# (En CachyOS/Arch también hay paquete 'basex' en AUR.)

cd module1_xml

# XPath 1:
basex -i syndication_feed.xml xpath_1_titulos_4k_esmx.xpath
# XPath 2:
basex -i syndication_feed.xml xpath_2_directores_scifi_premiados.xpath

# XQuery FLWOR:
basex -i syndication_feed.xml flwor_export_mongo.xq
# Guardar salida:
basex -i syndication_feed.xml -o movies_export.xml flwor_export_mongo.xq
```

> Las líneas de comentario `(: ... :)` en `.xpath`/`.xq` son comentarios XQuery; el motor las ignora. Puedes abrir los archivos en BaseX GUI y ejecutarlos directamente.

## Namespace

`syndication_feed.xml` **no declara namespace**, así que `//movie`, `//movie[...]`, etc. funcionan directamente en BaseX sin registrar prefijos. (Si más adelante agregas un `xmlns`, registra el namespace con `declare default element namespace "...";`.)

## Resultado esperado

- **XPath 1:** `Aurora en el Vacío`, `Código Neón`, `Estación Norte`, `El Último Tren`. (4; `Sabor de la Costa` es 1080p, no 4K-HDR; `Gravedad Roja` no tiene es-MX.)
- **XPath 2:** `Elena Voss`, `Marcus Reyes`, `Diego Marín`, `Sofía Cárdenas`.
- **FLWOR (critic>7.5, year desc):** `CV-4K-001`, `CV-HD-006`, `CV-HD-003`, `CV-4K-002`, `CV-4K-004` (se excluye `CV-4K-005` con 6.9).

## Puente a MongoDB

La salida limpia del FLWOR coincide con la colección `media_catalog`. Ver `module2_mongodb/seed_cineverse_db.js`. Si tu motor serializa a JSON, usa `mongoimport --jsonArray`.
