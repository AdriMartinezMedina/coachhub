# Fase 8 · Backlog

## Implementado

- Recomendaciones por categoría de edad (`app/utils/recommend.ts`).
- Índice JSON de contenido (`scripts/build-content-index.mjs`): los listados ya no cargan SQLite WASM.
- Analítica anónima con consentimiento opt-in (`app/stores/analytics.ts`), lista blanca de eventos y sink Supabase opcional.
- Vídeo en ejercicios (campo `video` = id de YouTube, embed `youtube-nocookie` bajo clic).
- Valoración personal de ejercicios (local).

## Solo diseñado / andamiaje (requiere cuentas, claves o decisiones externas)

### Comunidad

Migración `supabase/migrations/20260401000000_phase8_analytics_community.sql` con `exercise_ratings` (+ vista resumen) y `shared_exercises` con moderación (`pending/approved/rejected`, rol `moderator` en `app_metadata`). Falta: repositorios cliente, UI de compartir/reportar, política de moderación y probar las RLS en un proyecto real.

### CMS de administración

Opción recomendada: Nuxt Studio o Decap CMS sobre el repositorio (los contenidos ya son Markdown). Requiere elegir proveedor y OAuth de GitHub.

### Notificaciones push

FCM (Android) + APNs (iOS) con `@capacitor/push-notifications`; tabla `push_tokens` y Edge Function para envíos. Requiere Firebase, clave APNs y cuenta Apple Developer.

### Suscripción premium

RevenueCat (o StoreKit/Play Billing) con `@revenuecat/purchases-capacitor`; el entitlement se refleja en `app_metadata.premium` vía webhook. Requiere cuentas de tienda y definir qué es premium.
