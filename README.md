# Ciudadanía Algorítmica

- `novedades.json` y `cambios.json`: textos aprobados. Cambiarlos en `main` es publicarlos.
- `recoger.py`: consulta las fuentes cada día, sin IA. Escribe `estado.json` (fechas, fallos, enlaces caídos, cambios en normas), `candidatos.json` (títulos encontrados) y `cola.md` (los pendientes, lo más importante primero).
  - Lee del BOE los títulos y el texto completo de leyes y reales decretos; en Cellar, los actos nuevos, los cambios en las normas citadas, las transposiciones y las sentencias.
  - `--enlaces` comprueba también que exista el apartado (`#a35`). EUR-Lex se comprueba en Cellar y los DOI bloqueados, en Crossref.
  - `--vigila` falla, y GitHub avisa por correo, el mismo día en que una fuente no responde o un enlace se da por caído.
- Para sacar un título de la cola, cambiar su `estado` en `candidatos.json` a `usado` o `descartado`, con su `motivo`.
- Campos de una norma: `celex` (se vigila en la UE), `preceptos` (solo avisa si cambian esos artículos), `mas` (enlaces adicionales).
- `citas.js`: menciones a normas que se convierten en enlaces. `prueba-citas.js` falla si una carta cita una norma sin enlace.
- `herramientas.js`: textos y datos de las herramientas interactivas, en los dos idiomas. Cada ficha nueva de `normativa` necesita una línea en `FUERZA` (fuerza jurídica y competencias); si falta, `validar.py` lo dice.
- `banco.js`: 24 preguntas, nuestros resultados de aprendizaje (`RA`) y los enunciados de DigComp 3.0 que citan (`DC`). `RAQ` y `RAS` asignan un resultado a cada pregunta del test y de la sala, por orden. `validar.py` comprueba códigos, equilibrio de longitudes y que español e inglés coincidan.
- `labs.js`: textos y reglas de los tres laboratorios añadidos. `prueba-labs.js` comprueba que cada reto se puede superar y que los atajos no sirven.
- `prueba-auditoria.js` y `prueba-recogida.py`: un control por hallazgo de la auditoría del 25-12-2026 (D02 a D30 y P01 a P10). Con un tercer argumento, o el primero en la de Python, ejecutan solo ese hallazgo.
- `prueba-herramientas.js`: las recorre en navegador, en ordenador y móvil.
- `rutas.json`: dirección de cada vista en los dos idiomas. `"indexar": false` la deja fuera del mapa del sitio y pide a los buscadores que no la muestren. Los enlaces antiguos (`/#aula`) siguen funcionando.
- `paginas.js`: se ejecuta después de `build.py`. Abre cada página de `publica/` en un navegador y guarda en ella su título, su descripción y su texto, para que se lea sin JavaScript, y dibuja su imagen para compartir (`imagenes/`).
- Cada novedad tiene su página (`/novedades/<id>/`). El RSS y el calendario enlazan a la web. Hasta que `revisado` es `true`, la página no se ofrece a los buscadores.
- `prueba-difusion.js`: comprueba direcciones, imágenes, avisos y navegación.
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
