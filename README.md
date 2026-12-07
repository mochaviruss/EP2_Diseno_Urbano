# Diseño Urbano - Portal de Proyectos

Página web hecha con **React, Vite y React Bootstrap** para la gestión de proyectos de arquitectura del caso Diseño Urbano (DSY1104 - Desarrollo Fullstack II).

## Cómo ejecutarlo

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173`.

## Backend

La página usa la API de [EP3_Diseno_Urbano_Backend](https://github.com/danialday-arch/EP3_Diseno_Urbano_Backend). Tiene que estar levantado con el API Gateway en `http://localhost:8080`. Para otra dirección, crear un archivo `.env` con `VITE_API_URL=http://IP:8080/api/v1`.

La página nunca llama a los microservicios por su nombre real, sino a los sinónimos del Gateway:

| Sinónimo | Para qué |
|---|---|
| `/acceso` | Iniciar sesión y renovar el token |
| `/cuentas` | CRUD de usuarios y lista de clientes |
| `/obras` | CRUD de proyectos y proyectos del cliente |
| `/avances` | Subir, listar y revisar entregables |
| `/adelantos` | Pagar el adelanto, reporte de pagos y devoluciones |

Para entrar se elige el perfil en el inicio. La contraseña de todos es `duoc123`.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia la página |
| `npm run test` | Ejecuta las pruebas |
| `npm run coverage` | Ejecuta las pruebas y genera el informe de cobertura |
| `npm run build` | Genera la versión final |

## Páginas

| Ruta | Página |
|---|---|
| `/` | Inicio y acceso por perfil |
| `/categorias` | Proyectos por estado |
| `/proyectos/:codigo` | Detalle de un proyecto |
| `/checkout` | Pago del adelanto |
| `/checkout/exito` y `/checkout/error` | Resultado del pago |
| `/cliente`, `/arquitecto`, `/disenador`, `/ingeniero`, `/coordinador` | Panel de cada rol |
| `/admin` | Administración: proyectos, usuarios y reporte de pagos con devoluciones |

## Equipo

- Ian Villalobos
- Emanuel Castillo
- Daniel Alday
