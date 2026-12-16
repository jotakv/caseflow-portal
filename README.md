# CaseFlow — Portal ciudadano (iteración 1)

SPA local (React + Vite + TypeScript) para Power Pages, en español (`es-ES`). Usa **datos simulados**: no conecta con Dataverse, no tiene autenticación y no se ha desplegado.

## Arrancar en local

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # compilación de comprobación en dist/
```

## Páginas

| Ruta | Página |
|---|---|
| `/` | Inicio: qué es el servicio y botón «Iniciar sesión» (sin funcionalidad aún) |
| `/requests/new` | Nueva solicitud: tipo, asunto (máx. 150) y descripción, con validación en cliente; «Guardar borrador» |
| `/requests` | Mis solicitudes: Referencia, Asunto, Tipo, Estado, Fecha de envío, Última actualización |
| `/requests/:id` | Detalle de solicitud: los mismos datos más la descripción |

## Datos y servicio

- `src/types/dataverse.ts`: forma de `al_requesttype` y `al_request` (nombres lógicos y forma de Power Pages Web API). Solo incluye las columnas autorizadas.
- `src/constants/requestStatus.ts`: **único** archivo con los valores de `al_requeststatus` y el mapa estado interno → texto público. Solo `Draft = 120910000` está confirmado; el resto va marcado `// TODO: verificar en Dataverse`.
- `src/data/mockData.ts`: **único** módulo de datos simulados, con 3 tipos (uno no habilitado para el portal) y 4 solicitudes.
- `src/services/requestService.ts`: la interfaz `RequestService` y su implementación simulada en memoria. En la iteración 3 se sustituirá solo esta implementación por Power Pages Web API. Los borradores guardados se pierden al recargar la página.

La asociación con `contact` (`al_applicantcontactid`) se hará siempre en servidor. Este cliente nunca la envía.
