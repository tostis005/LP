# Imágenes ilustrativas de las cartas del catálogo

El script genera una fotografía gastronómica ilustrativa por nombre de plato normalizado, reutiliza imágenes de platos del mismo nombre y conserva fotografías originales cuando existen. Nunca usa una foto generada como foto del local.

- Auditoría sin peticiones: `npm run catalog:generate-menu-photos -- --dry-run`
- Generación explícita: con una clave OpenAI configurada en el entorno, `npm run catalog:generate-menu-photos -- --limit=20`
- Revisar y subir las imágenes WebP de `public/catalog/menu/` y el índice `lib/catalog-dish-photos.json` juntos.
- El límite acota las peticiones de pago de cada ejecución. Si se interrumpe, se conservan los resultados escritos.
- Sin imágenes generadas, permanece el pictograma existente. La aplicación no solicita imágenes a la API en tiempo de ejecución.
