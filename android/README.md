# Kreyvi para Android

Usa JDK 17, Gradle 8.9 y Android SDK 35. Coloca google-services.json de com.kreyviapp.preview en android/ y el icono kreyvi-install-k6-192.png en android/src/main/res/drawable/icon.png. Ejecuta gradle assembleDebug desde android/. Conserva la clave de firma fuera del repositorio.

El servidor usa la cola de campañas existente y requiere Web Push habilitado y configurado. Activa Firebase Cloud Messaging API en kreyvi. Configura KREYVI_FCM_CREDENTIALS_FILE con la ruta de un secreto montado de solo lectura en el contenedor. La cuenta de servicio del proyecto necesita cloudmessaging.messages.create. También se admite KREYVI_FCM_SERVICE_ACCOUNT con el JSON en el gestor de secretos. Reinicia el servicio. Nunca incluyas la clave privada en el APK.

Los dispositivos Android usan un identificador interno con el prefijo https://fcm.googleapis.com/kreyvi-native/v1/ en la tabla de suscripciones. El servidor envía por HTTP v1 y la app comprueba que el mensaje corresponde a la sesión activa. En Ajustes activa los avisos y prueba con la app abierta y en segundo plano. La aceptación por Firebase no confirma la entrega.
