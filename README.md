# libro-reclamacion-web

Front del **Libro de Reclamaciones** (Angular 21, componentes standalone, Angular Material).

## Rutas

| Ruta | Acceso | Descripción |
|---|---|---|
| `/libro/:uuid` | Público | Hoja de reclamación del consumidor; `uuid` = UUID de la **sucursal** (reCAPTCHA v3) |
| `/seguimiento?numero=&codigo=` | Público | Estado del reclamo para el consumidor |
| `/sso?token=` | — | Recibe el token de Negocio y abre la sesión |
| `/panel` | Usuarios de la empresa | Resumen |
| `/panel/reclamos`, `/panel/reclamos/:id` | Todos los roles | Bandeja y detalle (responder / cambiar estado: Admin y Gestor) |
| `/panel/correos` | Admin, Gestor | Bitácora de correos, detalle y reenvío |
| `/panel/sucursales` | Todos (editar: Admin) | Sucursales y enlace público de cada una |
| `/panel/usuarios`, `/panel/empresa` | Admin | Miembros y datos de la empresa |
| `/panel/sin-acceso` | Autenticado | Usuario sin empresa activa (la empresa se crea sola desde Negocio) |

## Configuración

`src/environments/environment.ts` (producción) y `environment.development.ts`:
`apiBaseUrl`, `recaptchaSiteKey` (clave pública reCAPTCHA v3 obligatoria en producción; en desarrollo puede quedar vacía si la API tampoco tiene secreto), `negocioUrl`. La clave pública y el secreto de la API deben pertenecer a la misma configuración reCAPTCHA.

## Desarrollo

```
npm install
npm start          # http://localhost:4202 (API esperada en http://localhost:5290)
npm run build      # producción
```

## Despliegue

```
libro-reclamacion-web-build.bat      # imagen Docker + .tar + script de instalación + scp
libro-reclamacion-web-install.sh     # en el servidor (puerto 8092)
```

En Negocio hay que agregar una entrada en `productApps` apuntando a `{API}/api/Seguridad/sso` con el UUID del servicio.
