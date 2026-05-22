# Guía rápida de Git Flow

## Ramas base
- `main`: producción
- `develop`: integración de desarrollo

## Flujo diario

### 1. Ver rama actual
```bash
git branch --show-current
```

### 2. Actualizar `develop`
```bash
git switch develop
git pull origin develop
```

### 3. Crear una feature
```bash
git flow feature start nombre-feature
```

### 4. Revisar cambios
```bash
git status
```

### 5. Guardar cambios
```bash
git add .
git commit -m "feat: descripción corta"
```

### 6. Subir la feature
```bash
git push -u origin feature/nombre-feature
```

### 7. Terminar la feature
```bash
git flow feature finish nombre-feature
```

### 8. Subir `develop`
```bash
git push origin develop
```

## Releases

### Crear release
```bash
git flow release start 1.1.0
```

### Terminar release
```bash
git flow release finish 1.1.0
git push origin main develop --tags
```

## Hotfix

### Crear hotfix
```bash
git flow hotfix start 1.0.1
```

### Terminar hotfix
```bash
git flow hotfix finish 1.0.1
git push origin main develop --tags
```

## Convención sugerida
- `feature/modulo-descripcion`
- `bugfix/modulo-problema`
- `release/x.y.z`
- `hotfix/x.y.z`

## Regla simple
- trabajo normal: `feature/*`
- corrección en desarrollo: `bugfix/*`
- salida a producción: `release/*`
- urgencia en producción: `hotfix/*`
