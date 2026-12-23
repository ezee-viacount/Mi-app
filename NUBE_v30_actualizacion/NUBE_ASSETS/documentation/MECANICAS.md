# MECANICAS.md — mecánicas verificadas tras la integración

## Mundos existentes
El proyecto conserva tres mundos: Jardín de flores, Noche estrellada y Castillo de dulces. Se mantienen sus longitudes, huecos, paredes, enemigos, pinchos, abejas y jefe, sin rediseñar coordenadas originales.

## Sistema físico conservado
- 32 px por tile, 12 filas y 384 px de altura lógica.
- Nube: 22×28; crecida: 22×40. Enemigos: 28×28. Jefe: 64×64.
- Movimiento horizontal, salto con buffer/coyote time, colisiones por tiles, cámara lateral y checkpoint se conservan.
- Las animaciones son solo visuales; no sustituyen las cajas de colisión.

## Mecánicas agregadas con este paquete
1. **Doble salto:** Nube puede volver a saltar una vez mientras está en el aire. El impulso reproduce `nube_doble_salto` y `fx_doble_salto`. Al tocar suelo o rebotar sobre un enemigo, recupera el salto aéreo.
2. **Plataformas-nube móviles:** se colocan sobre algunos de los huecos existentes, oscilan verticalmente y permiten aterrizar desde arriba. Si Nube permanece encima, acompaña el desplazamiento de la plataforma.
3. **Animaciones por estado:** Nube, enemigos y jefe usan sus hojas de animación; el arte solo reemplaza el dibujo, no el estado físico.

## Mecánicas que siguen como estaban
- Los bloques sorpresa entregan los potenciadores que ya definía el código. El hongo de crecimiento hace grande a Nube, el hongo de vida suma vida y la flor habilita disparos.
- El botón de tubo transporta a una zona de bonificación dentro del mismo nivel y genera corazones secretos; no es una habitación independiente.
- El jugador conserva vidas, puntuación, temporizador, checkpoint, disparo de flor y progresión de mundos.

## Recursos presentes pero no activados
- `items/moneda.png`: no existe contador ni persistencia de monedas.
- `backgrounds/portal_secreto.png`: no hay una escena separada de sala secreta con retorno; se conserva para una ampliación posterior.
- `bosses/rey_tormenta_ataque.png`: no se conectó porque el código base no define fases, telegraph, colisión, enfriamiento ni ataque de jefe.
- `items/estrella_magica.png` y `ui/ui_estrella.png`: se conservan como recursos, sin activar un poder de estrella que no estaba implementado en el script suministrado.

## Criterios de aceptación para la prueba en teléfono
- Nube debe apoyar los pies sobre el suelo y las plataformas sin cambiar hitboxes.
- El doble salto debe consumirse una vez por salto y recuperarse al aterrizar.
- Las plataformas móviles deben transportar a Nube sin hundirla ni dejarla flotando al salir por un borde.
- Si un PNG no carga, el fallback Canvas evita que el juego quede en blanco.
- Probar cada mundo, disparo de flor, transformación, muerte, reinicio y orientación horizontal/vertical.
