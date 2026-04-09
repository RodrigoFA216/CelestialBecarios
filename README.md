# Celestial Becarios

Plataforma en `Next.js` con `PostgreSQL` para seguimiento de becarios, proyectos y horas, lista para correr con `Docker Compose`.

## Stack

- `Next.js 14`
- `React 18`
- `PostgreSQL 16`
- `Docker` y `docker compose`

## Incluye

- Panel de administrador en `/`
- Paneles individuales de becarios en `/intern/[id]`
- Alta de proyectos por rama
- Soporte de proyecto padre e hijos
- Asignaciones de proyectos a becarios
- Registro de avances por proyecto
- Registro de horas solo para el dia actual
- Ranking por horas con `Challenger`, `Diamante`, `Esmeralda` y `Oro`
- Seed inicial de admin, 9 becarios, ramas y proyectos

## Correr con Docker

1. Copia `.env.example` a `.env` si quieres personalizar la conexion.
2. Ejecuta `docker compose up --build`.
3. Abre `http://localhost:3000`.

## Notas

- La base se inicializa con `docker/init.sql`.
- El contenedor web usa volumen para que podamos iterar sobre cambios en caliente.
