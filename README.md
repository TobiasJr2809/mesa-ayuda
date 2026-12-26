# Mesa de ayuda

Aplicación web para reportar fallas de computadores, cámaras o cuentas y seguir su arreglo de principio a fin. Quien tiene un problema sabe siempre en qué va, y el técnico tiene todo el trabajo en un solo lugar.

![Entrada de la aplicación](docs/capturas/entrada.png)

**Página publicada:** https://mesa-ayuda-gustavo.web.app

## Pruébala sin registrarte

En la entrada, elige **Usuario** o **Técnico** en "Pruébala como invitado". Usa datos inventados que se borran al cerrar la pestaña.

Para ver el recorrido completo, crea una solicitud como usuario, sal, entra como técnico en la misma pestaña y atiéndela.

## Qué puede hacer cada persona

### Usuario

Ve sus solicitudes y el estado de cada una: abierta, en proceso o resuelta.

![Lista de solicitudes del usuario](docs/capturas/mis-solicitudes.png)

Crea solicitudes indicando qué falla, en qué equipo y qué tan urgente es. En el detalle conversa con el técnico hasta que se resuelva.

![Detalle de una solicitud con la conversación](docs/capturas/detalle.png)

### Técnico

Recibe todas las solicitudes en una bandeja con filtros y buscador. Las atiende, responde, las marca como resueltas o las vuelve a abrir.

![Bandeja del técnico](docs/capturas/bandeja.png)

En el tablero ve cuántas hay en cada estado, las prioridades pendientes, las recibidas en los últimos 7 días y las que llevan más tiempo esperando.

![Tablero del técnico](docs/capturas/tablero.png)

También administra los equipos: dónde están, quién los tiene a cargo y cuáles tienen fallas sin resolver.

![Lista de equipos](docs/capturas/equipos.png)

### En el celular

Todas las pantallas se adaptan al tamaño del teléfono.

![Pantallas en el celular](docs/capturas/celular.png)

## Tecnologías

- **React y TypeScript**, con Vite y React Router.
- **Supabase** para las cuentas y la base de datos PostgreSQL.
- **CSS propio**, sin librerías de componentes.

## Cómo está organizada

- `src/pages`: las pantallas.
- `src/components`: piezas que se repiten, como el menú, la barra de estado y la conversación.
- `src/session`: quién entró y con qué rol.
- `src/requests`: los datos. Los invitados y las cuentas tienen cada uno su fuente, y las pantallas usan la misma interfaz para ambas.
- `supabase/migrations`: las tablas y las reglas de seguridad.

## Seguridad

- Las reglas de la base de datos (Row Level Security) hacen que cada usuario vea solo sus solicitudes. No dependen de lo que muestre la pantalla.
- Toda cuenta nueva es de usuario. Nadie puede asignarse el rol de técnico desde la aplicación.
- La aplicación solo usa la clave publicable de Supabase.

## Cómo abrirla en tu computador

Necesitas Node.js 22.12 o una versión más nueva y un proyecto de Supabase.

1. Copia `.env.example` como `.env.local` y pon los datos de tu proyecto.
2. En Supabase, abre SQL Editor y ejecuta los archivos de `supabase/migrations`, en orden.
3. Instala y abre la aplicación:

```
npm install
npm run dev
```

Para dar el rol de técnico a una cuenta, ejecuta en SQL Editor:

```sql
update public.perfiles set rol = 'tecnico'
where id = (select id from auth.users where email = 'correo@ejemplo.com');
```

## Comandos

- `npm run dev`: abre la aplicación para desarrollar.
- `npm run build`: revisa los tipos y crea la versión final en `dist`.
- `npm run lint`: revisa el código.
- `npm run preview`: abre la versión final en tu computador.
- `npx firebase-tools deploy --only hosting`: publica la versión de `dist`.
