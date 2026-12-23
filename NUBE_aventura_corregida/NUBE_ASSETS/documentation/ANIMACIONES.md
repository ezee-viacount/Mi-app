# ANIMACIONES.md

Todos los spritesheets son PNG RGBA horizontales. Cada cuadro se recorta desde `x = índice × ancho_cuadro`, `y = 0`. El frame 0 es el primero de la secuencia.

## Nube

| Archivo | Cuadros | Tamaño total | Cuadro | FPS | Loop |
|---|---:|---:|---:|---:|---|
| `nube_idle.png` | 8 | 512×64 | 64×64 | 8 | Sí |
| `nube_caminar.png` | 8 | 512×64 | 64×64 | 10 | Sí |
| `nube_correr.png` | 10 | 640×64 | 64×64 | 14 | Sí |
| `nube_salto.png` | 5 | 320×64 | 64×64 | 12 | No |
| `nube_caida.png` | 4 | 256×64 | 64×64 | 10 | Sí |
| `nube_aterrizaje.png` | 4 | 256×64 | 64×64 | 14 | No |
| `nube_doble_salto.png` | 6 | 384×64 | 64×64 | 14 | No |
| `nube_recibir_danio.png` | 4 | 256×64 | 64×64 | 12 | No |
| `nube_celebrar.png` | 8 | 512×64 | 64×64 | 10 | Sí |
| `nube_morir.png` | 6 | 384×64 | 64×64 | 10 | No |
| `nube_transformacion.png` | 8 | 512×64 | 64×64 | 12 | No |
| `nube_victoria.png` | 8 | 512×64 | 64×64 | 10 | Sí |

## Enemigos

| Archivo | Cuadros | Tamaño total | Cuadro | FPS | Loop |
|---|---:|---:|---:|---:|---|
| `enemigo_nube_idle.png` | 6 | 384×64 | 64×64 | 8 | Sí |
| `enemigo_nube_caminar.png` | 8 | 512×64 | 64×64 | 10 | Sí |
| `enemigo_nube_danio.png` | 4 | 256×64 | 64×64 | 12 | No |
| `enemigo_nube_muerte.png` | 6 | 384×64 | 64×64 | 10 | No |
| `enemigo_abeja_idle.png` | 6 | 384×64 | 64×64 | 10 | Sí |
| `enemigo_abeja_volar.png` | 8 | 512×64 | 64×64 | 12 | Sí |
| `enemigo_abeja_danio.png` | 4 | 256×64 | 64×64 | 12 | No |
| `enemigo_abeja_muerte.png` | 6 | 384×64 | 64×64 | 10 | No |
| `enemigo_pinchos_idle.png` | 4 | 256×64 | 64×64 | 6 | Sí |
| `enemigo_pinchos_danio.png` | 4 | 256×64 | 64×64 | 10 | No |
| `enemigo_pinchos_muerte.png` | 5 | 320×64 | 64×64 | 10 | No |

## Jefe final: Rey Tormenta

| Archivo | Cuadros | Tamaño total | Cuadro | FPS | Loop |
|---|---:|---:|---:|---:|---|
| `rey_tormenta_idle.png` | 8 | 1024×128 | 128×128 | 8 | Sí |
| `rey_tormenta_caminar.png` | 8 | 1024×128 | 128×128 | 8 | Sí |
| `rey_tormenta_ataque.png` | 6 | 768×128 | 128×128 | 10 | No |
| `rey_tormenta_danio.png` | 4 | 512×128 | 128×128 | 12 | No |
| `rey_tormenta_muerte.png` | 8 | 1024×128 | 128×128 | 8 | No |

## Efectos

| Archivo | Cuadros | Tamaño total | Cuadro | FPS | Loop |
|---|---:|---:|---:|---:|---|
| `fx_salto.png` | 6 | 192×32 | 32×32 | 16 | No |
| `fx_aterrizaje.png` | 4 | 128×32 | 32×32 | 14 | No |
| `fx_doble_salto.png` | 6 | 192×32 | 32×32 | 14 | No |
| `fx_recoleccion.png` | 6 | 192×32 | 32×32 | 14 | No |
| `fx_explosion.png` | 8 | 256×32 | 32×32 | 12 | No |
| `fx_danio.png` | 4 | 128×32 | 32×32 | 12 | No |
| `fx_checkpoint.png` | 8 | 256×32 | 32×32 | 10 | No |
| `fx_disparo_flor.png` | 4 | 128×32 | 32×32 | 14 | Sí |

## Orden y cambios de estado recomendados

- `idle` ↔ `caminar` ↔ `correr`: transición por velocidad horizontal; usar `idle` cuando el personaje esté en suelo sin entrada.
- `salto`: una sola reproducción al despegar; pasar a `caida` cuando la velocidad vertical cambie de signo.
- `doble_salto`: una sola reproducción al activar el segundo impulso; luego volver a `salto` o `caida` según la velocidad.
- `aterrizaje`: una sola reproducción al detectar `ground` de falso a verdadero; luego `idle`/`caminar`.
- `recibir_danio`: una sola reproducción durante la invulnerabilidad; `transformacion` al recoger un potenciador; `morir` al comenzar el estado de muerte.
- `celebrar` y `victoria`: bucle suave al entrar en pantalla de victoria; detener física/controles mientras se muestra la pantalla.
- Para mantener los hitboxes actuales, animar solo el dibujo y conservar por separado la caja lógica 22×28 / altura 40 al crecer.

Los FPS indicados son tasas objetivo de reproducción. El loop `Sí` significa repetición; `No` significa reproducir una vez y fijar el último cuadro o cambiar de estado.
