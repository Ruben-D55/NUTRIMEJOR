# Fuente del catálogo global de alimentos

## Fuente seleccionada

NUTRIMEJOR utilizará **USDA FoodData Central** como fuente global inicial. Es administrada por el Agricultural Research Service del USDA y ofrece API y descargas de datos.

- Fuente: <https://fdc.nal.usda.gov/>
- Licencia: CC0 1.0 Universal (dominio público).
- Atribución recomendada: U.S. Department of Agriculture, Agricultural Research Service. FoodData Central.
- Alcance inicial: alimentos Foundation/SR Legacy, nutrientes por 100 g y porciones con peso en gramos.

## Mapeo inicial

| FoodData Central | NUTRIMEJOR |
| --- | --- |
| 1008 | `energy_kcal` |
| 203 | `protein_g` |
| 204 | `fat_g` |
| 205 | `carbohydrate_g` |
| 291 | `fiber_g` |
| 307 | `sodium_mg` |

Cada alimento se importa como `GLOBAL`, con `SourceName`, `SourceReference`, `LicenseName` y el identificador FDC. Los alimentos profesionales u organizacionales no se sobrescriben.

## Normalización

Después de descargar el JSON de FoodData Central, ejecutar:

```powershell
node scripts/normalize-fooddata-central.mjs .\fooddata.json .\fooddata-central.normalized.json
```

El resultado debe revisarse antes de ejecutar la carga SQL/API. El normalizador elimina duplicados por FDC ID, conserva porciones válidas y descarta nutrientes que todavía no tienen código local.

La carga definitiva requiere revisar categorías, idioma, porciones y cobertura de micronutrientes. La atribución de USDA debe permanecer visible en la documentación del producto.
