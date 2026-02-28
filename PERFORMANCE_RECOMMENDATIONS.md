# Auditoría del componente `Video Hero Rotator`

## Prioridad Alta (impacto directo en velocidad de carga y Core Web Vitals)

1. **Evitar `innerHTML` en cada cambio de slide para textos ricos y usar nodos pre-renderizados o sanitizados**.
   - Hoy se hace `el.innerHTML = html` en cada rotación para H1/H2, lo que obliga al navegador a parsear HTML y puede incrementar costo de layout/paint repetido.
   - Recomendación: serializar contenido una vez (por ejemplo, en `DocumentFragment`) o usar textos planos si no se necesita marcado complejo.

2. **Reducir trabajo de animación para cada slide (evitar `void root.offsetWidth`)**.
   - Forzar reflow en cada rotación bloquea el main thread.
   - Recomendación: disparar animaciones mediante toggles con `requestAnimationFrame` y sin lectura forzada de layout.

3. **Agregar fallback cuando `IntersectionObserver` no exista**.
   - Si falta soporte, el hero no inicia y se rompe funcionalidad.
   - Recomendación: fallback sencillo que ejecute `onEnterView()` al cargar.

4. **Controlar tamaño y bitrate de videos como requisito de contenido**.
   - El componente ya carga solo el video activo, pero el mayor costo real sigue siendo peso del MP4.
   - Recomendación: versiones por breakpoint y compresión agresiva (H.264 baseline, GOP razonable, sin audio si no se usa). Objetivo: primer video por debajo de ~1.5–2.5 MB.

5. **Evitar doble carga de assets por sección repetida**.
   - Si esta sección puede repetirse, `stylesheet_tag` y `<script defer>` dentro del section pueden duplicarse.
   - Recomendación: mover inclusión a layout/theme principal o proteger con flag global (`window.__st4rtHeroLoaded`).

## Prioridad Media (performance en runtime y estabilidad)

6. **Evitar listeners globales por cada instancia (`resize`, `visibilitychange`)**.
   - Cada hero registra sus propios listeners y timers.
   - Recomendación: centralizar un bus global (1 listener) que notifique a instancias.

7. **Optimizar prefetch condicional por red/dispositivo**.
   - `prefetch` siempre puede desperdiciar datos en conexiones lentas.
   - Recomendación: condicionar con `navigator.connection?.saveData` y `effectiveType`.

8. **No usar estilos inline para mostrar/ocultar botón**.
   - Cambiar `style.display` de forma imperativa puede complicar mantenimiento.
   - Recomendación: togglear clase utilitaria (`is-hidden`).

9. **Agregar placeholder visual del primer frame (poster)**.
   - Mejora perceived performance antes de que arranque el video.
   - Recomendación: campo opcional `poster` por slide y asignarlo al `video` activo.

10. **Añadir debouncing consistente con `requestAnimationFrame` en resize**.
    - Actualmente hay timeout fijo de 180ms por instancia.
    - Recomendación: usar un scheduler compartido por frame.

## Prioridad Baja (estructura, DX y UX/UI)

11. **Separar lógica de estado en un mini controlador por instancia**.
    - Facilita testeo y reduce acoplamiento de funciones auxiliares.

12. **Documentar contrato de datos del JSON embebido**.
    - Definir explícitamente campos requeridos/opcionales para evitar errores de contenido.

13. **Mejorar accesibilidad del CTA y textos dinámicos**.
    - Añadir `aria-live="polite"` al contenedor textual si el contenido rota automáticamente.
    - Validar contraste de overlay + texto para WCAG.

14. **Agregar controles UX opcionales**.
    - Pausar/reanudar slider, indicadores de slide y navegación manual mejoran usabilidad.

15. **Agregar métricas de observabilidad**.
    - Instrumentar tiempos de `first video play`, errores de reproducción y tasa de fallback.

## Hallazgos concretos detectados en el código actual

- Buen enfoque de lazy-init con `IntersectionObserver` y carga del video activo únicamente.
- Se usa `preload="none"` en ambos `<video>`, correcto para no disparar descarga inicial innecesaria.
- Se fuerza reflow con `offsetWidth` para reiniciar animación.
- Se usa `innerHTML` en cada render de slide.
- Se adjuntan listeners globales dentro de cada `initHero`.

## Plan de implementación sugerido (rápido y seguro)

1. Sprint 1 (rápido):
   - Fallback para `IntersectionObserver`.
   - Guardas de red para `prefetch`.
   - Quitar reflow forzado y migrar a trigger de animación con `requestAnimationFrame`.

2. Sprint 2 (impacto alto):
   - Pipeline de encoding de video + objetivos de peso por resolución.
   - Soporte `poster` por slide.

3. Sprint 3 (mantenibilidad/UX):
   - Refactor a controlador por instancia.
   - Controles manuales de navegación + mejoras A11y.
