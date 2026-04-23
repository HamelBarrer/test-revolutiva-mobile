# PayIn Mobile — Revolutiva Tech Test

Aplicación móvil cross-platform para gestionar transacciones PayIn: listado con filtros, detalle con ciclo de vida completo y formulario de creación. Desarrollada con React Native (Expo) y TypeScript.

---

## Capturas de pantalla

<div align="center">
  <img src="./img/home_view.png" alt="Listado de transacciones" width="30%" />
  &nbsp;&nbsp;
  <img src="./img/create_payin.png" alt="Crear PayIn" width="30%" />
  &nbsp;&nbsp;
  <img src="./img/detaller_payin.png" alt="Detalle de transacción" width="30%" />
</div>

---

## Inicio rápido

```bash
npm install
npm run start   # abre el QR para Expo Go
npm run ios     # simulador iOS
npm run android # emulador Android
```

Para correr los tests:

```bash
npm test
```

---

## Por qué estas herramientas

Antes de entrar en la arquitectura, vale la pena explicar las elecciones técnicas principales. No son las únicas opciones válidas, pero sí tienen una razón detrás.

### React Native + Expo

React Native porque el enunciado pedía una app móvil y compartir código entre iOS y Android sin mantener dos codebases tiene sentido. Expo por encima de React Native bare porque acelera el setup inicial sin sacrificar acceso a APIs nativas en ningún punto relevante para esta prueba. La alternativa habría sido Flutter, pero el equipo trabaja en el ecosistema JS/TS.

### Expo Router

El routing file-based (igual que Next.js) encaja bien cuando las rutas son pocas y predecibles. La navegación queda explícita en la estructura de carpetas y no hay que configurar un `Stack.Navigator` a mano. Para un proyecto más grande con rutas dinámicas complejas, quizás habría que evaluar si vale la pena, pero aquí funciona bien.

### TypeScript

No hay mucho que justificar. Un proyecto de fintech sin tipado estático sería difícil de mantener. El tipado en los DTOs, entidades y estado del store previene una categoría entera de bugs en tiempo de compilación, antes de que lleguen al dispositivo.

### Zustand

La elección de gestor de estado. Redux Toolkit habría funcionado igual, pero su overhead de boilerplate (actions, reducers, slices) no se justifica para este scope. Context API tampoco porque escala mal cuando el árbol de componentes es profundo y hay múltiples consumidores del mismo estado. Zustand es la opción intermedia: store tipado, sin providers, y con soporte para devtools cuando se necesita. La v5 también mejora bastante el comportamiento con React 19.

### Vitest

Jest es el estándar en React Native, pero Vitest corre considerablemente más rápido porque no necesita transformar el código completo con Babel. Para tests unitarios de lógica pura (store, validaciones, utils) es la opción correcta. Si hubiera tests de componentes con renderizado real, ahí sí habría que evaluar RNTL + Jest.

### ESLint + Prettier + Lefthook

Los tres juntos porque resuelven problemas diferentes. ESLint encuentra errores de lógica y malas prácticas. Prettier estandariza el formato sin debates de estilo. Lefthook los une en los git hooks para que el formato y el lint se apliquen automáticamente antes de cada commit, sin depender de que cada desarrollador lo recuerde.

---

## Arquitectura

El proyecto sigue **Clean Architecture** adaptada al contexto móvil, con cuatro capas bien definidas.

```
Screen (View)
    ↕
Custom Hook (ViewModel)
    ↕
Zustand Store
    ↕
Repository Interface (Domain)
    ↕
Repository Implementation (Infrastructure)
    ↕
Mock API Service
```

La idea central es que las capas internas no saben nada de las externas. El dominio no sabe que existe Zustand. El store no sabe si los datos vienen de un mock o de una API real. Cuando llegue el backend, la única pieza que cambia es la implementación del repositorio.

La capa de presentación sigue **Atomic Design** de forma pragmática: atoms para componentes sin estado propio, molecules para combinaciones simples, organisms para bloques completos. No se aplica de forma estricta, sino como guía de organización.

---

## Estructura del proyecto

```
├── app/                           # Expo Router — navegación file-based
│   ├── _layout.tsx                # Root layout (Stack)
│   ├── (tabs)/
│   │   ├── _layout.tsx            # Tab navigator (lista + crear)
│   │   ├── index.tsx              # → PayInListScreen
│   │   └── explore.tsx            # → CreatePayInScreen
│   └── transaction/
│       └── [id].tsx               # → PayInDetailScreen
│
└── src/
    ├── features/
    │   └── payin/
    │       ├── domain/
    │       │   ├── entities/
    │       │   │   └── payin.entity.ts        # PayIn, CreatePayInDTO, enums
    │       │   ├── repositories/
    │       │   │   └── payin.repository.ts    # Interfaz abstracta
    │       │   └── validation/
    │       │       └── payin.validation.ts    # Reglas de negocio del formulario
    │       │
    │       ├── infrastructure/
    │       │   ├── mock/
    │       │   │   └── payin.mock.ts          # Servicio en memoria con latencia simulada
    │       │   └── repositories/
    │       │       └── payin.repository.impl.ts
    │       │
    │       ├── application/
    │       │   └── payin.store.ts             # Zustand store con todas las acciones async
    │       │
    │       └── presentation/
    │           ├── atoms/         StatusDot
    │           ├── molecules/     StatusBadge
    │           ├── organisms/     PayInCard, PayInForm, PayInTimeline
    │           ├── screens/       PayInListScreen, CreatePayInScreen, PayInDetailScreen
    │           ├── hooks/         usePayInList, useCreatePayIn, usePayInDetail
    │           ├── constants/     status.constants, simulation.constants
    │           └── utils/         payin.format
    │
    └── shared/
        ├── api/        http-client, api.types
        ├── atoms/      AppButton
        ├── molecules/  FormField, SelectField
        ├── organisms/  EmptyState, ErrorView, LoadingOverlay
        ├── constants/  colors, routes, api.constants
        └── utils/      format.utils
```

---

## Ciclo de vida de un PayIn

```
CREATED → VALIDATED → PROCESSED
    ↘
     FAILED  →  (recover)  →  CREATED
```

Desde la pantalla de detalle se puede simular cualquier transición manualmente, o dejar que avance automáticamente cada pocos segundos. Si falla, se puede recuperar y reintentar.

| Estado    | Descripción                                |
|-----------|--------------------------------------------|
| CREATED   | Transacción registrada, pendiente de validar |
| VALIDATED | Datos verificados, en proceso de pago       |
| PROCESSED | Completada exitosamente                     |
| FAILED    | Error en algún punto del proceso            |

---

## Contrato de la API

El mock implementa el mismo contrato que tendría el backend real. Cuando exista, solo cambia la implementación del repositorio.

**Crear PayIn**
```
POST /api/v1/payins
```
```json
{
  "amount": 1500.00,
  "currency": "USD",
  "customer_id": "CUST-001",
  "customer_name": "Juan Pérez",
  "customer_email": "juan@example.com",
  "payment_method": "CREDIT_CARD",
  "description": "Pago de suscripción"
}
```

**Respuesta**
```json
{
  "id": "PAY-2024-0006",
  "amount": 1500.00,
  "currency": "USD",
  "status": "CREATED",
  "customer_id": "CUST-001",
  "customer_name": "Juan Pérez",
  "customer_email": "juan@example.com",
  "payment_method": "CREDIT_CARD",
  "reference": "REF-2024-0006",
  "error_message": null,
  "created_at": "2024-04-22T10:30:00Z",
  "updated_at": "2024-04-22T10:30:00Z"
}
```

---

## Tests

15 tests repartidos en 3 archivos, todos cubriendo lógica real:

| Archivo | Qué prueba |
|---|---|
| `payin.store.test.ts` | Acciones del store: fetch, create, advance, recover |
| `payin.validation.test.ts` | Reglas del formulario: boundaries, formatos, campos requeridos |
| `payin.format.test.ts` | Labels e iconos por método de pago |

```bash
npm test            # corre una vez
npm run test:watch  # modo watch
npm run test:coverage
```

---

## Git hooks (Lefthook)

```
pre-commit  → Prettier + ESLint --fix sobre los archivos staged
pre-push    → npm run lint completo (falla el push si hay errores)
```

El flujo normal es: escribís el código, hacés commit, Prettier y ESLint corrigen lo que pueden automáticamente y agregan los cambios al mismo commit. Si hay algo que no se puede corregir automáticamente, el commit falla con el error.

---

## Supuestos y limitaciones

No existe backend real, así que el mock simula latencia de red entre 400ms y 1.4s para que los estados de carga se puedan ver. Los datos persisten mientras la sesión esté activa, pero se reinician al refrescar la app.

Sin autenticación: queda fuera del alcance del enunciado y no se implementó.

La lista carga todo de una vez porque el dataset del mock es pequeño. En producción habría paginación.

---

## Stack

| Tecnología | Versión | Rol |
|---|---|---|
| React Native | 0.83 | Framework mobile |
| Expo | 55 | Toolchain y runtime |
| Expo Router | 55 | Navegación file-based |
| TypeScript | 5.9 | Tipado estático |
| Zustand | 5 | Estado global |
| Vitest | 4.1 | Tests unitarios |
| ESLint | 9 | Linting |
| Prettier | 3 | Formateo |
| Lefthook | 2 | Git hooks |
