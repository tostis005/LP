# Tarjetas personales externas
Desde Mis tarjetas, enlace secundario Tarjeta externa. Cámara o foto local mediante ZXing, comprobación de lectura tras regenerar mediante BWIP-JS; se rechazan formatos que no superen la comprobación. No se envía ni conserva la foto, se revoca la URL temporal. Se guardan únicamente formato, valor exacto, nombre, color, favorito, propietario y fecha. La tarjeta no es una membresía ni tiene saldo, sellos, campañas, ni QR Kreyvi. El código se vuelve a generar en el cliente, incluyendo la vista offline de la cuenta previamente verificada. No se promete compatibilidad con códigos dinámicos, NFC, chip, banda magnética, lectores láser que no lean pantallas, ni tarjetas protegidas. Las acciones de alta/edición/borrado requieren conexión. El propietario puede cambiar nombre, color y favorito o eliminar el registro. Sin APIs externas ni IA.

Lectura reforzada para capturas verticales: TRY_HARDER, búsqueda por franjas, contraste múltiple, rotación y verificación de Code128 por checksum. Se distinguen errores de lectura y de regeneración. No se conserva ninguna captura.

Para Code128 estático se incorpora un decodificador independiente de anchuras con checksum y confirmación en dos filas, y un generador de barras negras con márgenes blancos. Los códigos impresos nunca se usan como sustituto. Paleta ampliada y selector nativo de color personalizado, tanto en alta como edición.

El selector de color personalizado es un panel visual directo de Kreyvi, con tonos neutros, vista previa inmediata y sin controles nativos de saturación ni campos técnicos.

La tarjeta externa usa el mismo detalle visual y transición reversible que las tarjetas Kreyvi. Al tocar su código se abre una vista blanca a pantalla completa; los códigos lineales aprovechan el ancho y los bidimensionales conservan su proporción. También funciona desde el modo offline.
