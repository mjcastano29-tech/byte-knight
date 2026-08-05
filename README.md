# Byte Knight: Packet Loss

Juego web 2D minimalista de estética retro. Controla un **Byte** —un paquete de datos pixelado— y avanza por una red de fibra óptica hasta alcanzar el servidor principal sin perder todos tus paquetes.

![Estado: juego web estático](https://img.shields.io/badge/estado-listo-00e6d0?style=flat-square)
![Tecnología: HTML, CSS y JavaScript](https://img.shields.io/badge/HTML%20%2F%20CSS%20%2F%20JS-sin%20dependencias-a8ff35?style=flat-square)

## Jugar

No requiere instalación ni proceso de compilación. Abre [`index.html`](./index.html) en un navegador moderno.

Como alternativa, puedes iniciar un servidor local desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

Después visita `http://localhost:8000`.

## Controles

| Acción | Teclado | Móvil |
| --- | --- | --- |
| Mover el Byte | Flechas o `W` `A` `S` `D` | Deslizar en la dirección deseada |
| Pausar / continuar | `P` o `Esc` | Botón `Ⅱ` |

## Mecánicas

- **Data Dots cian:** otorgan 10 puntos.
- **Tokens SSL amarillos:** aportan 50 puntos y activan cifrado durante **3 segundos**. Mientras el cifrado está activo, el Byte es invulnerable al malware.
- **Firewall, Pop-ups y Antivirus:** restan una vida al colisionar.
- **Lag Spikes:** ralentizan brevemente el desplazamiento, sin restar vidas.
- **Servidor principal:** alcanza la parte superior de la red para completar la transmisión.

El entorno se genera mediante carriles procedurales con obstáculos que se desplazan horizontalmente. Cada partida presenta una ruta distinta.

## Estructura

```text
.
├── index.html  # Interfaz, HUD y pantalla de inicio/pausa
├── style.css   # Diseño retro, responsive y efectos de monitor
├── game.js     # Bucle de juego, renderizado Canvas y mecánicas
└── README.md
```

## Créditos técnicos

Implementado con Canvas 2D, HTML, CSS y JavaScript nativo; no utiliza dependencias externas de JavaScript. La estética usa una rejilla estricta, paleta crema/cian/verde fósforo y sprites construidos por código.
