# Ciudadanía Algorítmica

- `novedades.json` y `cambios.json`: textos aprobados. Cambiarlos en `main` es publicarlos.
- `recoger.py`: consulta las fuentes cada día, sin IA. Escribe `estado.json` (fechas, fallos, enlaces caídos, cambios en normas) y `candidatos.json` (títulos por revisar).
- `build.py`: crea `publica/`. `validar.py`, `prueba-estado.py`, `prueba-niveles.js`: comprobaciones previas.
- Cuando se revise una norma con aviso de cambio, añadir el identificador del BOE a `cambios_vistos` en su ficha.

## Publicar en el dominio

1. GitHub Pages gratuito exige que el repositorio sea público. Con el plan Pro puede ser privado.
2. Settings > Pages > Source: GitHub Actions. En Settings > Secrets and variables > Actions > Variables, crear `PUBLICAR` con el valor `si`.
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
