# Control de Logging de Base de Datos

## Configuración

Puedes controlar la visualización de logs de queries SQL usando la variable de entorno `DB_LOGGING`.

### Opciones disponibles:

- **`false`** (recomendado): No mostrar queries SQL en consola
- **`true`**: Mostrar todas las queries y logs de TypeORM
- **`query`**: Solo mostrar queries SQL
- **`error`**: Solo mostrar errores de SQL
- **`warn`**: Solo mostrar warnings
- **`info`**: Solo mostrar información
- **`query+error`**: Mostrar queries y errores

### Ejemplo de configuración en .env:

```bash
# Para desarrollo normal (sin queries SQL)
DB_LOGGING=false

# Para debugging (mostrar queries)
DB_LOGGING=query

# Para producción (solo errores)
DB_LOGGING=error
```

### Cómo cambiar durante el desarrollo:

1. **Para ocultar queries SQL** (recomendado):
   ```bash
   export DB_LOGGING=false
   npm run start:dev
   ```

2. **Para ver queries SQL cuando necesites debuggear**:
   ```bash
   export DB_LOGGING=query
   npm run start:dev
   ```

3. **Para ver todo (queries + errores)**:
   ```bash
   export DB_LOGGING=true
   npm run start:dev
   ```

### Nota importante:

- Los logs de aplicación (NestJS) seguirán apareciendo normalmente
- Solo se controlan los logs de TypeORM (queries SQL, errores de DB, etc.)
- Los logs se siguen guardando en la tabla `logs` de la base de datos independientemente de esta configuración 