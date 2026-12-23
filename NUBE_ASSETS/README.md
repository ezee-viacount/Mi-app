# NUBE_ASSETS — La aventura de Nube

Paquete de recursos PNG integrado con `aventura3.js` para la PWA Nuestro Rincón. Los recursos se cargan desde `./NUBE_ASSETS/`; el `sw.js` incluido precarga los 88 PNG y usa la caché `nr-v27`.

Orden recomendado de lectura: `documentation/IMPLEMENTACION.md`, `documentation/ANIMACIONES.md`, `documentation/INFORME_COMPATIBILIDAD.md`, `documentation/MECANICAS.md` e `INVENTARIO.md`.

Las animaciones de Nube, enemigos y jefe, los fondos, tiles, tubos, objetos actuales, efectos y controles están conectados. El código mantiene renderizadores de Canvas como respaldo si algún PNG no carga.

Los recursos de moneda, portal independiente y ataque específico del jefe quedan incluidos para una ampliación posterior; no se activan porque el juego base no tenía reglas completas para esas mecánicas.
