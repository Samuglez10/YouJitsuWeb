# YouJitsu (web)

La red social de la comunidad de Jiu-Jitsu y MMA. Esta es la versión web, hecha con
**Next.js 16 + TypeScript + Tailwind CSS 4 + Supabase**. La versión original para iOS
(Swift/SwiftUI) queda como historial en [Samuglez10/YouJitsu](https://github.com/Samuglez10/YouJitsu).

Usa **el mismo proyecto de Supabase** que la app de iOS: mismas tablas, triggers, políticas (RLS)
y buckets, así que las cuentas y los datos que ya existen funcionan igual.

## Arrancar en tu Mac

```bash
npm install
cp .env.example .env.local   # y pon tu URL y publishable key de Supabase
npm run dev                  # http://localhost:3000
```

Otros comandos: `npm run build` (compilación de producción) y `npm run lint`.

## Estructura

```
src/
  proxy.ts                  ← antes "middleware": sin sesión → /login (RootView en Swift)
  app/
    (auth)/login, registro  ← pantallas sin sesión
    (app)/                  ← pantallas con sesión + barra de pestañas (MainTabView)
      page.tsx              ← Inicio
      academias/            ← lista, detalle [id], calendario y editor de clases
      perfil/               ← perfil, editar perfil y nuevo post
      buscar/, avisos/
  components/               ← piezas reutilizables (cintas, tarjetas, modales…)
  lib/
    supabase/client.ts      ← el cliente de Supabase (Supabase.swift)
    services/               ← AuthService, ProfileService, PostService, AcademyService, ClassService
    types.ts, belts.ts, postTypes.ts, dates.ts
```

## Equivalencias Swift → web

| Swift / SwiftUI | Aquí |
| --- | --- |
| `struct UserProfile: Codable` + `CodingKeys` | `interface UserProfile` en `lib/types.ts` (ya en snake_case) |
| `AuthManager` (`@Observable`) | `lib/services/auth.ts` + `proxy.ts` |
| `XxxService.shared` | funciones en `lib/services/*.ts` |
| `@State` | `useState` |
| `.task { await load() }` | `useLoad(load)` (`lib/useLoad.ts`) |
| `.sheet(isPresented:)` | `{show && <XxxModal onClose=… />}` con `components/ui.tsx → Modal` |
| `PhotosPicker` + `jpegData` | `ImagePicker` + `toJpeg()` |
| `NavigationLink` | `<Link href="…">` |

## Notas

- La sesión se guarda en cookies (`@supabase/ssr`) para que `proxy.ts` pueda proteger las rutas.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` es pública por diseño; la seguridad la dan las políticas RLS.
  **Nunca** pongas la `service_role`/secret key en variables `NEXT_PUBLIC_`.
- En Supabase → Authentication → URL Configuration agrega la URL de tu sitio (y `http://localhost:3000`)
  cuando actives confirmación de correo o recuperación de contraseña.
