# Ciudadanía Algorítmica

- `novedades.json` y `cambios.json`: textos aprobados. Cambiarlos en `main` es publicarlos.
- `recoger.py`: consulta las fuentes cada día, sin IA. Escribe `estado.json` (fechas, fallos, enlaces caídos, cambios en normas), `candidatos.json` (títulos encontrados) y `cola.md` (los pendientes, lo más importante primero).
  - Lee del BOE los títulos y el texto completo de leyes y reales decretos; en Cellar, los actos nuevos, los cambios en las normas citadas, las transposiciones y las sentencias.
  - `--enlaces` comprueba también que exista el apartado (`#a35`). EUR-Lex se comprueba en Cellar y los DOI bloqueados, en Crossref.
  - Si una fuente falla, se repite una vez al final de la recogida. Solo si vuelve a fallar se anota el fallo.
  - `--vigila` falla, y GitHub avisa por correo, el mismo día en que una fuente no responde o un enlace se da por caído.
- Para sacar un título de la cola, cambiar su `estado` en `candidatos.json` a `usado` o `descartado`, con su `motivo`.
- Campos de una norma: `celex` (se vigila en la UE), `preceptos` (solo avisa si cambian esos artículos), `mas` (enlaces adicionales). En normas, plazos y novedades, `en.url` es el enlace de la versión inglesa, si la fuente tiene una edición en cada idioma.
- `citas.js`: menciones a normas y organismos que se convierten en enlaces. `prueba-citas.js` falla si una carta cita una norma sin enlace.
- `herramientas.js`: textos y datos de las herramientas interactivas, en los dos idiomas. Cada ficha nueva de `normativa` necesita una línea en `FUERZA` (fuerza jurídica y competencias); si falta, `validar.py` lo dice.
  - `AUTON`: derechos ante la Administración de cada comunidad. Al añadir una, su `id` necesita también una petición en `cartas.js` (`adm.reg`, en los dos idiomas) y su cita en `citas.js`.
  - `PROPIAS`: reglas que una comunidad añade para sus centros educativos.
  - `CENTRO` y `ACUDE`: usos de la IA en centros educativos y a quién acudir. Se cita la página impresa. El `#page=` se añade al abrir el enlace: escrito en el texto, `recoger.py` lo tomaría por un apartado y avisaría de que no existe.
- `banco.js`: 24 preguntas, nuestros resultados de aprendizaje (`RA`) y los enunciados de DigComp 3.0 que citan (`DC`). `RAQ` y `RAS` asignan un resultado a cada pregunta del test y de la sala, por orden. `UB` son los bloques del marco de la UNESCO para estudiantes y `UNE`, con cuáles se corresponde cada resultado. `validar.py` comprueba códigos, equilibrio de longitudes y que español e inglés coincidan.
- Dónde va la fuente de lo que dice la web, siempre en los dos idiomas:
  - `ORIGEN`, en `datos.js` y `datos.en.js`: obras de las que sale una idea (`l`) y obras que solo respaldan un dato (`a`). Se ven en Marco y en el Buscador. Cada título empieza por «Autoría (año). ». `k:"div"` marca un libro de divulgación, para que el Buscador no lo llame académico.
  - `CREDITO`, en los mismos archivos: la frase que acompaña a un texto o a un laboratorio adaptado de una obra.
  - `f`, en una pregunta: `[nombre, clave de NORMAS o dirección]`, o una lista de ellas. Se ve con la respuesta y se copia con la pregunta.
  - `FUENTES`: marcos, informes y páginas oficiales. Las normas y los criterios de autoridades van en `normativa`.
- `prueba-fuentes.js`: un control por hallazgo de la revisión de fuentes del 30-12-2026 (F01 a F08). Con un tercer argumento ejecuta solo ese.
  - F03 falla si una pregunta no lleva fuente ni está en `SIN`, la lista de las que piden un criterio y no un dato.
  - F06 falla si se enlaza un documento que no está en el Buscador ni en la Agenda. Se le pone ficha o se añade a `FUERA`.
- `labs.js`: textos y reglas de los tres laboratorios añadidos. `prueba-labs.js` comprueba que cada reto se puede superar y que los atajos no sirven.
- `prueba-auditoria.js` y `prueba-recogida.py`: un control por hallazgo de la auditoría del 25-12-2026 (D02 a D30 y P01 a P10), A21, de la del 1-1-2027, P11, del corte de Cellar de ese día, CIU05, de la propuesta del 2-1-2027, y TJ1 y TJ3, de dos cambios que salen de un libro sobre teoría de juegos (2-1-2027). Con un tercer argumento, o el primero en la de Python, ejecutan solo ese hallazgo.
- `prueba-herramientas.js`: las recorre en navegador, en ordenador y móvil.
- `rutas.json`: dirección de cada vista en los dos idiomas. `"indexar": false` la deja fuera del mapa del sitio y pide a los buscadores que no la muestren. Los enlaces antiguos (`/#aula`) siguen funcionando.
- `paginas.js`: se ejecuta después de `build.py`. Abre cada página de `publica/` en un navegador y guarda en ella su título, su descripción y su texto, para que se lea sin JavaScript, y dibuja su imagen para compartir (`imagenes/`) y los iconos.
- Cada novedad tiene su página (`/novedades/<id>/`). El RSS y el calendario enlazan a la web. Hasta que `revisado` es `true`, la página no se ofrece a los buscadores.
- `prueba-difusion.js`: comprueba direcciones, imágenes, avisos y navegación.
- `logotipo.svg`: el logotipo. De este archivo salen la marca de la cabecera, los iconos (`favicon.ico`, `icono.svg`, `apple-touch-icon.png`) y la marca de las imágenes para compartir. Para cambiarlo basta con sustituirlo por otro cuadrado.
- `tema.js`: fondo claro u oscuro. Sigue al dispositivo hasta que alguien pulsa el botón de la cabecera, y guarda lo elegido solo en el navegador. Los colores de los dos fondos están en la primera línea de `style.css`.
- `contador.js`: avisa a GoatCounter (código `ciudadaniaalgoritmica`) de cada página abierta y escribe el total al pie. Sin cookies, y solo en el dominio de verdad. Lo cuenta el aviso legal (`LEGAL`, en `datos.js` y `datos.en.js`).
- `prueba-aspecto.js`: comprueba el logotipo, los iconos, el cambio de fondo y el contador en todas las páginas.
- `avisar.py`: después de cada publicación, dice a los buscadores qué páginas han cambiado (IndexNow; Google no lo usa). Si se activa, anuncia en Bluesky y Telegram las novedades con `revisado: true`: una al día como mucho y solo las de los últimos 30 días. `avisos.json`, en la web publicada, guarda lo ya avisado. `prueba-avisos.py` lo comprueba sin red.
  - Bluesky: variable `BLUESKY_USUARIO` y secreto `BLUESKY_CLAVE` (una contraseña de aplicación, no la de la cuenta).
  - Telegram: variable `TELEGRAM_CANAL` (`@canal`) y secreto `TELEGRAM_CLAVE` (la del bot, que debe administrar el canal).
  - Se ponen en Settings > Secrets and variables > Actions. Borrar la variable apaga el canal.
- `build.py`: crea `publica/`. `validar.py`, `prueba-estado.py`, `prueba-niveles.js`: comprobaciones previas.
- Cuando se revise una norma con aviso de cambio, añadir el identificador del BOE o el CELEX a `cambios_vistos` en su ficha.

## Publicar en el dominio

1. GitHub Pages gratuito exige que el repositorio sea público. Con el plan Pro puede ser privado.
2. Settings > Pages > Source: GitHub Actions.
3. Verificar el dominio en los ajustes de Pages de la cuenta. GitHub da un registro TXT para OVH, que debe conservarse.
4. En Settings > Pages del repositorio, escribir `www.ciudadaniaalgoritmica.es` como dominio. Hacerlo antes de cambiar el DNS.
5. En la zona DNS de OVH, sustituir los registros web actuales. No tocar los MX ni los TXT del correo.

| Subdominio | Tipo | Destino |
|---|---|---|
| www | CNAME | jsprados.github.io. |
| (vacío) | A | 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 |
| (vacío) | AAAA | 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153 |

6. Cuando GitHub emita el certificado, activar «Enforce HTTPS».

Fuente: documentación de GitHub Pages sobre dominios propios.
