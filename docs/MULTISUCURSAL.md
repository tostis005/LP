# Fidelización multisucursal: un solo motor

## Modelo y uso
- Cada establecimiento mantiene dirección, personal, horario, menú y contrato propios.
- La estructura de grupo usa parent_business_id. Vincular locales no concede acceso; el personal conserva sus permisos por local y se puede invitar a varios con el formulario existente.
- El administrador de plataforma configura la tarjeta común desde la empresa matriz. Se seleccionan locales compatibles en moneda y tipo; el borrador requiere confirmación explícita de activación.
- Activar solo es posible si los locales que se incorporan no tienen tarjetas previas. No se fusionan ni modifican saldos históricos automáticamente. Los grupos activos pueden añadir nuevos locales sin tarjetas ni campañas locales pendientes, desde el mismo formulario. Retirar establecimientos activos o incorporar tarjetas históricas requiere migración.
- El programa común tiene una sola membresía y saldo por cliente. Se utiliza el QR normal y el mismo motor de compras, premios, cupones, idempotencia y reversión. Las reglas se editan en la matriz.
- La caja registra el local real en operation_business_id, incluso offline. El alta registra signup_business_id; los movimientos históricos conservan el fallback a business_id.
- Los reportes permiten elegir una o varias sucursales autorizadas; separan monedas y unidades, deduplican personas, incluyen detalles de transacciones y clientes, y permiten exportar movimientos con el local.
- La ficha pública mantiene la dirección y menú del local y muestra el diseño y reglas de la tarjeta común.

## Límites
- La migración de tarjetas locales preexistentes no está automatizada. Se debe conciliar cada saldo y derecho adquirido.
- Las campañas manuales del programa común se gestionan desde la matriz y pueden segmentarse por locales de alta o compras verificadas. Se mantiene el consentimiento del programa, la deduplicación, la tarifa y la confirmación de audiencia existentes. No se comparten permisos comerciales entre programas independientes. La vista de facturación agrupa contratos y consumo autorizado por moneda. No modifica los contratos ni crea cobros o facturas conjuntas; la modalidad de pago de la cadena requiere acordar el pagador y validar Stripe.
- En la vista de clientes consolidada no se suman los saldos de tarjetas independientes ni los importes por cliente en distintas monedas. Los totales financieros por moneda permanecen en Resumen.
- Antes de desplegar: validar CI y realizar una prueba de caja y alta pública en un grupo de prueba, incluido un dispositivo offline.
