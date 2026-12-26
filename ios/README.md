# Kreyvi 1.3 para iPhone

Primera versión de prueba para iOS 17 o posterior. Incluye inicio de sesión con una cuenta de cliente existente, tarjetas, bandeja y controles de avisos en SwiftUI. El detalle de las tarjetas, los QR, los canjes, las preferencias comerciales y el mapa usan la web de Kreyvi dentro de la app. Los datos de la cuenta son reales. No hay avisos de proximidad.

## Prueba local sin notificaciones remotas

1. Usa un Mac con Xcode actualizado y Homebrew. Instala XcodeGen con `brew install xcodegen`.
2. Desde Terminal, en la carpeta ios descomprimida, ejecuta `bash Preparar.command`. Espera a que Xcode resuelva las dependencias.
3. En Xcode, añade tu cuenta Apple en Settings → Accounts. Selecciona Kreyvi → Signing & Capabilities, activa Automatically manage signing y elige tu equipo. Si la cuenta personal necesita otro identificador, usa uno único temporal para la prueba local.
4. Conecta el iPhone, acepta la confianza y activa el modo de desarrollador si lo solicita. Selecciona el dispositivo y pulsa Run. Con firma personal gratuita, vuelve a instalar cada siete días.
5. Inicia sesión. Comprueba la cartera, el QR de una tarjeta y la bandeja. Desliza hacia abajo para actualizar.

## Prueba de avisos y distribución

1. Con una membresía Apple Developer activa registra com.kreyviapp.ios con Push Notifications. Si el identificador está ocupado, actualiza también project.yml y la comprobación del script.
2. En el proyecto kreyvi de la consola de Firebase, añade una aplicación Apple con ese identificador. Guarda GoogleService-Info.plist en ios/Kreyvi antes de repetir el script. No guardes claves privadas en el proyecto.
3. Crea una clave APNs en Apple Developer y súbela directamente a la configuración de Cloud Messaging para los entornos que vas a probar. Necesitas el Key ID y Team ID.
4. Ejecuta de nuevo bash Preparar.command, selecciona tu equipo de pago y comprueba Push Notifications. El servidor necesita la integración iOS de la rama ios/kreyvi-native-1-3 desplegada. La versión anterior del servidor no registra dispositivos Apple.
5. En el iPhone, elige Ajustes → Activar avisos. Permite los avisos. Pulsa Enviar prueba y comprueba el aviso con la app en primer plano y bloqueando el teléfono. Revisa también la apertura del detalle, el cierre de sesión y el cambio de cuenta.
6. Para TestFlight crea la ficha en App Store Connect. En Xcode elige un destino de dispositivo, Product → Archive → Distribute App → App Store Connect → Upload. Añade la compilación a un grupo interno en TestFlight. Mantén la versión pública 1.3 e incrementa solamente el número de compilación para cada nueva subida.
7. Antes de solicitar revisión valida la privacidad y eliminación de cuenta, la sesión en las pantallas web, los flujos de registro y recuperación, los permisos, la accesibilidad y los requisitos de la tienda. Prepara capturas y una cuenta de revisión. Esta entrega no se ha compilado en Xcode ni validado en un dispositivo.
