# INVENTARIO.md

Paquete de recursos externos para **La aventura de Nube**. No contiene ni modifica los archivos originales del juego.

## Identificación de la versión analizada

`index.html` carga `aventura3.js`; `sw.js` también lo incluye para uso offline. `aventura.js` es una versión anterior. Los PNG se entregan como nueva capa de arte, sin modificar el juego.

## Resumen por carpeta

| Carpeta | Archivos PNG | Función |
|---|---:|---|
| `characters/` | 14 | Nube maestro y 12 animaciones más pose base. |
| `enemies/` | 11 | Animaciones para los tres tipos existentes. |
| `bosses/` | 5 | Cinco estados visuales del jefe final. |
| `items/` | 6 | Coleccionables y potenciadores. |
| `effects/` | 8 | Spritesheets de partículas y efectos. |
| `backgrounds/` | 15 | Capas parallax y decoraciones. |
| `tiles/` | 22 | Tiles 2×, tuberías y plataforma-nube. |
| `ui/` | 7 | Iconos HUD y controles táctiles. |

## Inventario completo de PNG

| Archivo | Función | Dimensiones |
|---|---|---:|
| `backgrounds/arbol_dulce.png` | Árbol de caramelo decorativo. | 88×144 |
| `backgrounds/arbol_jardin.png` | Decoración de árbol para el Jardín. | 128×160 |
| `backgrounds/farol_noche.png` | Farol decorativo luminoso. | 64×112 |
| `backgrounds/fondo_dulces_cielo.png` | Capa base rosa/crema del Castillo de dulces (opaca). | 1024×384 |
| `backgrounds/fondo_dulces_frente.png` | Árboles/cupcakes de primer plano; transparente. | 1024×384 |
| `backgrounds/fondo_dulces_medio.png` | Colinas y torres de caramelo; transparente. | 1024×384 |
| `backgrounds/fondo_jardin_cielo.png` | Capa base del cielo del Jardín de flores (opaca). | 1024×384 |
| `backgrounds/fondo_jardin_frente.png` | Flores y vegetación frontal del Jardín; transparencia real. | 1024×384 |
| `backgrounds/fondo_jardin_medio.png` | Colinas y árboles lejanos del Jardín; transparencia real. | 1024×384 |
| `backgrounds/fondo_noche_cielo.png` | Capa base nocturna con luna/estrellas (opaca). | 1024×384 |
| `backgrounds/fondo_noche_frente.png` | Pinos y faroles en primer plano; transparente. | 1024×384 |
| `backgrounds/fondo_noche_medio.png` | Montañas y pinos lejanos de Noche estrellada; transparente. | 1024×384 |
| `backgrounds/macizo_flores.png` | Grupo de flores del Jardín. | 128×72 |
| `backgrounds/pino_noche.png` | Decoración de pino nocturno. | 112×160 |
| `backgrounds/portal_secreto.png` | Marco visual para una habitación/portal futuro. | 128×160 |
| `bosses/rey_tormenta_ataque.png` | Animación ataque visual futuro del jefe Rey Tormenta. | 768×128 |
| `bosses/rey_tormenta_caminar.png` | Animación desplazamiento del jefe Rey Tormenta. | 1024×128 |
| `bosses/rey_tormenta_danio.png` | Animación recibir daño del jefe Rey Tormenta. | 512×128 |
| `bosses/rey_tormenta_idle.png` | Animación reposo del jefe Rey Tormenta. | 1024×128 |
| `bosses/rey_tormenta_muerte.png` | Animación muerte del jefe Rey Tormenta. | 1024×128 |
| `characters/nube_aterrizaje.png` | Compresión al aterrizar (4 cuadros). | 256×64 |
| `characters/nube_base_64.png` | Pose normal normalizada para cuadros de 64×64. | 64×64 |
| `characters/nube_caida.png` | Descenso (4 cuadros). | 256×64 |
| `characters/nube_caminar.png` | Ciclo de caminar (8 cuadros). | 512×64 |
| `characters/nube_celebrar.png` | Celebración en bucle (8 cuadros). | 512×64 |
| `characters/nube_correr.png` | Ciclo de carrera (10 cuadros). | 640×64 |
| `characters/nube_doble_salto.png` | Giro del doble salto (6 cuadros). | 384×64 |
| `characters/nube_idle.png` | Respiración/flotación (8 cuadros). | 512×64 |
| `characters/nube_master.png` | Ilustración maestra de Nube, fondo transparente; base de arte. | 241×248 |
| `characters/nube_morir.png` | Desvanecimiento al morir (6 cuadros). | 384×64 |
| `characters/nube_recibir_danio.png` | Retroceso visual al recibir daño (4 cuadros). | 256×64 |
| `characters/nube_salto.png` | Despegue/ascenso (5 cuadros). | 320×64 |
| `characters/nube_transformacion.png` | Transformación/brillo al recoger poder (8 cuadros). | 512×64 |
| `characters/nube_victoria.png` | Bucle de victoria (8 cuadros). | 512×64 |
| `effects/fx_aterrizaje.png` | Partículas/efecto visual de aterrizaje. | 128×32 |
| `effects/fx_checkpoint.png` | Partículas/efecto visual de checkpoint. | 256×32 |
| `effects/fx_danio.png` | Partículas/efecto visual de danio. | 128×32 |
| `effects/fx_disparo_flor.png` | Partículas/efecto visual de disparo flor. | 128×32 |
| `effects/fx_doble_salto.png` | Partículas/efecto visual de doble salto. | 192×32 |
| `effects/fx_explosion.png` | Partículas/efecto visual de explosion. | 256×32 |
| `effects/fx_recoleccion.png` | Partículas/efecto visual de recoleccion. | 192×32 |
| `effects/fx_salto.png` | Partículas/efecto visual de salto. | 192×32 |
| `enemies/enemigo_abeja_danio.png` | Animación recibir daño del enemigo abeja. | 256×64 |
| `enemies/enemigo_abeja_idle.png` | Animación reposo del enemigo abeja. | 384×64 |
| `enemies/enemigo_abeja_muerte.png` | Animación muerte del enemigo abeja. | 384×64 |
| `enemies/enemigo_abeja_volar.png` | Animación vuelo del enemigo abeja. | 512×64 |
| `enemies/enemigo_nube_caminar.png` | Animación patrulla del enemigo criatura-nube. | 512×64 |
| `enemies/enemigo_nube_danio.png` | Animación recibir daño del enemigo criatura-nube. | 256×64 |
| `enemies/enemigo_nube_idle.png` | Animación reposo del enemigo criatura-nube. | 384×64 |
| `enemies/enemigo_nube_muerte.png` | Animación muerte del enemigo criatura-nube. | 384×64 |
| `enemies/enemigo_pinchos_danio.png` | Animación recibir daño del enemigo pinchos. | 256×64 |
| `enemies/enemigo_pinchos_idle.png` | Animación reposo del enemigo pinchos. | 256×64 |
| `enemies/enemigo_pinchos_muerte.png` | Animación muerte del enemigo pinchos. | 320×64 |
| `items/corazon.png` | Coleccionable de corazón (mecánica actual). | 64×64 |
| `items/estrella_magica.png` | Estrella con invulnerabilidad temporal (mecánica actual). | 64×64 |
| `items/flor_poder.png` | Flor que habilita el disparo (mecánica actual). | 64×64 |
| `items/hongo_crecimiento.png` | Potenciador de crecimiento (mecánica actual). | 64×64 |
| `items/hongo_vida_extra.png` | Icono alternativo de vida extra; la lógica actual lo dibuja como hongo. | 64×64 |
| `items/moneda.png` | Moneda opcional; no hay contador de monedas en la lógica actual. | 64×64 |
| `tiles/plataforma_nube_movil.png` | Plataforma-nube móvil; coincide con el tamaño lógico 76×14. | 152×28 |
| `tiles/tile_dulces_destructible.png` | Tile bloque destructible para el mundo dulces; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_dulces_escalon.png` | Tile escalón de salida para el mundo dulces; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_dulces_muro.png` | Tile muro lateral para el mundo dulces; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_dulces_sorpresa.png` | Tile bloque sorpresa para el mundo dulces; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_dulces_suelo.png` | Tile suelo/terreno para el mundo dulces; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_dulces_usado.png` | Tile bloque usado para el mundo dulces; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_jardin_destructible.png` | Tile bloque destructible para el mundo jardin; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_jardin_escalon.png` | Tile escalón de salida para el mundo jardin; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_jardin_muro.png` | Tile muro lateral para el mundo jardin; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_jardin_sorpresa.png` | Tile bloque sorpresa para el mundo jardin; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_jardin_suelo.png` | Tile suelo/terreno para el mundo jardin; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_jardin_usado.png` | Tile bloque usado para el mundo jardin; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_noche_destructible.png` | Tile bloque destructible para el mundo noche; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_noche_escalon.png` | Tile escalón de salida para el mundo noche; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_noche_muro.png` | Tile muro lateral para el mundo noche; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_noche_sorpresa.png` | Tile bloque sorpresa para el mundo noche; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_noche_suelo.png` | Tile suelo/terreno para el mundo noche; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tile_noche_usado.png` | Tile bloque usado para el mundo noche; origen 64×64, destino lógico 32×32. | 64×64 |
| `tiles/tuberia_dulces.png` | Tubería con paleta del Castillo. | 104×146 |
| `tiles/tuberia_jardin.png` | Tubería con paleta del Jardín. | 104×146 |
| `tiles/tuberia_noche.png` | Tubería con paleta nocturna. | 104×146 |
| `ui/ui_derecha.png` | Control táctil de movimiento a la derecha. | 64×64 |
| `ui/ui_estrella.png` | Icono de estrella para HUD. | 64×64 |
| `ui/ui_flor.png` | Icono de flor para botón/estado de poder. | 64×64 |
| `ui/ui_izquierda.png` | Control táctil de movimiento a la izquierda. | 64×64 |
| `ui/ui_saltar.png` | Control táctil de salto. | 64×64 |
| `ui/ui_tuberia.png` | Icono táctil de interacción con tubería. | 64×64 |
| `ui/ui_vida.png` | Icono de vida para HUD. | 64×64 |

## Documentación y auxiliares

- `README.md`: introducción y guía de lectura.
- `documentation/INVENTARIO.md`: este inventario completo.
- `documentation/ANIMACIONES.md`: cantidad de cuadros, dimensiones, FPS y reproducción.
- `documentation/IMPLEMENTACION.md`: carga, recorte de spritesheets, reproducción Canvas y optimización.
- `documentation/MECANICAS.md`: mecánicas verificadas y propuestas aditivas para niveles.
- `documentation/INFORME_COMPATIBILIDAD.md`: límites de compatibilidad y qué recursos son opcionales.
- `documentation/asset_manifest.json`: manifiesto legible por máquina con medidas y metadatos.

## Convenciones

- PNG RGBA. Personajes, enemigos, efectos, UI y decoraciones usan alfa transparente real; cielos y tiles son opacos de forma intencional.
- Spritesheets horizontales: cuadro 0 a la izquierda, sin separación ni márgenes entre cuadros.
- Nube y enemigos normales: cuadros 64×64; jefe: 128×128; tiles: 64×64 de origen para dibujar a 32×32 unidades de mundo.
- Los archivos de monedas y ataques del jefe se incluyen como recursos futuros; no son funciones existentes automáticamente.
