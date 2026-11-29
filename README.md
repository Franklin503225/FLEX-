# FLEX — proyecto inicial ampliado

Aplicación móvil inicial con Expo + React Native + Supabase.

## Qué incluye esta versión
- Identidad visual FLEX (negro y verde neón).
- Pantalla de bienvenida, registro e inicio de sesión por correo.
- Navegación inicial: Inicio, Buscar, Crear, Chat y Perfil.
- Historias y publicaciones de demostración.
- Perfil conectado a la tabla `profiles` de Supabase.
- Estructura base para ampliar la aplicación.

## Qué todavía NO está implementado
Las historias reales con expiración, carga de fotos/videos, chat en tiempo real, llamadas, filtros y transmisiones en vivo todavía requieren desarrollo, configuración de almacenamiento, permisos, servicios y pruebas. Las pantallas de Buscar/Chat y la publicación de contenido son prototipos visuales; no se deben presentar como funciones terminadas.

## Configuración
1. Instala dependencias con `npm install`.
2. Copia `.env.example` a `.env`.
3. Añade la URL del proyecto y la clave `publishable` de Supabase.
4. Ejecuta `npx expo start`.
5. Escanea el QR con Expo Go para probar en tu iPhone.

No incluyas claves `secret` o `service_role` en la aplicación.

## Publicación
Para preparar App Store y Google Play aún hay que configurar identificadores de paquete, iconos, permisos, privacidad, pruebas, compilaciones EAS y cuentas de desarrollador. Esta descarga no es todavía una versión lista para publicar.
