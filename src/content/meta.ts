import type {
  AgentStat,
  FocusFilter,
  MapMeta,
  PatchNote,
  RankFilter,
  Synergy,
  TierList,
} from '../types/meta'

export const seasonMeta = {
  season: 'Season 2026',
  version: 'V26',
  act: 'Acto 6',
  patch: '13.11',
  patchDate: '1 de diciembre de 2026',
  actStart: '13 de octubre de 2026',
  reset: '5–6 de enero de 2027',
  next: 'V27 Acto 1',
}

export const seasonHighlights = [
  {
    id: 'agent',
    label: 'Agente nuevo',
    value: 'Hush',
    detail: 'Duelista · Agente #31',
    meta: 'Parche 13.09',
  },
  {
    id: 'weapon',
    label: 'Arma ajustada',
    value: 'Warden',
    detail: 'Buffs de compra media y fuerza',
    meta: 'Parche 13.11',
  },
  {
    id: 'rating',
    label: 'Novedad competitiva',
    value: 'Map Rating',
    detail: 'Puntuación 0–500 · rango C a S',
    meta: 'Sistema nuevo',
  },
]

export const rankFilters: Array<{
  id: RankFilter
  label: string
  hint?: string
}> = [
  { id: 'todos', label: 'Todos' },
  { id: 'alto', label: 'Alto Elo', hint: 'Inmortal+' },
  { id: 'medios', label: 'Rangos medios' },
]

export const focusFilters: Array<{ id: FocusFilter; label: string }> = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'soloq', label: 'SoloQ' },
  { id: 'coordinado', label: 'Coordinado' },
]

export const rankRead: Record<RankFilter, string> = {
  todos:
    'Lectura mixta: el impacto individual y la utilidad de equipo pesan por igual.',
  alto: 'En Inmortal+ prioriza utilidad encadenada, información y control de mapa.',
  medios: 'En rangos medios rinde más la autosuficiencia y el impacto directo.',
}

export const focusRead: Record<FocusFilter, string> = {
  resumen: 'Vista global del parche 13.11 y su rotación competitiva.',
  soloq:
    'Cola individual: picks autosuficientes y duelos ganados por cuenta propia.',
  coordinado: 'Premier y equipos: utilidad encadenada, macro y ejecuciones.',
}

export const mapPool: MapMeta[] = [
  {
    name: 'Summit',
    focus:
      '3 carriles y 2 sites; los muros abatibles sellan rutas durante toda la ronda.',
    side: 'def',
    sideNote: 'Equilibrada · leve ventaja DEF',
    dominantRole: 'Controlador · Centinela',
    comp: [
      { role: 'Duelista', agents: ['Neon', 'Jett'] },
      { role: 'Iniciador', agents: ['Sova'] },
      { role: 'Controlador', agents: ['Viper'] },
      { role: 'Controlador', agents: ['Clove', 'Omen'] },
      { role: 'Centinela', agents: ['Killjoy', 'Vyse'] },
    ],
    notes: [
      'Los muros abatibles cambian el mapa ronda a ronda: guarda daño o un pinchazo para reabrir rutas.',
      'Con dos sites, el carril central vale más que el primer contacto: gana información antes de entrar.',
    ],
    roundTips: [
      'En DEF, retrasa el retake: deja que el ataque gaste utilidad y reabre la ruta con el muro.',
      'En ATK, fija rotaciones con presión en un site y corta el rotate con el muro.',
    ],
  },
  {
    name: 'Corrode',
    focus:
      'Pueblo-castillo minero de 3 carriles con maquinaria industrial y ángulos cerrados.',
    side: 'atk',
    sideNote: 'Ligero foco en ejecución ATK',
    dominantRole: 'Doble Controlador · Iniciador',
    comp: [
      { role: 'Duelista', agents: ['Waylay', 'Raze'] },
      { role: 'Iniciador', agents: ['Fade'] },
      { role: 'Iniciador', agents: ['KAY/O'] },
      { role: 'Controlador', agents: ['Omen', 'Clove'] },
      { role: 'Controlador', agents: ['Viper'] },
    ],
    notes: [
      'Los ángulos cerrados premian la limpieza con utilidad; evita entrar en fila por los pasillos.',
      'La maquinaria tapa líneas largas: la info temprana rinde más que el duelo a ciegas.',
    ],
    roundTips: [
      'En ATK, abre dos ángulos a la vez con humo y flash antes de cruzar el choke.',
      'En DEF, juega retake desde el carril opuesto; no regales el primer contacto.',
    ],
  },
  {
    name: 'Abyss',
    focus:
      'Base subterránea sin muros exteriores: una caída al vacío castiga cada paso.',
    side: 'even',
    sideNote: 'Control de líneas largas y retakes',
    dominantRole: 'Iniciador de info · Duelista móvil',
    comp: [
      { role: 'Duelista', agents: ['Jett', 'Waylay'] },
      { role: 'Iniciador', agents: ['Sova'] },
      { role: 'Iniciador', agents: ['KAY/O'] },
      { role: 'Controlador', agents: ['Astra', 'Clove'] },
      { role: 'Centinela', agents: ['Cypher'] },
    ],
    notes: [
      'Sin muros exteriores, el borde es muerte segura: controla el espacio antes de empujar.',
      'Las líneas largas favorecen el info temprano y los retakes con utilidad desde el vacío.',
    ],
    roundTips: [
      'En ATK, asegura el borde con humo antes de plantar; no pelees de espaldas al vacío.',
      'En DEF, usa la caída como presión: obliga al ataque a gastar movilidad cerca del borde.',
    ],
  },
  {
    name: 'Bind',
    focus:
      '2 sites, sin Mid, con teletransportadores unidireccionales que rompen las rotaciones.',
    side: 'atk',
    sideNote: 'Ataque explosivo y retakes rápidos',
    dominantRole: 'Controlador · Duelista explosivo',
    comp: [
      { role: 'Duelista', agents: ['Raze'] },
      { role: 'Iniciador', agents: ['Skye'] },
      { role: 'Iniciador', agents: ['Fade', 'Tejo'] },
      { role: 'Controlador', agents: ['Brimstone'] },
      { role: 'Controlador', agents: ['Viper', 'Clove'] },
    ],
    notes: [
      'Sin Mid, los teletransportadores deciden las rotaciones: escucha el TP antes de comprometer el retake.',
      'Dos sites permiten un ataque explosivo, pero el retake castiga quedarse atrapado en el TP.',
    ],
    roundTips: [
      'En ATK, usa el TP para cambiar de site tras fijar rotaciones, no como entrada principal.',
      'En DEF, no persigas por el TP: cierra el ángulo y espera la info del compañero.',
    ],
  },
  {
    name: 'Haven',
    focus:
      '3 sites (A, B y C); exige rotaciones rápidas y un control de información constante.',
    side: 'even',
    sideNote: 'Macro juego y control de información',
    dominantRole: 'Iniciador · Centinela',
    comp: [
      { role: 'Duelista', agents: ['Jett', 'Phoenix'] },
      { role: 'Iniciador', agents: ['Sova'] },
      { role: 'Iniciador', agents: ['Breach'] },
      { role: 'Controlador', agents: ['Omen', 'Clove'] },
      { role: 'Controlador', agents: ['Viper'] },
    ],
    notes: [
      'Con tres sites, la información vale más que el stack: un pick temprano reordena la defensa.',
      'Las rotaciones rápidas castigan al ataque que se queda demasiado tiempo en un site.',
    ],
    roundTips: [
      'En DEF, no sobre-rotes: mantén un ancla por site y muévete solo con información.',
      'En ATK, fija dos sites con amenaza y ejecuta el tercero cuando la rotación ya se movió.',
    ],
  },
  {
    name: 'Lotus',
    focus:
      '3 sites con puertas giratorias de piedra y un conducto astral para rotar en silencio.',
    side: 'atk',
    sideNote: 'Presión en A Rubble y rotaciones rápidas',
    dominantRole: 'Doble Controlador · Duelista',
    comp: [
      { role: 'Duelista', agents: ['Raze'] },
      { role: 'Iniciador', agents: ['Fade'] },
      { role: 'Controlador', agents: ['Omen', 'Clove'] },
      { role: 'Controlador', agents: ['Viper'] },
      { role: 'Centinela', agents: ['Vyse', 'Killjoy'] },
    ],
    notes: [
      'Las puertas giratorias cortan el mapa sin sonido: coordina el timing antes de abrirlas.',
      'El conducto astral es una rotación silenciosa; úsalo para retake o flanco, no para huir.',
    ],
    roundTips: [
      'En ATK, abre una puerta para fijar y usa el conducto para el segundo contacto.',
      'En DEF, protege el conducto con info; un flanco silencioso rompe el retake.',
    ],
  },
  {
    name: 'Sunset',
    focus:
      '3 carriles clásicos con una fuerte disputa por el control de Mid y B Main.',
    side: 'even',
    sideNote: 'Disputa central por Mid y B Main',
    dominantRole: 'Centinela · Iniciador',
    comp: [
      { role: 'Duelista', agents: ['Raze', 'Neon'] },
      { role: 'Iniciador', agents: ['Sova'] },
      { role: 'Iniciador', agents: ['Breach', 'KAY/O'] },
      { role: 'Controlador', agents: ['Omen', 'Clove'] },
      { role: 'Centinela', agents: ['Cypher', 'Killjoy'] },
    ],
    notes: [
      'Mid es la bisagra: quien lo controla elige site y corta rotaciones.',
      'B Main concentra la disputa; gana el ángulo antes de gastar humos en la entrada.',
    ],
    roundTips: [
      'En ATK, toma Mid con utilidad y amenaza ambos sites antes de ejecutar.',
      'En DEF, no regales Mid en el primer contacto; pide info y juega retake con números.',
    ],
  },
]

export const mapsOutOfRotation = [
  'Ascent',
  'Split',
  'Breeze',
  'Fracture',
  'Icebox',
  'Pearl',
]

export const agentStats: Record<
  'winRate' | 'pickRate' | 'leastPicked',
  AgentStat[]
> = {
  winRate: [
    {
      name: 'Clove',
      role: 'Controlador',
      winRate: 54.85,
      pickRate: 50.0,
      kd: 0.96,
      trend: 'up',
    },
    {
      name: 'Sage',
      role: 'Centinela',
      winRate: 53.37,
      pickRate: 31.44,
      kd: 0.93,
      trend: 'up',
    },
    {
      name: 'Killjoy',
      role: 'Centinela',
      winRate: 51.56,
      pickRate: 7.63,
      kd: 0.99,
      trend: 'up',
    },
    {
      name: 'Sova',
      role: 'Iniciador',
      winRate: 51.05,
      pickRate: 24.28,
      kd: 0.98,
      trend: 'flat',
    },
    {
      name: 'Phoenix',
      role: 'Duelista',
      winRate: 51.02,
      pickRate: 22.76,
      kd: 1.05,
      trend: 'up',
    },
  ],
  pickRate: [
    {
      name: 'Clove',
      role: 'Controlador',
      winRate: 54.85,
      pickRate: 50.0,
      kd: 0.96,
      trend: 'up',
    },
    {
      name: 'Chamber',
      role: 'Centinela',
      winRate: 48.98,
      pickRate: 43.15,
      kd: 1.11,
      trend: 'flat',
    },
    {
      name: 'Jett',
      role: 'Duelista',
      winRate: 50.25,
      pickRate: 41.77,
      kd: 1.06,
      trend: 'flat',
    },
    {
      name: 'Reyna',
      role: 'Duelista',
      winRate: 50.14,
      pickRate: 41.61,
      kd: 1.07,
      trend: 'down',
    },
    {
      name: 'Sage',
      role: 'Centinela',
      winRate: 53.37,
      pickRate: 31.44,
      kd: 0.93,
      trend: 'up',
    },
  ],
  leastPicked: [
    {
      name: 'Harbor',
      role: 'Controlador',
      winRate: 45.9,
      pickRate: 1.69,
      kd: 0.94,
      trend: 'down',
    },
    {
      name: 'Viper',
      role: 'Controlador',
      winRate: 48.16,
      pickRate: 1.94,
      kd: 1.0,
      trend: 'flat',
    },
    {
      name: 'Astra',
      role: 'Controlador',
      winRate: 47.41,
      pickRate: 3.1,
      kd: 1.02,
      trend: 'down',
    },
    {
      name: 'Veto',
      role: 'Centinela',
      winRate: 49.44,
      pickRate: 3.34,
      kd: 1.03,
      trend: 'up',
    },
    {
      name: 'Vyse',
      role: 'Centinela',
      winRate: 50.16,
      pickRate: 5.08,
      kd: 1.01,
      trend: 'flat',
    },
  ],
}

export const tierLists: TierList[] = [
  {
    id: 'soloq',
    label: 'SoloQ',
    caption: 'Autosuficiencia e impacto individual',
    agents: [
      { name: 'Clove', role: 'Controlador' },
      { name: 'Jett', role: 'Duelista' },
      { name: 'Reyna', role: 'Duelista' },
      { name: 'Chamber', role: 'Centinela' },
      { name: 'Sova', role: 'Iniciador' },
    ],
  },
  {
    id: 'coordinated',
    label: 'Coordinado / Premier',
    caption: 'Utilidad encadenada y macro',
    agents: [
      { name: 'Omen', role: 'Controlador' },
      { name: 'Viper', role: 'Controlador' },
      { name: 'Breach', role: 'Iniciador' },
      { name: 'Fade', role: 'Iniciador' },
      { name: 'Cypher', role: 'Centinela' },
    ],
  },
]

export const synergies: Synergy[] = [
  {
    id: 'entry',
    title: 'Iniciador + Duelista',
    note: 'Limpieza de ángulos y entrada sincronizada: la información abre el sitio y el duelista lo convierte en espacio.',
    groups: [
      { role: 'Iniciador', agents: ['Sova', 'Breach'] },
      { role: 'Duelista', agents: ['Jett', 'Raze'] },
    ],
  },
  {
    id: 'double-smoke',
    title: 'Doble controlador',
    note: 'Corte de líneas amplias en mapas de 3 carriles o 3 sites: humo versátil más un muro que parte el mapa.',
    groups: [
      { role: 'Controlador', agents: ['Omen', 'Clove'] },
      { role: 'Controlador', agents: ['Viper'] },
    ],
  },
]

export const patchNotes: PatchNote[] = [
  {
    tag: 'Pick & Win',
    title: 'Clove domina la cola',
    body: 'Lidera pick rate (50,00%) y win rate (54,85%). Sus humos post-muerte y el ritmo agresivo la consolidan como pick universal.',
  },
  {
    tag: 'SoloQ',
    title: 'Controladores tácticos en segundo plano',
    body: 'Harbor (1,69%), Viper (1,94%) y Astra (3,10%) tienen baja presencia individual, aunque Viper conserva valor en composiciones coordinadas de doble humo.',
  },
  {
    tag: 'Arsenal',
    title: 'Warden sube de valor',
    body: 'Los buffs del parche 13.11 mejoran su rendimiento en rondas de compra media y fuerza, donde compite con rifles de entrada.',
  },
  {
    tag: 'Competitivo',
    title: 'Map Rating cambia el draft',
    body: 'La puntuación por mapa (0–500, rango C a S) incentiva especializar composiciones por escenario en lugar de repetir un pick fijo.',
  },
]
