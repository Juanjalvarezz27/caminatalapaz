# Guía paso a paso para publicar la web de la Carrera 10K Trujillo

Esta guía está pensada para personas que **no son programadoras**. Siguiendo estos pasos en orden tendrás la página pública, las inscripciones y el panel del comité funcionando en internet.

---

## Qué necesitas antes de empezar
1. Una cuenta gratuita en **GitHub** (donde ya está guardado el código).
2. Una cuenta gratuita en **Neon** ([neon.tech](https://neon.tech)) para la base de datos.
3. Una cuenta gratuita en **UploadThing** ([uploadthing.com](https://uploadthing.com)) para guardar las capturas de pago y logos de patrocinantes.
4. Una cuenta gratuita en **Vercel** ([vercel.com](https://vercel.com)) para publicar la página web.

---

## Paso 1: Preparar la base de datos en Neon
1. Entra a [console.neon.tech](https://console.neon.tech) y abre tu proyecto (o crea uno nuevo llamado `carrera-10k-trujillo`).
2. En el menú izquierdo entra en **SQL Editor**.
3. Abre el archivo `prisma/neon-init.sql` de este proyecto, copia todo su contenido, pégalo en el SQL Editor de Neon y pulsa **Run**.
   - Esto crea todas las tablas, índices y la regla que garantiza dorsales únicos del **001 al 500**.
4. Vuelve a **Dashboard** → botón **Connect** y copia la cadena de conexión **Pooled connection** (comienza por `postgresql://...` y termina con `?sslmode=require`). Guárdala a mano: esa es tu `DATABASE_URL`.

---

## Paso 2: Obtener la clave de UploadThing
1. Entra a [uploadthing.com](https://uploadthing.com) e inicia sesión con GitHub.
2. Crea una aplicación (por ejemplo `10k-trujillo`).
3. En el menú izquierdo ve a **API Keys**, copia el valor de **`UPLOADTHING_TOKEN`** y guárdalo a mano.

---

## Paso 3: Editar los textos marcados como `[PENDIENTE]`
Antes de publicar, abre el archivo `src/config/event.ts` y revisa las dos secciones marcadas como `[PENDIENTE]`:
- `defaultPaymentInfo`: banco, teléfono y cédula/RIF de Pago Móvil (también podrás actualizarlos luego desde `/admin` → **Configuración**).
- `legalTexts`: textos oficiales de declaración de buena salud y deslinde, reglamento y autorización de datos e imagen.

---

## Paso 4: Publicar la web en Vercel
1. Entra a [vercel.com](https://vercel.com) e inicia sesión con GitHub.
2. Haz clic en **Add New → Project** y selecciona el repositorio de la carrera (`caminatalapaz`).
3. Antes de pulsar *Deploy*, abre la sección **Environment Variables** y agrega estas 4 variables (usa `.env.example` como referencia):

| Variable | Qué pegar |
|---|---|
| `DATABASE_URL` | La cadena de conexión de Neon del Paso 1 |
| `UPLOADTHING_TOKEN` | El token de UploadThing del Paso 2 |
| `AUTH_SECRET` | Una clave secreta larga y aleatoria de al menos 32 letras/números (ejemplo: puedes generarla en [generate-secret.vercel.app/32](https://generate-secret.vercel.app/32)) |
| `SEED_ADMIN_USERNAME` | Usuario inicial del comité (ej. `admin`) |
| `SEED_ADMIN_PASSWORD` | Contraseña segura inicial del comité (mínimo 8 caracteres) |
| `SEED_ADMIN_NAME` | Nombre visible en el panel (ej. `Comité Organizador`) |

4. Pulsa **Deploy** y espera 1–2 minutos. Vercel te entregará tu dirección web pública (por ejemplo `https://carrera-10k-trujillo.vercel.app`).

---

## Paso 5: Crear el primer administrador y configurar tasa BCV
1. Desde una computadora con el proyecto y tu `.env` configurado con `DATABASE_URL` y `AUTH_SECRET`, ejecuta una sola vez:
   ```bash
   npm run prisma:seed
   ```
   *(Esto crea el usuario administrador inicial y la configuración por defecto en Neon).*
2. Entra a `https://tu-dominio/admin/login` con el usuario y contraseña que elegiste.
3. Ve a la pestaña **Configuración** y actualiza:
   - **Tasa BCV** del día y su fecha.
   - **Datos de Pago Móvil** (banco, teléfono y cédula/RIF).
   - Agrega los **usuarios adicionales del comité** para que varias personas trabajen al mismo tiempo.
   - Crea los **códigos de cortesía** para patrocinantes o invitados.
   - Sube los **logos de patrocinantes confirmados** (mientras no subas ninguno, esa sección no se mostrará en la web pública).

---

## Paso 6: Checklist para el día del evento (Domingo 31 de enero de 2027)
- **La noche anterior:** entra a `/admin` → **Entrega de kits** y pulsa **Lista imprimible (offline)**. Imprime o guarda en PDF la lista ordenada del `001` al `500` como respaldo por si falla internet.
- **De 6:00 a 7:00 a. m. en la salida:** cada miembro del comité abre `/admin` en su teléfono en la pestaña **Entrega de kits**. Cuando uno marca un kit como entregado, todos los demás teléfonos se actualizan automáticamente en pocos segundos y muestran alerta si alguien intenta retirarlo dos veces.
