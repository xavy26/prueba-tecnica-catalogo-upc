# Extractos de conversación que cambiaron una decisión

## 1. El CSV no se puede cargar «tal cual»

Tras analizar `productos.csv` (120 filas) la IA informó:

> HU-01 pide cargar todas las filas, pero las reglas de negocio exigen UPC único de 12 dígitos, categoría y subcategoría
> obligatorias y subcategoría perteneciente a la categoría. **No se pueden cumplir las dos cosas a la vez en la tabla `products`.**

Hallazgos concretos: 2 UPC repetidos, `Id` repetidos (2 y 50), UPC como `4.24E+11` o con la letra O, cero inicial perdido,
fecha `2026-02-30`, fila con coma sin comillas, categoría o subcategoría vacías o cruzadas.

**Decisión:** tabla de staging con las 120 filas crudas + `products` íntegro. Descartada la alternativa de quitar el `UNIQUE`.

## 2. Requisitos inseguros del PDF

> El PDF ordena varios patrones inseguros. Se implementan (son requisito evaluado) con la mitigación mínima que no los rompe.

Lista: login por GET con la contraseña en la URL, token sin expiración, `X-Jwt-Secret` enviado por el cliente,
contraseñas legibles en BD, `GET` que elimina, error 500 con detalle técnico, CORS abierto.

**Decisión:** cumplirlos y documentar cada riesgo. Única mitigación que sí cabe sin romper el requisito: la API solo acepta
`X-Jwt-Secret` si es igual a su `JWT_SECRET`.

## 3. Al implementar, el plan resultó correcto en cifras

El plan estimaba «~109 cargadas, ~10 rechazadas». Al ejecutar `npm run load`: **109 cargadas, 1 repetida, 10 rechazadas,
2 con aviso**; segunda ejecución: 0 nuevas. La estimación del plan se confirmó con el código, no se dio por buena.

## 4. Un registro falso en esta documentación

Al cerrar la fase 1, la IA releyó `ia/README.md` y encontró que una fila atribuía a la IA «inferir la pertenencia por
mayoría de pares», algo que nunca propuso. La corrigió en el commit `docs(ia): corregir registro de decisión de pertenencia`
y lo dejó anotado en «Errores de la IA».

## 5. La prueba de instalación desde cero encontró un problema que la prueba normal no veía

> Al arrancar el Front desde un clon limpio, Next 16 imprimió «Could not validate that a segment in your UI has instant navigation».

Corregirlo exigió renderizar siempre `children` en el layout, lo que hizo fallar `next build` y destapó el estado
conservado entre sesiones. Detalle en `ia/README.md`, tabla «Errores de la IA detectados y corregidos».
