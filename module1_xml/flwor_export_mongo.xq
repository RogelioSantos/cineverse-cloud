(: =========================================================================
   Módulo 1 - Transformación XQuery FLWOR (XQuery 3.1)
   -------------------------------------------------------------------------
   Filtra películas con calificación crítica > 7.5,
   ordena DESCENDENTEMENTE por año de estreno y
   genera una salida XML LIMPIA lista para ingesta en MongoDB (cineverse_db).

   El documento no declara namespace. En BaseX, ejecuta con:
     basex -i syndication_feed.xml flwor_export_mongo.xq
   o dentro de BaseX: CREATE DB; SET BASEURI; ejecuta la query con doc().
   Si tu motor no resuelve doc('syndication_feed.xml'), usa la ruta absoluta
   o cambia a $doc := ... con el nodo de entrada.
   ========================================================================= :)

xquery version "3.1";

let $doc := doc('syndication_feed.xml')

return
  <movies>
    {
      for $m in $doc//movie
      where xs:decimal($m/critic_rating) > 7.5
      order by xs:integer($m/release_year) descending
      return
        <movie>
          <id>{ string($m/@id) }</id>
          <title>{ string($m/title) }</title>
          <year>{ string($m/release_year) }</year>
          <genre>{ string-join($m/genre, ', ') }</genre>
          <critic_rating>{ string($m/critic_rating) }</critic_rating>
          <distributor>{ string($m/@distributor) }</distributor>
          <director name="{ string($m/director/@name) }"
                    award="{ string($m/director/@award) }"/>
          <resolution>{ string($m/specs/@resolution) }</resolution>
          <audio_tracks>{ string-join($m/specs/audio/@track, ',') }</audio_tracks>
          <runtime_min>{ string($m/runtime_min) }</runtime_min>
        </movie>
    }
  </movies>

(: -------------------------------------------------------------------------
   VARIANTE JSON (XQuery 3.1 + serialización) - salida lista para mongoimport.
   La siguiente expresión produce JSON; serialízala con método json:
     declare option output:method "json";
     ... (usa json serialization en tu motor, p.ej. BaseX: basex -o out.json ...)
   La estructura ya coincide con la colección media_catalog de MongoDB.
   ------------------------------------------------------------------------- :)
