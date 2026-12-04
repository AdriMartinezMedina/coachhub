# Guía de publicación (Android e iOS)

## Flujo de trabajo

```bash
npm run cap:sync      # nuxt generate + cap sync (copia .output/public a android/ e ios/)
npm run cap:android   # abre Android Studio
npm run cap:ios       # abre Xcode (solo macOS)
npm run cap:assets    # regenera iconos y splash desde resources/
```

Iconos y splash salen de `resources/` con el logo del rediseño 0.9.0 (trofeo blanco sobre verde `pitch-700`; en modo oscuro, trofeo `pitch-400` sobre `turf-950`): `icon.png` y `icon-dark.png` (1024×1024), `splash.png` y `splash-dark.png` (2732×2732). `icon.svg` y `splash.svg` son las fuentes del modo claro. Si cambias alguno, ejecuta `npm run cap:assets`.

## Probar

- **Android**: Android Studio → Device Manager → crear emulador → Run. Comprueba botón atrás, deep link (`adb shell am start -a android.intent.action.VIEW -d "coachhub://ejercicios"`), compartir, háptica y el aviso del cronómetro con la app en segundo plano.
- **iOS** (Mac): Xcode → elegir simulador → Run. Deep link: `xcrun simctl openurl booted coachhub://ejercicios`.

## Google Play

1. Cuenta de Play Console (pago único).
2. Android Studio → Build → Generate Signed Bundle (AAB). Guarda el keystore fuera del repositorio y haz copia de seguridad.
3. Sube el AAB a una pista interna; completa ficha, política de privacidad, seguridad de los datos y clasificación de contenido.
4. Las cuentas personales nuevas exigen un periodo de pruebas cerradas antes de producción.
5. El `appId` (`capacitor.config.ts`) no se puede cambiar tras publicar.

## App Store

1. Apple Developer Program (de pago anual) y un Mac con Xcode.
2. Xcode → Signing & Capabilities: equipo, bundle id y capacidades (Sign in with Apple, Associated Domains si usas enlaces https).
3. Product → Archive → Distribute → App Store Connect; prueba con TestFlight.
4. Ficha, capturas, etiquetas de privacidad y revisión.

## Sign in with Apple (obligatorio con OAuth social)

Si la app ofrece login con Google u otro proveedor social, Apple exige también **Sign in with Apple** (guideline 4.8). Pasos: activar la capability en Xcode, crear el Services ID y la clave en el portal de Apple y habilitar el proveedor Apple en Supabase (Auth → Providers). Con solo email/contraseña no es obligatorio.

## Enlaces https (opcional)

El esquema `coachhub://` ya funciona. Para enlaces universales hay que publicar `/.well-known/assetlinks.json` (Android) y `apple-app-site-association` (iOS) y añadir los `intent-filter` / Associated Domains correspondientes.

## Notas

- Android 13+ pide permiso de notificaciones; la app lo solicita al iniciar el cronómetro.
- Cada cambio web requiere `npm run cap:sync` antes de compilar la app nativa.
