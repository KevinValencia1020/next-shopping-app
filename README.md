# Next Shopping

Tienda en línea desarrollada como proyecto de grado. El frontend (Next.js) consume una API REST propia (Express), que es la única que accede a la base de datos.

> Proyecto en desarrollo.

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, lucide-react |
| Backend | Node.js, Express 5, TypeScript, Prisma 7 |
| Base de datos | PostgreSQL |
| Autenticación | JWT en cookie `httpOnly`, contraseñas con bcrypt |

Previsto en el diseño, todavía sin integrar: Cloudinary (imágenes) y Resend (correos).

## Estado actual

- Registro, inicio y cierre de sesión
- Bloqueo temporal de la cuenta tras 5 intentos fallidos
- Protección de rutas de administrador por rol

## Ejecución local

Requiere Node.js y pnpm.

**Variables de entorno**

| Archivo | Variables |
|---|---|
| `backend/.env` | `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL` |
| `frontend/.env.local` | `NEXT_PUBLIC_API_URL` |

**Backend**

```bash
cd backend
pnpm install
pnpm exec prisma generate
pnpm dev
```

**Frontend** (en otra terminal)

```bash
cd frontend
pnpm install
pnpm dev
```

La aplicación abre en `http://localhost:3000`.

## Documentación

- [Requisitos](docs/01-requisitos.md)
- [Historias de usuario](docs/02-historias-usuario.md)
- [Flujos](docs/03-flujos.md)
- [Wireframes](docs/04-wireframes.md)
- [UI/UX](docs/05-ui-ux.md)
- [Arquitectura](docs/06-arquitectura.md)
- [Base de datos](docs/07-base-de-datos.md)
- [Plan de desarrollo](docs/08-plan-desarrollo.md)
