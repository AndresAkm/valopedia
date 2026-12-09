import type { Agent } from '../types/valorant'

export const agents: Agent[] = [
  {
    name: 'Jett',
    role: 'Duelista',
    origin: 'Corea del Sur',
    signature: 'Se mueve más rápido que el disparo que intenta alcanzarla.',
    lore: 'Creció entre los tejados de Seúl aprendiendo a moverse antes de que nadie pudiera verla. El viento la obedece, y su arrogancia es tan afilada como sus cuchillos.',
    quote: 'Ni siquiera lo intenté.',
    abilities: [
      {
        slot: 'C',
        name: 'Ráfaga Ascendente',
        description: 'Propúlsate hacia el aire AL INSTANTE.',
      },
      {
        slot: 'Q',
        name: 'Impulso Ciclón',
        description:
          'Prepara un desplazamiento AL INSTANTE. REACTIVA para desplazarte hacia adelante o en la dirección en la que te mueves. Se reinicia cada dos asesinatos.',
      },
      {
        slot: 'E',
        name: 'Nube Explosiva',
        description:
          'Lanza una nube AL INSTANTE. Se transforma en un humo breve sobre cualquier superficie o tras un breve lapso. MANTÉN PRESIONADO ACTIVAR para dirigirla en la dirección de tu retícula.',
      },
      {
        slot: 'X',
        name: 'Tormenta de Cuchillas',
        description:
          'Accede AL INSTANTE a cinco cuchillos arrojadizos de gran precisión que infligen daño letal con impactos directos a la cabeza. DISPARA para usarlos. Al conseguir asesinatos, recuperas tus cuchillos. Usa el DISPARO SECUNDARIO para lanzar todos los cuchillos restantes sin recargarlos.',
      },
    ],
  },
  {
    name: 'Phoenix',
    role: 'Duelista',
    origin: 'Reino Unido',
    signature: 'Entra primero y sale ardiendo, literalmente.',
    lore: 'Un londinense con fuego radiante en las venas y una confianza imposible de ignorar. Sus llamas lo curan a él y castigan a quien se atreva a seguirle el ritmo.',
    quote: 'Mírame. Soy el mejor.',
    abilities: [
      {
        slot: 'C',
        name: 'Manitas Calientes',
        description:
          'EQUIPA Manitas Calientes. DISPARA para lanzar. Usa el DISPARO SECUNDARIO para lanzarla por debajo. Al aterrizar, crea una zona de fuego que inflige daño a todos los jugadores.',
      },
      {
        slot: 'Q',
        name: 'Destello en Curva',
        description:
          'EQUIPA un Destello en Curva. DISPARA para curvar hacia la izquierda; usa el DISPARO SECUNDARIO para curvar hacia la derecha. Explota después de un momento y ciega a todos los jugadores que lo miren. Se reinicia cada dos asesinatos.',
      },
      {
        slot: 'E',
        name: 'Muro Abrasador',
        description:
          'EQUIPA Muro Abrasador. DISPARA para lanzar un muro de fuego que bloquea la visión e inflige daño a todos los jugadores. MANTÉN PRESIONADO EL DISPARO para dirigirlo en la dirección de tu retícula.',
      },
      {
        slot: 'X',
        name: 'Va de Fuego',
        description:
          'Coloca un marcador en tu ubicación AL INSTANTE. Al recibir daño letal o cuando Va de Fuego expira, regresas al marcador con la vida completa y la cantidad de armadura que tenías al activar la habilidad.',
      },
    ],
  },
  {
    name: 'Raze',
    role: 'Duelista',
    origin: 'Brasil',
    signature: 'Abre paso con explosivos y buen humor.',
    lore: 'Desde las calles de Salvador, Raze fabrica sus propias bombas y vive cada ronda como una fiesta. Donde ella entra, el mapa estalla en colores.',
    quote: '¡Boom! Te lo dije.',
    abilities: [
      {
        slot: 'C',
        name: 'Paquete Explosivo',
        description:
          'Lanza AL INSTANTE un Paquete Explosivo destructible que se adhiere a las superficies y se arma por completo tras un breve lapso. REACTIVA para detonar y repeler todo lo que impacte. Si se arma por completo, el Paquete Explosivo también infligirá daño a los enemigos.',
      },
      {
        slot: 'Q',
        name: 'Carcasas de Pintura',
        description:
          'EQUIPA una granada de Carcasas de Pintura. DISPARA para lanzarla. Usa el DISPARO SECUNDARIO para lanzarla por debajo. Tras un breve lapso, explota e inflige daño a la vez que crea submuniciones que también infligen daño a todos los jugadores. Se restablece cada dos asesinatos.',
      },
      {
        slot: 'E',
        name: 'Bumbot',
        description:
          'EQUIPA un Bumbot destructible. DISPARA para enviarlo hacia adelante. Persigue al primer enemigo que ve y, al impactar, explota e inflige daño a los enemigos.',
      },
      {
        slot: 'X',
        name: 'Tumbadivas',
        description:
          'Prepara Tumbadivas AL INSTANTE. DISPARA para lanzarla. Explota en cualquier superficie e inflige mucho daño a todos los jugadores.',
      },
    ],
  },
  {
    name: 'Reyna',
    role: 'Duelista',
    origin: 'México',
    signature: 'Convierte cada baja en una segunda oportunidad.',
    lore: 'Reyna extrae la energía vital de sus enemigos y persigue a quienes arrebataron a su hermana. Cada duelo ganado la vuelve más peligrosa.',
    quote: 'Dame tu alma.',
    abilities: [
      {
        slot: 'C',
        name: 'Devorar',
        description:
          'Consume un Orbe de Alma AL INSTANTE para curarte. El exceso de curación se convierte en sobrecuración. Mientras la DEFINITIVA está activa, Devorar se lanza automáticamente.',
      },
      {
        slot: 'Q',
        name: 'Desechar',
        description:
          'Consume un Orbe de Alma AL INSTANTE para volverte intangible por un momento. REACTIVA para cancelar antes de tiempo. Mientras la DEFINITIVA está activa, también obtienes invisibilidad.',
      },
      {
        slot: 'E',
        name: 'La Mirada',
        description:
          'EQUIPA La Mirada destructible. DISPARA para enviarla. Tras un breve lapso, se forma y ofusca a los enemigos que la miren.',
      },
      {
        slot: 'X',
        name: 'La Emperatriz',
        description:
          'Accede a La Emperatriz AL INSTANTE. La Emperatriz otorga potenciador de combate, consumo infinito de Orbes de Alma y sobrecuración permanente.',
      },
    ],
  },
  {
    name: 'Yoru',
    role: 'Duelista',
    origin: 'Japón',
    signature: 'Aparece donde nadie mira con engaños y portales.',
    lore: 'Un callejero de Tokio capaz de rasgar el espacio y robarle a sus rivales la certeza de dónde está. Confía en nadie, mucho menos en los radiantes.',
    quote: 'Nadie me ve venir.',
    abilities: [
      {
        slot: 'C',
        name: 'Punto Ciego',
        description:
          'EQUIPA Punto Ciego. DISPARA para lanzar. Al rebotar en una superficie, explota y ciega a todos los jugadores que miren la explosión.',
      },
      {
        slot: 'Q',
        name: 'Infiltración',
        description:
          'EQUIPA Infiltración. DISPARA para enviarlo hacia adelante. Usa el DISPARO SECUNDARIO para colocarla. REACTIVA para teletransportarte a ella. INTERACTÚA para fingir una teletransportación. Se reinicia cada dos asesinatos.',
      },
      {
        slot: 'E',
        name: 'Engaño',
        description:
          'EQUIPA Engaño. DISPARA para enviar un clon destructible hacia adelante. Usa el DISPARO SECUNDARIO para colocar un marcador en tu ubicación. INTERACTÚA para transformar el marcador en un clon. Los clones avanzan continuamente y giran hacia el primer enemigo que les dispare. Esto aplica ceguera a todos los jugadores que los miren.',
      },
      {
        slot: 'X',
        name: 'Cambio Dimensional',
        description:
          'EQUIPA Cambio Dimensional. DISPARA para volverte intangible e invisible. Infiltración está disponible durante este estado. REACTIVA para salir antes de tiempo.',
      },
    ],
  },
  {
    name: 'Neon',
    role: 'Duelista',
    origin: 'Filipinas',
    signature: 'Corre tendidos eléctricos y corta el mapa en dos.',
    lore: 'La electricidad corre por sus venas desde niña. En Filipinas era una leyenda local; hoy es la chispa que enciende la ofensiva del Protocolo.',
    quote: '¿Puedes seguir mi ritmo?',
    abilities: [
      {
        slot: 'C',
        name: 'Electrorrebote',
        description:
          'Lanza un rayo AL INSTANTE que rebota una vez. Explota en cualquier superficie e inflige conmoción a todos los jugadores.',
      },
      {
        slot: 'Q',
        name: 'Velocidad Relámpago',
        description:
          'Consume combustible AL INSTANTE para obtener velocidad. REACTIVA para cancelar. Usa el DISPARO SECUNDARIO para deslizarte hacia adelante o en la dirección en la que te mueves. Deslizamiento se reinicia cada dos asesinatos.',
      },
      {
        slot: 'E',
        name: 'Carril Rápido',
        description:
          'Lanza AL INSTANTE dos muros que bloquean la visión y se extienden hasta impactar con una superficie.',
      },
      {
        slot: 'X',
        name: 'Potencia Máxima',
        description:
          'Reinicia Velocidad Relámpago AL INSTANTE. Accede a un rayo certero que puede usarse mientras se activa Velocidad Relámpago. DISPARA para usarlo. Al conseguir asesinatos, recarga el combustible por completo.',
      },
    ],
  },
  {
    name: 'Iso',
    role: 'Duelista',
    origin: 'China',
    signature: 'Gana los duelos uno a uno con escudo y puntería.',
    lore: 'Un sicario que desvía el fuego enemigo con la mente. Vive por el duelo y por la siguiente misión que pague lo suficiente.',
    quote: 'Uno a uno. Siempre.',
    abilities: [
      {
        slot: 'C',
        name: 'Recorte',
        description:
          'EQUIPA un Recorte. DISPARA para enviarlo hacia adelante. Aplica supresión y vulnerable a todos los jugadores.',
      },
      {
        slot: 'Q',
        name: 'Remate',
        description:
          'Canaliza Concentración AL INSTANTE. Obtiene un escudo que bloquea una instancia de daño.',
      },
      {
        slot: 'E',
        name: 'Contingencia',
        description:
          'EQUIPA Contingencia. DISPARA para lanzar hacia adelante un muro indestructible que bloquea la visión. Usa el DISPARO SECUNDARIO para lanzar un muro más lento.',
      },
      {
        slot: 'X',
        name: 'Lista Negra',
        description:
          'EQUIPA Lista Negra. DISPARA para lanzar una zona que te arrastra a ti y al primer enemigo impactado a un duelo. Canaliza Concentración al inicio de un duelo.',
      },
    ],
  },
  {
    name: 'Waylay',
    role: 'Duelista',
    origin: 'Tailandia',
    signature: 'Se refracta entre destellos para golpear por sorpresa.',
    lore: 'Waylay se descompone en destellos de luz para golpear desde ángulos imposibles. Llegó al Protocolo buscando respuestas sobre su propio poder.',
    quote: 'Ahora me ves...',
    abilities: [
      {
        slot: 'C',
        name: 'Velocidad de la Luz',
        description:
          'EQUIPA Velocidad de la Luz. DISPARA para desplazarte hacia adelante dos veces. Usa el DISPARO SECUNDARIO para desplazarte hacia adelante una vez. Solo el primer desplazamiento puede elevarte.',
      },
      {
        slot: 'Q',
        name: 'Refracción',
        description:
          'Coloca un marcador en tu ubicación AL INSTANTE. REACTIVA para viajar hacia él. Mientras viaja, Waylay es inmune, pero no puede ver a los enemigos. Se reinicia cada dos asesinatos.',
      },
      {
        slot: 'E',
        name: 'Saturación',
        description:
          'EQUIPA Saturación. DISPARA para lanzarla. Explota al aterrizar y aplica obstaculización a todos los jugadores.',
      },
      {
        slot: 'X',
        name: 'Ilusión Convergente',
        description:
          'EQUIPA Ilusión Convergente. DISPARA para obtener velocidad y lanzar una zona que obstaculiza a todos los jugadores.',
      },
    ],
  },
  {
    name: 'Hush',
    role: 'Duelista',
    origin: 'China',
    signature:
      'Redirige su utilidad en pleno vuelo y suspende al enemigo en el aire.',
    lore: 'Operativa de Guangdong con un dominio telequinético que cierra los casos más clasificados. Desarma a sus rivales con precisión quirúrgica antes de que puedan reaccionar.',
    quote: 'Silencio. Escucha.',
    abilities: [
      {
        slot: 'C',
        name: 'Orbe Flash',
        description:
          'EQUIPA un Orbe Flash. DISPARA para lanzarlo. O usa DISPARO SECUNDARIO para prepararlo y REACTIVA para lanzarlo hacia donde apunta tu retícula. Explota en cualquier superficie o por sí solo tras un momento, cegando a todos los jugadores que lo vean.',
      },
      {
        slot: 'Q',
        name: 'Cinestesia',
        description:
          'EQUIPA Cinestesia. DISPARA para lanzarla. O usa DISPARO SECUNDARIO para prepararla y REACTIVA para lanzarla hacia donde apunta tu retícula. Explota en cualquier superficie o por sí sola tras un momento. La explosión atrae a todos los jugadores hacia el centro y los conmociona si chocan contra cualquier superficie u otro jugador. Se reinicia cada dos asesinatos.',
      },
      {
        slot: 'E',
        name: 'Áncora',
        description:
          'Crea un ancla AL INSTANTE. Si Hush está en el aire, levita brevemente. Tras un momento, se impulsa hacia el ancla.',
      },
      {
        slot: 'X',
        name: 'Suspensión',
        description:
          'Prepara la Suspensión AL INSTANTE. DISPARA para enviarla hacia adelante y dirígela con la retícula. REACTIVA o presiona DISPARAR de nuevo para detonarla y levantar a todos los jugadores.',
      },
    ],
  },
  {
    name: 'Brimstone',
    role: 'Controlador',
    origin: 'Estados Unidos',
    signature: 'Cierra el mapa con humo y fuego orbital.',
    lore: 'Veterano de mil campañas, Brimstone lidera el Protocolo VALORANT con humo, fuego y disciplina militar. Nunca manda a nadie donde él no entraría primero.',
    quote: 'Mantengan la posición.',
    abilities: [
      {
        slot: 'C',
        name: 'La Incendiaria',
        description:
          'EQUIPA La Incendiaria. DISPARA para lanzarla. Al aterrizar, crea una zona que inflige daño a todos los jugadores.',
      },
      {
        slot: 'Q',
        name: 'Humo Celestial',
        description:
          'EQUIPA un mapa táctico. DISPARA para fijar las ubicaciones de los humos. Usa el DISPARO SECUNDARIO para lanzar los humos.',
      },
      {
        slot: 'E',
        name: 'Baliza Potenciadora',
        description:
          'Lanza una Baliza Potenciadora AL INSTANTE. Al aterrizar, crea una zona que otorga un potenciador de combate y velocidad a los aliados.',
      },
      {
        slot: 'X',
        name: 'Ataque Orbital',
        description:
          'EQUIPA un mapa táctico. DISPARA para lanzar un Ataque Orbital en una ubicación, lo que inflige mucho daño prolongado a todos los jugadores.',
      },
    ],
  },
  {
    name: 'Viper',
    role: 'Controlador',
    origin: 'Estados Unidos',
    signature: 'Envenena el terreno y lo convierte en zona muerta.',
    lore: 'Química brillante y despiadada, Viper protege sus secretos con veneno y una sonrisa fría. Su territorio no se conquista: se evita.',
    quote: 'Respira hondo.',
    abilities: [
      {
        slot: 'C',
        name: 'Nube Venenosa',
        description:
          'EQUIPA Nube Venenosa. DISPARA para lanzar. Usa el DISPARO SECUNDARIO para lanzarla por debajo. REACTIVA para consumir combustible y crear un humo tóxico que aplica decrecimiento a los enemigos. Se puede recoger durante la FASE DE COMPRA.',
      },
      {
        slot: 'Q',
        name: 'Cortina Tóxica',
        description:
          'EQUIPA Cortina Tóxica. DISPARA para enviarla hacia adelante y colocar una línea de emisores. REACTIVA para consumir combustible y crear un muro tóxico que bloquea la visión y aplica decrecimiento a los enemigos.',
      },
      {
        slot: 'E',
        name: 'Mordedura',
        description:
          'EQUIPA Mordedura. DISPARA para lanzarla. Al caer, crea una zona que aplica vulnerable e inflige daño leve a todos los jugadores.',
      },
      {
        slot: 'X',
        name: 'Fosa Vipérea',
        description:
          'EQUIPA Fosa Vipérea. DISPARA para formar una gran nube tóxica que bloquea la visión y aplica decrecimiento a los enemigos que estén dentro. MANTÉN PRESIONADO ACTIVAR para cancelar la nube.',
      },
    ],
  },
  {
    name: 'Omen',
    role: 'Controlador',
    origin: 'Desconocido',
    signature: 'Siembra miedo y aparece detrás de tu línea.',
    lore: 'Un ser sin rostro ni pasado claro que existe entre las sombras. Omen busca recordar quién fue mientras siembra el pánico en el equipo rival.',
    quote: '¿Me conoces?',
    abilities: [
      {
        slot: 'C',
        name: 'Paranoia',
        description:
          'EQUIPA Paranoia. DISPARA para enviarla hacia adelante. Ofusca y ensordece a todos los jugadores.',
      },
      {
        slot: 'Q',
        name: 'Manto Oscuro',
        description:
          'ENTRA en Visión Sombría. REACTIVA para lanzar humo. MANTÉN PRESIONADO EL DISPARO/DISPARO SECUNDARIO para modificar la distancia. RECARGA para cambiar la vista.',
      },
      {
        slot: 'E',
        name: 'Paso Encubierto',
        description:
          'EQUIPA un Paso Encubierto. DISPARA para canalizar brevemente y luego teletransportarte a la ubicación seleccionada.',
      },
      {
        slot: 'X',
        name: 'Desde las Sombras',
        description:
          'EQUIPA un mapa táctico. DISPARA para iniciar una teletransportación a la ubicación seleccionada. Mientras se teletransporta, Omen aparece como una sombra destructible en el destino. REACTIVA para cancelar.',
      },
    ],
  },
  {
    name: 'Astra',
    role: 'Controlador',
    origin: 'Ghana',
    signature: 'Coloca estrellas que moldean el espacio a su antojo.',
    lore: 'Astra canaliza constelaciones para doblegar el espacio. Su calma esconde el poder de una galaxia entera contenida en cada gesto.',
    quote: 'El cosmos se alinea.',
    abilities: [
      {
        slot: 'C',
        name: 'Pulso Estelar',
        description:
          'ACTIVA una Estrella para detonarla y conmocionar a todos los jugadores alcanzados.',
      },
      {
        slot: 'Q',
        name: 'Nebulosa',
        description: 'ACTIVA una Estrella para transformarla en humo.',
      },
      {
        slot: 'E',
        name: 'Pozo Gravitacional',
        description:
          'ACTIVA una Estrella para crear una zona que atrae a todos los jugadores hacia el centro, explota y aplica vulnerable a todos los jugadores.',
      },
      {
        slot: 'X',
        name: 'División Cósmica',
        description:
          'ENTRA en Forma Astral. Usa el DISPARO SECUNDARIO para equipar División Cósmica. DISPARA para fijar la posición; gira y DISPARA de nuevo para crear un muro indestructible que bloquea el sonido.',
      },
    ],
  },
  {
    name: 'Harbor',
    role: 'Controlador',
    origin: 'India',
    signature: 'Levanta muros de agua que empujan y bloquean.',
    lore: 'Harbor controla el agua con la serenidad de quien ya ganó la batalla. Custodia un antiguo secreto del mar y lo usa para ahogar cualquier avance.',
    quote: 'La marea sube.',
    abilities: [
      {
        slot: 'C',
        name: 'Marea Alta',
        description:
          'EQUIPA la habilidad Marea Alta. DISPARA para lanzar un muro que bloquea la visión y ralentiza a los jugadores que lo atraviesan. MANTÉN PRESIONADO EL DISPARO para dirigirlo en la dirección de tu retícula. Usa el DISPARO SECUNDARIO para detener el muro antes.',
      },
      {
        slot: 'Q',
        name: 'Cúpula',
        description:
          'ENTRA al Abismo. REACTIVA para lanzar humo. MANTÉN PRESIONADO EL DISPARO/DISPARO SECUNDARIO para modificar la distancia. RECARGA para cambiar la vista. Tras el lanzamiento, REACTIVA para transformar el humo en un escudo destructible.',
      },
      {
        slot: 'E',
        name: 'Remolino Ciclónico',
        description:
          'EQUIPA un Remolino Ciclónico. DISPARA para lanzar. Explota al aterrizar y ofusca y ralentiza a todos los jugadores.',
      },
      {
        slot: 'X',
        name: 'Cataclismo',
        description:
          'EQUIPA la habilidad Cataclismo. DISPARA para lanzar un muro que bloquea la visión, ofusca y ralentiza a los jugadores que entren en contacto. REACTIVA para detener el muro antes.',
      },
    ],
  },
  {
    name: 'Clove',
    role: 'Controlador',
    origin: 'Escocia',
    signature: 'Ni la muerte detiene su control del humo.',
    lore: 'Clove juega con la muerte y siempre vuelve por más. Su humor ligero esconde una conexión extraña con el más allá.',
    quote: '¿Otra vez yo? Sí.',
    abilities: [
      {
        slot: 'C',
        name: 'Carambola',
        description:
          'EQUIPA Carambola. DISPARA para lanzar. Explota al aterrizar y aplica decrecimiento a todos los jugadores.',
      },
      {
        slot: 'Q',
        name: 'Treta',
        description:
          'EQUIPA un mapa táctico. DISPARA para fijar las ubicaciones de los humos. Usa el DISPARO SECUNDARIO para lanzar los humos. Al morir, Clove puede acceder a Treta para lanzar humos de corta duración.',
      },
      {
        slot: 'E',
        name: 'Tentempié',
        description:
          'ACTÍVALA sobre un enemigo muerto seleccionado al que le infligiste daño o eliminaste para obtener velocidad y sobrecuración.',
      },
      {
        slot: 'X',
        name: 'No Morí',
        description:
          'Al morir, ACTIVA para canalizar una autorresurrección. Durante la canalización, Clove es intangible. REACTIVA para terminar la canalización antes. Una vez que resucita, consigue un asesinato o una asistencia de daño para seguir con vida.',
      },
    ],
  },
  {
    name: 'Miks',
    role: 'Controlador',
    origin: 'Croacia',
    signature:
      'Esculpe el sonido para cortar la visión o impulsar a los suyos.',
    lore: 'Adrijan Vidović fue descubierto tocando en un concierto: sus ondas psicoacústicas movían mentes y objetos. Hoy marca el ritmo de cada ronda del Protocolo.',
    quote: 'Sigue el compás.',
    abilities: [
      {
        slot: 'C',
        name: 'Armonía',
        description:
          'EQUIPA Armonía. DISPARA apuntando hacia un aliado para otorgar un potenciador de combate y velocidad a ambos. El potenciador se restablece al conseguir asesinatos mientras está activo y si ambos jugadores Armonizados siguen con vida. Usa el DISPARO SECUNDARIO para aplicarlo sobre ti sin posibilidad de restablecerlo.',
      },
      {
        slot: 'Q',
        name: 'Campo Sonoro',
        description:
          'EQUIPA un mapa táctico. DISPARA para fijar las ubicaciones de los humos. Usa el DISPARO SECUNDARIO para lanzar los humos.',
      },
      {
        slot: 'E',
        name: 'Pulso M',
        description:
          'EQUIPA un Pulso M destructible. Usa el DISPARO SECUNDARIO para alternar entre conmoción o curación. DISPARA para lanzar. Emite pulsos de forma repetida al aterrizar y aplica el efecto seleccionado a todos los jugadores dentro del alcance.',
      },
      {
        slot: 'X',
        name: 'Frecuencia Sísmica',
        description:
          'EQUIPA la habilidad Frecuencia Sísmica. DISPARA para lanzar una zona que ensordece, repele y ralentiza a todos los jugadores.',
      },
    ],
  },
  {
    name: 'Sova',
    role: 'Iniciador',
    origin: 'Rusia',
    signature: 'Revela posiciones con flechas y un dron de reconocimiento.',
    lore: 'Cazador meticuloso de las tierras heladas, Sova nunca pierde el rastro de su presa. Su flecha rara vez falla y su paciencia es infinita.',
    quote: 'Los tengo en la mira.',
    abilities: [
      {
        slot: 'C',
        name: 'Proyectil Eléctrico',
        description:
          'EQUIPA un Proyectil Eléctrico. DISPARA para lanzar un proyectil que explota en cualquier superficie e inflige daño a todos los jugadores. MANTÉN PRESIONADO EL DISPARO para aumentar la velocidad del proyectil. Usa el DISPARO SECUNDARIO para que rebote hasta dos veces.',
      },
      {
        slot: 'Q',
        name: 'Proyectil Rastreador',
        description:
          'EQUIPA un Proyectil Rastreador destructible. DISPARA para lanzar un proyectil que revela repetidamente a los enemigos cercanos que estén dentro del alcance y la línea de visión. MANTÉN PRESIONADO EL DISPARO para aumentar la velocidad del proyectil. Usa el DISPARO SECUNDARIO para que rebote hasta dos veces.',
      },
      {
        slot: 'E',
        name: 'Dron Búho',
        description:
          'EQUIPA un Dron Búho destructible. DISPARA para tomar el control. DISPARA de nuevo para lanzar un dardo que revela repetidamente a los enemigos.',
      },
      {
        slot: 'X',
        name: 'Furia del Cazador',
        description:
          'EQUIPA Furia del Cazador. DISPARA para lanzar una zona que inflige daño. Se puede disparar hasta dos veces más. Los enemigos alcanzados quedan visibles para Sova.',
      },
    ],
  },
  {
    name: 'Breach',
    role: 'Iniciador',
    origin: 'Suecia',
    signature: 'Atraviesa muros con temblores y destellos.',
    lore: 'Sus brazos mecánicos desatan temblores que atraviesan paredes. Breach entra siempre por la puerta que él mismo destruye.',
    quote: '¡Abran paso!',
    abilities: [
      {
        slot: 'C',
        name: 'Fulgor',
        description:
          'EQUIPA un Fulgor. DISPARA para lanzarlo a través de un muro. Explota y aplica ceguera a todos los jugadores que lo vean.',
      },
      {
        slot: 'Q',
        name: 'Falla Sísmica',
        description:
          'EQUIPA Falla Sísmica. MANTÉN PRESIONADO EL DISPARO para aumentar la distancia. SUELTA para detonar una zona que conmociona a todos los jugadores.',
      },
      {
        slot: 'E',
        name: 'Réplica',
        description:
          'EQUIPA Réplica. DISPARA para lanzar una zona en explosión a través de un muro, la cual inflige daño a quienes impacte.',
      },
      {
        slot: 'X',
        name: 'Trueno Rodante',
        description:
          'EQUIPA Trueno Rodante. DISPARA para lanzar una onda que aplica conmoción y lanza por el aire a todos los jugadores.',
      },
    ],
  },
  {
    name: 'Skye',
    role: 'Iniciador',
    origin: 'Australia',
    signature: 'Explora con animales y cura al equipo.',
    lore: 'Criada entre la naturaleza australiana, Skye explora el terreno y cura a su equipo con la ayuda de sus criaturas. No deja heridos atrás.',
    quote: 'Voy en camino.',
    abilities: [
      {
        slot: 'C',
        name: 'Forjacaminos',
        description:
          'EQUIPA un Forjacaminos destructible. DISPARA para tomar el control. DISPARA de nuevo para arremeter y detonar, lo que conmociona a todos los jugadores e inflige daño a los enemigos impactados directamente.',
      },
      {
        slot: 'Q',
        name: 'Luz Guía',
        description:
          'EQUIPA una Luz Guía. DISPARA para enviarla hacia adelante. MANTÉN PRESIONADO EL DISPARO para dirigirla en la dirección de tu retícula. REACTIVA para detonar y cegar a todos los jugadores que la miren.',
      },
      {
        slot: 'E',
        name: 'Regeneración',
        description:
          'EQUIPA Regeneración. MANTÉN PRESIONADO EL DISPARO para curar a los aliados dentro del alcance y la línea de visión. Usa energía de curación limitada. No se puede curar a sí misma.',
      },
      {
        slot: 'X',
        name: 'Buscadores',
        description:
          'EQUIPA unos Buscadores destructibles. DISPARA para enviar hasta tres Buscadores. Persigue a los tres enemigos más cercanos, los ofusca y los ralentiza al impacto.',
      },
    ],
  },
  {
    name: 'KAY/O',
    role: 'Iniciador',
    origin: 'Desconocido',
    signature: 'Anula habilidades y dispara con precisión robótica.',
    lore: 'Una máquina de guerra creada para anular radiantes. KAY/O busca su propósito más allá de la programación que le dieron.',
    quote: 'Objetivo neutralizado.',
    abilities: [
      {
        slot: 'C',
        name: 'Memoria/FLASH',
        description:
          'EQUIPA una Memoria/FLASH. DISPARA para lanzar. Usa el DISPARO SECUNDARIO para lanzarla por debajo. Explota después de un momento y ciega a todos los jugadores que la miren.',
      },
      {
        slot: 'Q',
        name: 'Punto/CERO',
        description:
          'EQUIPA un Punto/CERO destructible. DISPARA para lanzar. Emite pulsos sobre cualquier superficie y suprime a los enemigos dentro del alcance.',
      },
      {
        slot: 'E',
        name: 'FRAG/mentación',
        description:
          'EQUIPA FRAG/mentación. DISPARA para lanzar. Usa el DISPARO SECUNDARIO para lanzarla por debajo. Explota al aterrizar e inflige pulsos continuos de daño a todos los jugadores.',
      },
      {
        slot: 'X',
        name: 'NULL/cmd',
        description:
          'Obtén una sobrecarga AL INSTANTE y emite pulsos continuos que suprimen a los enemigos dentro del alcance. Sobrecarga otorga un potenciador de combate. Al recibir daño letal, KAY/O cae derribado y sus aliados pueden volver a estabilizarlo.',
      },
    ],
  },
  {
    name: 'Fade',
    role: 'Iniciador',
    origin: 'Turquía',
    signature: 'Caza enemigos con pesadillas que exponen su rastro.',
    lore: 'Fade caza con los miedos de sus enemigos. Cada pesadilla que libera le revela lo que otros intentan esconder.',
    quote: 'Tus miedos me hablan.',
    abilities: [
      {
        slot: 'C',
        name: 'Capturar',
        description:
          'EQUIPA Capturar. DISPARA para lanzar. REACTIVA para soltar antes de tiempo. Al aterrizar, ensordece, aplica decrecimiento e inmoviliza a los enemigos.',
      },
      {
        slot: 'Q',
        name: 'Atormentar',
        description:
          'EQUIPA un Atormentar destructible. DISPARA para lanzarlo. REACTIVA para soltar antes de tiempo. Al aterrizar, marca y revela a los enemigos dentro del alcance y la línea de visión.',
      },
      {
        slot: 'E',
        name: 'Acechadora',
        description:
          'EQUIPA una Acechadora destructible. DISPARA para enviarla hacia adelante. MANTÉN PRESIONADO EL DISPARO para dirigirla en la dirección de tu retícula. Persigue al primer enemigo o Rastro de Terror que ve y lo ofusca al impactar.',
      },
      {
        slot: 'X',
        name: 'Anochecer',
        description:
          'EQUIPA Anochecer. DISPARA para lanzar una onda que ensordece, aplica decrecimiento y marca a los enemigos.',
      },
    ],
  },
  {
    name: 'Gekko',
    role: 'Iniciador',
    origin: 'Estados Unidos',
    signature: 'Recupera y reutiliza sus criaturas entre rondas.',
    lore: 'Gekko lidera una pequeña banda de criaturas radiantes. Recupera a sus amigos tras cada ronda y jamás deja a nadie atrás.',
    quote: 'Vamos, equipo.',
    abilities: [
      {
        slot: 'C',
        name: 'Carnalito',
        description:
          'EQUIPA a un Carnalito destructible. DISPARA para enviarlo hacia adelante. Carnalito persigue al primer enemigo que ve y le aplica conmoción al impactar. Usa DISPARO SECUNDARIO para que Carnalito plante o desactive la Spike en un sitio de bomba seleccionado. Vuelve a su forma de Glóbulo.',
      },
      {
        slot: 'Q',
        name: 'Vértigo',
        description:
          'EQUIPA un Vértigo destructible. DISPARA para lanzarlo. Dispara plasma a los enemigos en su línea de visión y los ciega. Vuelve a su forma de Glóbulo.',
      },
      {
        slot: 'E',
        name: 'Pogo Brutal',
        description:
          'EQUIPA a Pogo. DISPARA para lanzarlo. Usa el DISPARO SECUNDARIO para lanzarlo por debajo. Al aterrizar, crea una zona que inflige daño leve prolongado; luego explota, lo que inflige mucho daño a todos los jugadores. Vuelve a su forma de Glóbulo.',
      },
      {
        slot: 'X',
        name: 'Paliza',
        description:
          'EQUIPA una Paliza destructible. DISPARA para tomar el control. DISPARA de nuevo para arremeter y detonar, lo que detiene a todos los jugadores. DISPARA mientras arremetes para explotarla antes. Vuelve a su forma de Glóbulo solo una vez.',
      },
    ],
  },
  {
    name: 'Tejo',
    role: 'Iniciador',
    origin: 'Colombia',
    signature: 'Coordina drones y misiles guiados sobre el sitio.',
    lore: 'Veterano colombiano con debilidad por los drones y la precisión. Tejo coordina el caos desde el aire antes de que el equipo toque el sitio.',
    quote: 'Impacto confirmado.',
    abilities: [
      {
        slot: 'C',
        name: 'Entrega Especial',
        description:
          'EQUIPA Entrega Especial. DISPARA para lanzarla. Usa el DISPARO SECUNDARIO para lanzarla con rebote. Explota al contacto con cualquier superficie, lo que conmociona e inflige daño a todos los jugadores.',
      },
      {
        slot: 'Q',
        name: 'Misiles Crucero',
        description:
          'EQUIPA un mapa táctico. DISPARA para fijar ubicaciones. Usa el DISPARO SECUNDARIO para lanzar misiles que se desplazan y emiten pulsos de forma continua, lo que inflige daño a todos los jugadores.',
      },
      {
        slot: 'E',
        name: 'Dron Furtivo',
        description:
          'EQUIPA un Dron Furtivo destructible. DISPARA para tomar el control. DISPARA de nuevo para revelar y suprimir a los enemigos cercanos dentro del alcance y la línea de visión.',
      },
      {
        slot: 'X',
        name: 'Armagedón',
        description:
          'EQUIPA un mapa táctico. DISPARA para fijar la posición, gira y DISPARA de nuevo para lanzar una onda que inflige mucho daño a todos los jugadores. Usa el DISPARO SECUNDARIO para cancelar la selección de objetivo.',
      },
    ],
  },
  {
    name: 'Sage',
    role: 'Centinela',
    origin: 'China',
    signature: 'Sostiene la retaguardia con muros y resurrección.',
    lore: 'Sanadora y estratega, Sage equilibra la ofensiva del Protocolo con muros, curación y una resurrección capaz de cambiar una ronda entera.',
    quote: 'La calma precede a la tormenta.',
    abilities: [
      {
        slot: 'C',
        name: 'Orbe Ralentizador',
        description:
          'EQUIPA un Orbe Ralentizador. DISPARA para lanzar. Al aterrizar, crea una zona que ralentiza a todos los jugadores y reproduce una señal auditiva cuando los enemigos la atraviesan.',
      },
      {
        slot: 'Q',
        name: 'Orbe Curativo',
        description:
          'EQUIPA un Orbe Curativo. DISPARA a un aliado herido para otorgarle curación. Usa el DISPARO SECUNDARIO para aplicarlo sobre ti.',
      },
      {
        slot: 'E',
        name: 'Orbe de Barrera',
        description:
          'EQUIPA un Orbe de Barrera destructible. Mientras esté equipado, REACTIVA para girar o MANTÉN PRESIONADO EL DISPARO SECUNDARIO para rotarlo. DISPARA para colocar un muro destructible que se fortifica tras un breve lapso.',
      },
      {
        slot: 'X',
        name: 'Resurrección',
        description:
          'EQUIPA Resurrección. DISPARA a un aliado muerto seleccionado para resucitarlo.',
      },
    ],
  },
  {
    name: 'Cypher',
    role: 'Centinela',
    origin: 'Marruecos',
    signature: 'Vigila cada flanco con trampas y cámaras.',
    lore: 'El espía marroquí construye redes de vigilancia que nadie ve. Su familia es el precio que paga por su silencio y su precisión.',
    quote: 'Te tengo.',
    abilities: [
      {
        slot: 'C',
        name: 'Ciberjaula',
        description:
          'Lanza una Ciberjaula AL INSTANTE. INTERACTÚA para crear un cilindro que bloquea la visión y reproduce una señal auditiva cuando los enemigos entran en contacto. Se puede recoger durante la FASE DE COMPRA.',
      },
      {
        slot: 'Q',
        name: 'Cámara Espía',
        description:
          'EQUIPA una Cámara Espía destructible. DISPARA para colocarla. Cámara Espía entra en sigilo después de colocarla. REACTIVA para controlarla. DISPARA para lanzar un dardo que revela la ubicación de los enemigos impactados hasta que se lo quiten. Se puede recoger.',
      },
      {
        slot: 'E',
        name: 'Cable Trampa',
        description:
          'EQUIPA un Cable Trampa destructible. DISPARA para colocar un cable entre superficies. Cable Trampa entra en sigilo después de colocarlo. Se activa cuando los enemigos entran en contacto con él, los inmoviliza y, tras un breve lapso, los revela si no se destruye el Cable Trampa. Se puede recoger.',
      },
      {
        slot: 'X',
        name: 'Asalto Neural',
        description:
          'ACTÍVALO sobre el enemigo muerto seleccionado. Tras un breve lapso, revela dos veces una imagen de la ubicación de los enemigos con vida.',
      },
    ],
  },
  {
    name: 'Killjoy',
    role: 'Centinela',
    origin: 'Alemania',
    signature: 'Automatiza la defensa con torretas y alarmas.',
    lore: 'Genio alemán de la robótica, Killjoy convierte cada defensa en una trampa automatizada. Si algo se mueve, ya lo tiene medido.',
    quote: 'Todo bajo control.',
    abilities: [
      {
        slot: 'C',
        name: 'Alarmabot',
        description:
          'EQUIPA un Alarmabot destructible. DISPARA para colocarlo. Alarmabot entra en sigilo después de colocarlo. Se activa al detectar enemigos visibles dentro del alcance. Persigue al primer enemigo que ve, explota y aplica vulnerable. Se puede recuperar.',
      },
      {
        slot: 'Q',
        name: 'Torreta',
        description:
          'EQUIPA una Torreta destructible. Mientras esté equipada, REACTIVA para cambiar la dirección o MANTÉN PRESIONADO EL DISPARO SECUNDARIO para rotarla. DISPARA para colocarla. Dispara a los enemigos en su línea de visión. Se puede recuperar.',
      },
      {
        slot: 'E',
        name: 'Nanoplaga',
        description:
          'EQUIPA una Nanoplaga destructible. DISPARA para lanzar. Usa el DISPARO SECUNDARIO para lanzarla por debajo. La Nanoplaga entra en sigilo al aterrizar. INTERACTÚA para crear una zona que inflige daño a todos los jugadores. Se puede recoger durante la FASE DE COMPRA.',
      },
      {
        slot: 'X',
        name: 'Contención',
        description:
          'EQUIPA un Dispositivo Inmovilizador destructible. DISPARA para preparar una zona. Tras un breve lapso, detiene a los enemigos dentro del alcance.',
      },
    ],
  },
  {
    name: 'Chamber',
    role: 'Centinela',
    origin: 'Francia',
    signature: 'Domina ángulos largos con su arma y teleportes.',
    lore: 'Chamber combina sastrería impecable con puntería letal. Su lealtad responde a sus propios intereses y a un contrato bien redactado.',
    quote: 'Para eso me pagan.',
    abilities: [
      {
        slot: 'C',
        name: 'Cazador de Cabezas',
        description:
          'EQUIPA Cazador de Cabezas. DISPARA para usarlo. Presiona el DISPARO SECUNDARIO para usar la mira.',
      },
      {
        slot: 'Q',
        name: 'Rendezvous',
        description:
          'EQUIPA un Rendezvous destructible. DISPARA para colocarlo. Mientras estés dentro de su alcance, REACTIVA para teletransportarte a él al instante. Se puede recuperar.',
      },
      {
        slot: 'E',
        name: 'Marca Registrada',
        description:
          'EQUIPA una Marca Registrada destructible. DISPARA para colocarla. Se activa al detectar enemigos visibles dentro del alcance y crea una zona que ralentiza a todos los jugadores. Se puede recuperar.',
      },
      {
        slot: 'X',
        name: 'Tour de Force',
        description:
          'ACTIVA para obtener un rifle de francotirador que inflige daño letal con impactos directos en la parte superior del cuerpo. DISPARA para usarlo. Presiona el DISPARO SECUNDARIO para usar la mira. Al conseguir asesinatos, creas una zona que ralentiza a todos los jugadores.',
      },
    ],
  },
  {
    name: 'Deadlock',
    role: 'Centinela',
    origin: 'Noruega',
    signature: 'Bloquea avances con redes y barreras sónicas.',
    lore: 'Deadlock despliega redes y barreras sónicas para sellar el mapa. Su disciplina roza lo inhumano y su paciencia es una amenaza en sí misma.',
    quote: 'Nadie pasa.',
    abilities: [
      {
        slot: 'C',
        name: 'Sensor Sónico',
        description:
          'EQUIPA un Sensor Sónico destructible. DISPARA para colocarlo. Se activa al detectar el ruido de un enemigo cercano y genera una zona que conmociona a todos los jugadores. El Sensor Sónico entra en sigilo después de colocarlo. Se puede recoger.',
      },
      {
        slot: 'Q',
        name: 'GravNet',
        description:
          'EQUIPA GravNet. DISPARA para lanzar. Usa el DISPARO SECUNDARIO para lanzarla por debajo. Explota al aterrizar y obliga a todos los jugadores a agacharse y moverse lentamente hasta quitarse la red.',
      },
      {
        slot: 'E',
        name: 'Malla Protectora',
        description:
          'EQUIPA Malla Protectora. DISPARA para lanzar. Al aterrizar, crea marcadores destructibles que se fortifican tras un breve lapso. Estos marcadores forman barreras que bloquean el movimiento de los jugadores.',
      },
      {
        slot: 'X',
        name: 'Aniquilación',
        description:
          'EQUIPA Aniquilación. DISPARA para lanzar una zona que atrapa al primer enemigo a su paso en un capullo destructible y lo arrastra por un camino para infligirle daño letal, a menos que se destruya el capullo.',
      },
    ],
  },
  {
    name: 'Vyse',
    role: 'Centinela',
    origin: 'Desconocido',
    signature: 'Controla el espacio con espinas y rosas metálicas.',
    lore: 'Vyse controla el terreno con espinas metálicas y rosas que no perdonan. Su calma glacial anticipa siempre la trampa.',
    quote: 'Bienvenido al jardín.',
    abilities: [
      {
        slot: 'C',
        name: 'Cortacaminos',
        description:
          'EQUIPA Cortacaminos. DISPARA para colocarlo. Cortacaminos entra en sigilo después de colocarlo. Se activa cuando los enemigos caminan sobre él y, tras un breve lapso, crea un muro indestructible por un momento. Se puede recuperar durante la FASE DE COMPRA.',
      },
      {
        slot: 'Q',
        name: 'Rosa Metálica',
        description:
          'EQUIPA una Rosa Metálica destructible. DISPARA para colocarla. Usa el DISPARO SECUNDARIO para colocarla a través de un muro. REACTIVA para cegar a todos los jugadores que la miren. Se puede recuperar.',
      },
      {
        slot: 'E',
        name: 'Enredadera Filosa',
        description:
          'EQUIPA una Enredadera Filosa destructible. DISPARA para lanzar. La Enredadera Filosa entra en sigilo al aterrizar. INTERACTÚA para crear una zona que ralentiza e inflige daño a los jugadores que se mueven a través de ella. Se puede recuperar durante la FASE DE COMPRA.',
      },
      {
        slot: 'X',
        name: 'Jardín Magnético',
        description:
          'EQUIPA Jardín Magnético. DISPARA para preparar una zona. Tras un breve lapso, bloquea las armas principales de los enemigos dentro del alcance.',
      },
    ],
  },
  {
    name: 'Veto',
    role: 'Centinela',
    origin: 'Senegal',
    signature: 'Anula la utilidad enemiga mientras su ADN muta sin límite.',
    lore: 'Un enforcer senegalés cuya mutación radivora le permite desafiar las reglas del combate: donde otros dependen de habilidades, Veto las apaga y obliga a decidir todo a punta de arma.',
    quote: 'Aquí solo valen las balas.',
    abilities: [
      {
        slot: 'C',
        name: 'Correa',
        description:
          'EQUIPA una Correa destructible. DISPARA para lanzar. La Correa entra en sigilo al aterrizar. Se activa con enemigos visibles cercanos dentro del alcance y los ensordece, les aplica decrecimiento y los inmoviliza. Se puede recuperar durante la FASE DE COMPRA.',
      },
      {
        slot: 'Q',
        name: 'Interceptor',
        description:
          'EQUIPA un Interceptor destructible. DISPARA para colocarlo. REACTIVA para activarlo. Mientras esté activo, destruye cualquier utilidad enemiga a la que se le pueda disparar o que rebote en los jugadores dentro del alcance y la línea de visión. Se puede recuperar.',
      },
      {
        slot: 'E',
        name: 'Atajo',
        description:
          'EQUIPA un Atajo destructible. DISPARA para colocarlo. Mientras estés dentro de su alcance, INTERACTÚA para teleportarte a él. Se puede recuperar durante la FASE DE COMPRA.',
      },
      {
        slot: 'X',
        name: 'Evolución',
        description:
          'Entra en Evolución AL INSTANTE. Evolución otorga un potenciador de combate, curación continua e inmunidad a todas las debilitaciones y al daño, excepto al de las armas.',
      },
    ],
  },
]
