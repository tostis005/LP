# Kreyvi para Android y iOS — primera versión

El backend actual de Next.js/PostgreSQL no se modifica ni se empaqueta. Ambos
clientes nativos abren https://kreyviapp.com/entrar mediante WebView/WKWebView,
con almacenamiento de sesión, permisos de cámara y ubicación en primer plano y
restricción de navegación interna al dominio oficial. El icono es el de Kreyvi.

Identificador propuesto: com.kreyviapp.kreyvi (confirmar que está libre en
ambas cuentas antes de la primera publicación; no cambiarlo después).

## Ubicación
En Ajustes > Negocios cercanos el cliente puede activar o desactivar la
ubicación automática. Con consentimiento, el mapa se centra al entrar y
la cartera puede mostrar la tarjeta propia de un negocio cercano.
Se evalúa la proximidad en memoria del dispositivo, nunca se suben las
coordenadas ni se crea historial. Una ubicación imprecisa no genera avisos.
La observación se detiene al ocultar la pantalla. No hay geofencing en
segundo plano, notificaciones push nativas FCM/APNs ni avisos con la app
cerrada. El Web Push de la PWA no debe considerarse equivalente a push nativo.
Esta decisión evita solicitar ubicación permanente solo para promociones,
lo cual puede incumplir la política de Google Play.

## Android
Desde GitHub Actions (flujo Kreyvi Mobile) o localmente con JDK 17,
SDK Android 36 y Gradle 8.13:
```bash
cd mobile/android
gradle :app:assembleDebug :app:bundleRelease
```
El APK debug es solo para instalar y probar. El AAB release sin firma no se
puede enviar a Play Console. Configurar una clave de subida propia y los
secretos GitHub ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD,
ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD, nunca en el repositorio. Activar
Play App Signing en la cuenta de desarrollador. Conservar la clave original
fuera de Git, cifrada y con copia de seguridad.

## iOS
Necesita macOS con Xcode 26, XcodeGen, y una cuenta Apple Developer para firmar.
```bash
cd mobile/ios
bash generate-icon.sh
xcodegen generate
xcodebuild -project Kreyvi.xcodeproj -scheme Kreyvi -configuration Debug -sdk iphonesimulator CODE_SIGNING_ALLOWED=NO build
```
El proyecto de Xcode se genera desde project.yml. Para distribuir, abrir
Kreyvi.xcodeproj, seleccionar el equipo de Apple Developer y habilitar firma
automática, seleccionar dispositivo genérico iOS, Archive, Distribute App
(App Store Connect) y enviar a TestFlight. El identificador debe estar
registrado. No se genera un IPA para la tienda sin certificados válidos.

## Comprobar antes de publicar
- Probar hardware Android/iPhone: login, recuperación de cuenta, QR/cámara,
  enlaces de mapa, permisos aceptados, denegados y revocados, ubicación exacta
  y aproximada, funcionamiento con internet interrumpido, diseño y safe areas.
- Probar la PWA por separado y desplegar los cambios web de esta rama solo tras
  la revisión y las pruebas de LP. Sin desplegarlos, la app abre la web existente
  pero no ofrece la nueva preferencia de proximidad.
- Verificar política de privacidad, declaraciones Data Safety y App Privacy,
  instrucciones de eliminación de cuenta, acceso de revisión y screenshots.
- Verificar condiciones de tienda para compras de servicios digitales dentro
  de las áreas de negocio, en especial Stripe, antes de habilitarlas en apps.
- La aprobación no está garantizada: Apple exige funcionalidad adecuada más
  allá de un simple sitio, y puede solicitar más integración nativa.
- Ninguna credencial de producción debe enviarse al cliente o quedar en Git.

## Segunda fase
Si la política de tienda permite la finalidad, añadir geofencing explícito y
optativo, y notificaciones push nativas FCM/APNs con registro y revocación por
dispositivo. No reutilizar los consentimientos de Web Push como si fueran
consentimientos de ubicación o de avisos nativos.
