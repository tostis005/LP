# Renovación visual Kreyvi — rollback

Versión anterior: `6032f2238a0fa8684a672c5311eed2e4333371ee`. Rama de respaldo: `rollback/visual-refresh-20261205`.

Cambio exclusivamente de interfaz. No hay migraciones ni cambios en cuentas, tarjetas, escáner o permisos. Las imágenes y los iconos de los negocios se conservan.

Para revertir, en una copia actualizada de main, ejecutar `git revert <SHA-del-commit-de-renovacion>` y `git push origin main`. El pipeline existente valida y despliega la reversión. No usar reset --hard ni forzar main, para conservar los cambios posteriores no relacionados.

La hoja `app/kreyvi-visual-refresh.css` concentra la apariencia global. La navegación conserva los destinos de cada perfil y las reglas de visibilidad de escritorio. El carrusel mantiene la rueda táctil, sin puntos de paginación.
