# Fidelización multisucursal: un solo motor
## Modelo
- Cada establecimiento conserva su business_id, dirección, personal, horarios y contrato.
- El grupo usa parent_business_id; la vinculación no otorga permisos.
- El propietario de la tarjeta/programa permanece en loyalty_memberships.business_id y loyalty_transactions.business_id.
- operation_business_id registra el local físico. Las operaciones históricas usan COALESCE(operation_business_id,business_id); no se reescriben.
- Una futura tarjeta global usará una sola membresía por cliente y programa común. No se duplicarán saldos ni se crearán tablas de transacciones paralelas.
## Entregado en esta fase
Atribución física inmutable de nuevas operaciones, incluidas las realizadas offline y los canjes, más informes por local, moneda y unidad de fidelización. El disparador aún rechaza operaciones entre negocios distintos.
## Activación de tarjeta global: requisitos pendientes
1. Alcance explícito y opt-in: implementado como borrador administrativo con validación dinámica de tipo, moneda, pertenencia y tarjetas existentes. El borrador no concede acceso, no redirige altas ni fusiona saldos. Falta conectar el alcance al motor tras completar los siguientes requisitos.
2. Resolver altas públicas a una membresía canónica, mostrar una sola tarjeta y preservar el consentimiento.
3. Seleccionar el establecimiento real de caja cuando un empleado tenga varios; comprobar su autorización local y el alcance del programa, tanto en línea como offline (incluidas revisiones e idempotencia).
4. Reutilizar los bloqueos y controles de saldo, canjes, cupones, premios intermedios y reversiones. Ajustar el índice de tickets y límites por establecimiento cuando corresponda.
5. Ajustar RLS, lectura de tarjeta, estadísticas individuales, notificaciones y automatizaciones para que nunca se conceda acceso a otra sucursal implícitamente.
6. Pruebas de concurrencia, canje cruzado, reversión, revocación, sincronización y migración de datos. Solo entonces exponer la configuración de tarjeta compartida.

## Núcleo de ejecución (siguiente fase)
Se incorpora un alcance activo separado del borrador, alta canónica, compras sincronizadas y canjes ordinarios por local. La función de activación sigue siendo interna y revocada a los roles de la API. Antes de habilitarla deben completarse la selección de caja, la caché de reglas comunes, la presentación pública de la tarjeta, los premios especiales, las reversiones locales y las pruebas integradas. No se despliega ni se activa automáticamente.

La caja y el alta pública ya integran la resolución del programa común, selección del local, reglas offline y canjes ordinarios. La activación sigue bloqueada para producción: pendientes los premios intermedios y campañas cruzados, los reportes detallados y el flujo de migración de tarjetas existentes.

Se integra la activación explícita para grupos sin tarjetas locales previas y los premios normales, intermedios, cupones y regalos de automatización en la caja común. La conversión de saldos existentes sigue protegida y requiere una migración separada.
