# Prompt 1 — Análisis y plan

**Herramienta:** Claude Code

**Prompt (resumen fiel):**

> Analiza el documento de la prueba técnica `PruebaTecnica_Productos_UPC.pdf` y, con base en él y en el mensaje del equipo, ayúdame a crear un plan para cumplir las historias de usuario requeridas como prioridad y las extras como tareas complementarias. Organiza en este directorio una carpeta para el back y otra para el front, con los archivos que se especifican en el documento.

**Mensaje del equipo incluido en el prompt:**

- Las historias de usuario están redactadas por un Product Owner (perfil no técnico).
- Stack obligatorio: NestJS, Next.js, PostgreSQL con el `docker-compose.yml` entregado. Repositorio público.
- Carpeta `ia/` en la raíz con herramientas, prompts, planes y qué se aceptó/modificó/descartó.
- Historial de commits incremental (se sugiere Conventional Commits). Solo cuentan los commits hasta las 10:00 p. m. hora El Salvador.
- Entrega: enlace al repo público; `README.md` con pasos de arranque, carga inicial y credenciales de prueba.

**Resultado:** [`../planes/01-plan-implementacion.md`](../planes/01-plan-implementacion.md)

**Revisión:** la IA detectó filas problemáticas en el CSV (101–118 y repetidas) y varios requisitos inseguros en el PDF que contradicen otras reglas. Ver §2 del plan.
