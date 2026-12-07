import type { GameMap } from '../types/valorant'

export const maps: GameMap[] = [
  {
    name: 'Ascent',
    location: 'Italia',
    sites: ['A', 'B'],
    note: 'Pasillos abiertos y un medio que decide el mapa.',
    description:
      'Una plaza italiana sin mecánicas especiales: el medio conecta ambos sitios y quien lo controla domina la partida. Es el mapa clásico para aprender a atacar y a defender.',
  },
  {
    name: 'Bind',
    location: 'Marruecos',
    sites: ['A', 'B'],
    note: 'Sin medio: dos teleportes conectan los sitios.',
    description:
      'En una ciudad marroquí, dos teleportes unen los sitios y cambian por completo las rotaciones. Quien vigila los portales manda sobre el flanco.',
  },
  {
    name: 'Haven',
    location: 'Bután',
    sites: ['A', 'B', 'C'],
    note: 'El único mapa con tres sitios de ataque.',
    description:
      'Un monasterio butanés con tres puntos a defender. La defensa debe repartirse entre tres frentes y el ataque puede elegir por dónde golpear.',
  },
  {
    name: 'Split',
    location: 'Japón',
    sites: ['A', 'B'],
    note: 'Torres y cuerdas verticales sobre un medio cerrado.',
    description:
      'Calles japonesas con altura y cuerdas en un medio apretado. Favorece la utilidad y los flancos bien coordinados.',
  },
  {
    name: 'Icebox',
    location: 'Rusia',
    sites: ['A', 'B'],
    note: 'Rampas y tirolinas en un puerto helado.',
    description:
      'Un puerto congelado lleno de contenedores, rampas y tirolinas. Las alturas y los cruces verticales deciden cada ronda.',
  },
  {
    name: 'Breeze',
    location: 'Caribe',
    sites: ['A', 'B'],
    note: 'Distancias largas y pasillos amplios junto al mar.',
    description:
      'Playas abiertas con líneas de visión larguísimas. Los francotiradores y los agentes móviles mandan en sus pasillos anchos.',
  },
  {
    name: 'Fracture',
    location: 'Estados Unidos',
    sites: ['A', 'B'],
    note: 'Los atacantes arrancan por los dos lados del mapa.',
    description:
      'El mapa más atípico: los atacantes salen desde los dos extremos y pellizcan a una defensa que nunca está del todo segura.',
  },
  {
    name: 'Pearl',
    location: 'Portugal',
    sites: ['A', 'B'],
    note: 'Ciudad sumergida sin mecánicas especiales.',
    description:
      'Una ciudad submarina geométrica y predecible, sin trucos. La ejecución limpia y la comunicación valen más que cualquier mecánica.',
  },
  {
    name: 'Lotus',
    location: 'India',
    sites: ['A', 'B', 'C'],
    note: 'Tres sitios con puertas giratorias y un portal silencioso.',
    description:
      'Tres sitios, puertas que giran y un portal silencioso. El ritmo de las rotaciones cambia con cada puerta que se abre o se cierra.',
  },
  {
    name: 'Sunset',
    location: 'Estados Unidos',
    sites: ['A', 'B'],
    note: 'Callejones apretados en una ciudad californiana.',
    description:
      'Calles californianas con ángulos cerrados y combates a corta distancia. Un mapa rápido donde cada esquina se disputa.',
  },
  {
    name: 'Abyss',
    location: 'Desconocido',
    sites: ['A', 'B'],
    note: 'Sin barandillas: un paso en falso y caes.',
    description:
      'Un complejo sin barandillas: un mal paso y caes al vacío. Castiga el posicionamiento descuidado como ningún otro.',
  },
  {
    name: 'Corrode',
    location: 'Francia',
    sites: ['A', 'B'],
    note: 'Calles medievales convertidas en mina de radianita.',
    description:
      'Un castillo medieval francés reconvertido en mina de radianita. Tres calles clásicas y maquinaria industrial entre murallas, sin mecánicas que distraigan.',
  },
  {
    name: 'Summit',
    location: 'China',
    sites: ['A', 'B'],
    note: 'Muros abatibles que rehacen el mapa en cada ronda.',
    description:
      'La academia Radiante más avanzada de China, entre las montañas de Zhangjiajie. Tres muros abatibles cambian el campo en plena ronda.',
  },
]
