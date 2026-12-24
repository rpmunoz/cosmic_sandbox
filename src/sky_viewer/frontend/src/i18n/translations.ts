export type Language = 'es' | 'en';

export interface TourStopLocalized {
  id: string;
  title: string;
  subtitle: string;
  category: 'overview' | 'stars' | 'gas' | 'dust' | 'cluster';
  scaleLabel: string;
  ra: number;
  dec: number;
  x: number;
  y: number;
  zoomTarget: number;
  whatYouSee: string;
  whyTheseColors: string;
  funFact: string;
}

export interface StarLocalized {
  commonName: string;
  summary: string;
  learnMore: string;
}

export const STAR_TRANSLATIONS: Record<Language, Record<string, StarLocalized>> = {
  es: {
    tet01_ori_c: {
      commonName: 'Motor central del Trapecio',
      summary:
        'La estrella más masiva y brillante del Cúmulo del Trapecio: unas 33 veces la masa del Sol y 200,000 veces más luminosa.',
      learnMore:
        'Su intensa radiación ultravioleta excava la cavidad azul brillante de la Nebulosa de Orión y moldea los discos protoplanetarios vecinos.',
    },
    iot_ori: {
      commonName: 'Hatysa (Punta de la Espada de Orión)',
      summary:
        'La estrella más brillante de todo este mosaico: una gigante azul abrasadora que en realidad es un sistema cuádruple.',
      learnMore:
        'Sus dos estrellas principales orbitan en una elipse muy alargada cada 29 días, generando mareas gravitacionales extremas.',
    },
    '42_ori': {
      commonName: 'Iluminadora del Hombre Corriendo',
      summary:
        'Estrella joven blanco-azulada de tipo B en el corazón de la Nebulosa del Hombre Corriendo (NGC 1977).',
      learnMore:
        'Su luz azul rebota en finos granos de polvo interestelar: el mismo fenómeno físico que hace azul el cielo de la Tierra.',
    },
    '45_ori': {
      commonName: 'Estrella en primer plano de nuestra Galaxia',
      summary:
        'Una estrella gigante blanco-amarillenta de nuestra Vía Láctea ubicada visualmente junto al Hombre Corriendo.',
      learnMore:
        'Aunque parece pegada a la nebulosa, está a solo ~350 años luz (casi 4 veces más cerca que Orión): un clásico efecto de perspectiva cósmica.',
    },
    nu_ori: {
      commonName: 'Motor de la Nebulosa de De Mairan (M43)',
      summary:
        'Sistema triple joven y masivo que ilumina M43, justo al norte del núcleo principal de Orión.',
      learnMore:
        'Al ser algo menos caliente que θ¹ Ori C, esculpe una burbuja de gas de hidrógeno más redonda y tranquila.',
    },
    tet02_ori_a: {
      commonName: 'Vecina de la Barra de Orión',
      summary:
        'Brillante sistema estelar triple ubicado justo al sureste de la Barra de Orión.',
      learnMore:
        'Junto con el Trapecio, su radiación moldea el frente de ionización más nítido de la nebulosa.',
    },
    v372_ori: {
      commonName: 'Estrella variable de Orión',
      summary:
        'Estrella joven cuyo brillo parpadea de forma irregular cuando nubes de polvo cruzan frente a ella.',
      learnMore:
        'Rodeada de filamentos de gas brillante y polvo oscuro en la zona sur de M42.',
    },
    lp_ori: {
      commonName: 'Estrella joven envuelta en polvo',
      summary:
        'Estrella caliente de tipo B rodeada por un halo compacto de reflexión dentro de la nebulosa.',
      learnMore:
        'Ayuda a los astrónomos a estudiar cómo sobrevive el polvo cósmico frente a la radiación estelar intensa.',
    },
  },
  en: {
    tet01_ori_c: {
      commonName: 'Trapezium Core Powerhouse',
      summary:
        'The brightest and most massive star in the Trapezium Cluster — ~33 times the mass of our Sun and 200,000 times more luminous.',
      learnMore:
        'Its fierce ultraviolet radiation carves out the glowing blue cavity of the Orion Nebula and sculpts nearby protoplanetary disks.',
    },
    iot_ori: {
      commonName: "Hatysa (Tip of Orion's Sword)",
      summary:
        'The brightest star in this entire mosaic — a scorching blue giant that is actually a quadruple star system.',
      learnMore:
        'Its two main stars orbit in a dramatically elongated ellipse every 29 days, pulling tidal waves across each other.',
    },
    '42_ori': {
      commonName: 'Running Man Illuminator',
      summary:
        'A hot blue-white B-type star at the heart of the Running Man Nebula (NGC 1977).',
      learnMore:
        "Its blue starlight scatters off fine interstellar dust grains — the same effect that makes Earth's daytime sky blue.",
    },
    '45_ori': {
      commonName: 'Foreground Milky Way Star',
      summary:
        'A foreground yellow-white giant star in our Milky Way aligned next to the Running Man Nebula.',
      learnMore:
        'Although it looks right beside the nebula, it sits only ~350 light-years away — nearly 4× closer than Orion!',
    },
    nu_ori: {
      commonName: "De Mairan's Nebula Engine",
      summary:
        "A young, massive triple-star system illuminating M43 (De Mairan's Nebula), just north of the main Orion core.",
      learnMore:
        'Slightly cooler than θ¹ Ori C, it carves a smaller, rounder, calmer bubble of glowing hydrogen gas.',
    },
    tet02_ori_a: {
      commonName: 'Orion Bar Neighbor',
      summary:
        'A brilliant triple star system sitting just southeast of the bright Orion Bar ionization front.',
      learnMore:
        'Together with the Trapezium, its radiation sculpts the sharp ridge of dense gas and dust known as the Orion Bar.',
    },
    v372_ori: {
      commonName: 'Orion Variable Star',
      summary:
        'A young variable star whose brightness flickers irregularly as dusty material drifts in front of it.',
      learnMore:
        'Surrounded by swirling filaments of glowing gas and dark dust in the southern half of M42.',
    },
    lp_ori: {
      commonName: 'Dust-Embedded Young Star',
      summary:
        'A hot young B-type star surrounded by a compact reflection halo inside the Orion Nebula.',
      learnMore:
        'Helps astronomers study how cosmic dust grains survive intense radiation inside active star-forming regions.',
    },
  },
};

// Big-to-small guided tour progression (coordinates computed from calibrated Roman WCS)
export const GUIDED_TOUR: Record<Language, TourStopLocalized[]> = {
  es: [
    {
      id: 'orion_overview',
      title: '1. La Gran Nebulosa de Orión (M42)',
      subtitle: 'Vista panorámica · 42 años luz de ancho',
      category: 'overview',
      scaleLabel: '42 años luz',
      ra: 83.853,
      dec: -5.417,
      x: 27660,
      y: 28922,
      zoomTarget: 0.025,
      whatYouSee:
        'Estás viendo una inmensa guardería estelar a unos 1,344 años luz de la Tierra, captada por el nuevo Telescopio Espacial Nancy Grace Roman de la NASA. En esta nube gigante de gas y polvo están naciendo miles de estrellas nuevas.',
      whyTheseColors:
        'Roman combina luz visible (azul/cian, que muestra gas brillante y luz reflejada) con luz infrarroja (naranja y rojo, que atraviesa el polvo denso para revelar regiones ocultas).',
      funFact:
        'Aunque abarca 42 años luz, puedes ver el centro de esta nebulosa a simple vista en noches despejadas como la "estrella borrosa" en medio de la Espada de Orión.',
    },
    {
      id: 'milky_way_stars',
      title: '2. Estrellas de nuestra Vía Láctea',
      subtitle: 'Un mar de estrellas en primer plano y fondo',
      category: 'stars',
      scaleLabel: '350 – 5,000 años luz',
      ra: 84.18,
      dec: -5.52,
      x: 14500,
      y: 26500,
      zoomTarget: 0.065,
      whatYouSee:
        'No todo lo que brilla está a la misma distancia. Miles de puntos luminosos en esta imagen son estrellas de nuestra propia galaxia, la Vía Láctea, distribuidas a lo largo de nuestra línea de visión.',
      whyTheseColors:
        'El color de cada estrella delata su temperatura: las azul-blancas son muchísimo más calientes que el Sol, mientras que las amarillas y anaranjadas son más frías o están enrojecidas por el polvo interestelar.',
      funFact:
        'Muchas estrellas brillantes que ves frente a la nebulosa están a apenas unos cientos de años luz de la Tierra — mucho más cerca que la Nebulosa de Orión (~1,344 años luz).',
    },
    {
      id: 'running_man',
      title: '3. Nebulosa del Hombre Corriendo (NGC 1977)',
      subtitle: 'Nebulosa de reflexión · Polvo iluminado',
      category: 'dust',
      scaleLabel: '~10 años luz',
      ra: 83.85,
      dec: -4.855,
      x: 37200,
      y: 11800,
      zoomTarget: 0.072,
      whatYouSee:
        'Una gran nube de polvo cósmico iluminada por un trío de estrellas jóvenes brillantes en el extremo norte de la imagen.',
      whyTheseColors:
        'Brilla en un azul zafiro intenso porque los diminutos granos de polvo dispersan mejor la luz azul de las estrellas — exactamente el mismo efecto que hace azul nuestro cielo de día.',
      funFact:
        'Si observas la silueta oscura en medio del brillo azul, muchos astrónomos distinguen la figura de una persona corriendo entre las estrellas.',
    },
    {
      id: 'ngc1980_hatysa',
      title: '4. Cúmulo NGC 1980 y Hatysa (ι Orionis)',
      subtitle: 'Cúmulo abierto joven · La estrella más brillante',
      category: 'cluster',
      scaleLabel: '~8 años luz',
      ra: 83.85825,
      dec: -5.90989,
      x: 19800,
      y: 42500,
      zoomTarget: 0.09,
      whatYouSee:
        'Un cúmulo de estrellas jóvenes (~4 millones de años) que rodean a Hatysa, la estrella más brillante de toda la imagen, en la punta sur de la Espada de Orión.',
      whyTheseColors:
        'Aquí el gas ya casi se ha dispersado, dejando ver puntos blanco-azulados muy nítidos rodeados por tenues velos rojizos de polvo residual.',
      funFact:
        'Estas estrellas son "hermanas mayores" de las del núcleo de Orión: nos muestran cómo lucirá el corazón de M42 dentro de unos pocos millones de años.',
    },
    {
      id: 'omc2_ridge',
      title: '5. Cresta de Polvo OMC-2 y Protoestrellas',
      subtitle: 'Estrellas bebés ocultas en infrarrojo',
      category: 'dust',
      scaleLabel: '~6 años luz',
      ra: 83.865,
      dec: -5.1,
      x: 32550,
      y: 19480,
      zoomTarget: 0.105,
      whatYouSee:
        'Un puente turbulento de nubes moleculares densas que conecta el centro de Orión con el Hombre Corriendo, repleto de estrellas recién formándose.',
      whyTheseColors:
        'El resplandor naranja intenso proviene del filtro infrarrojo de 2.1 µm de Roman, capaz de atravesar capas de polvo opaco que bloquean por completo a los telescopios ópticos.',
      funFact:
        'Varios nudos anaranjados diminutos aquí son objetos Herbig-Haro: chorros supersónicos de gas lanzados por estrellas bebés al chocar con la nube circundante.',
    },
    {
      id: 'm43_demairan',
      title: '6. Nebulosa de De Mairan (M43)',
      subtitle: 'Burbuja de gas ionizado por una sola estrella',
      category: 'gas',
      scaleLabel: '~3.5 años luz',
      ra: 83.88071,
      dec: -5.26739,
      x: 29296,
      y: 24216,
      zoomTarget: 0.14,
      whatYouSee:
        'Una burbuja redondeada de gas hidrógeno que forma parte del mismo complejo que M42, separada visualmente por una franja oscura de polvo.',
      whyTheseColors:
        'Los tonos rosados, durazno y blancos muestran gas caliente y polvo iluminados desde el centro por una única estrella joven masiva: NU Orionis.',
      funFact:
        'Fue dibujada por primera vez en 1731 y funciona como un laboratorio natural para ver cómo una sola estrella esculpe su nube natal.',
    },
    {
      id: 'dark_bay',
      title: '7. La Bahía Oscura ("Boca del Pez")',
      subtitle: 'Muro de polvo cósmico · Materia prima de planetas',
      category: 'dust',
      scaleLabel: '~3 años luz',
      ra: 83.855,
      dec: -5.345,
      x: 28750,
      y: 26850,
      zoomTarget: 0.16,
      whatYouSee:
        'Una dramática cuña de polvo interestelar frío que se cruza por delante del brillante corazón de la nebulosa.',
      whyTheseColors:
        'En luz visible se vería completamente negra, pero la visión infrarroja de Roman revela filamentos tibios de color óxido y estrellas escondidas detrás.',
      funFact:
        'El polvo cósmico no es como el de casa: son granos microscópicos de carbono, silicatos y hielo que con el tiempo se agrupan para formar planetas rocosos como la Tierra.',
    },
    {
      id: 'trapezium_core',
      title: '8. El Trapecio — Corazón de Orión',
      subtitle: 'Detalle máximo · Cuna de estrellas y planetas',
      category: 'stars',
      scaleLabel: '~1.5 años luz',
      ra: 83.81858,
      dec: -5.38967,
      x: 29164,
      y: 28682,
      zoomTarget: 0.28,
      whatYouSee:
        'Cuatro estrellas jóvenes ultramasivas apiñadas en apenas 1.5 años luz. Son el motor energético que enciende toda la Nebulosa de Orión.',
      whyTheseColors:
        'El resplandor blanco-azulado intenso viene de estrellas a casi 40,000 °C que calientan el gas de hidrógeno y oxígeno a 10,000 °C.',
      funFact:
        'Haz aún más zoom aquí: alrededor de estas estrellas los telescopios espaciales han descubierto "proplyds", pequeños capullos de gas y polvo donde están naciendo nuevos sistemas solares.',
    },
  ],
  en: [
    {
      id: 'orion_overview',
      title: '1. The Great Orion Nebula (M42)',
      subtitle: 'Full panorama · 42 light-years across',
      category: 'overview',
      scaleLabel: '42 light-years',
      ra: 83.853,
      dec: -5.417,
      x: 27660,
      y: 28922,
      zoomTarget: 0.025,
      whatYouSee:
        "You're looking at a colossal stellar nursery ~1,344 light-years from Earth, captured by NASA's new Nancy Grace Roman Space Telescope. Thousands of new stars are being born inside this giant cloud of gas and dust.",
      whyTheseColors:
        'Roman combines visible light (blue/cyan, tracing glowing gas and reflected starlight) with infrared light (orange/red, peering through thick dust to reveal hidden structures).',
      funFact:
        "Even though it spans 42 light-years, you can spot the nebula's core with the naked eye on a clear night as the fuzzy 'middle star' in Orion's Sword.",
    },
    {
      id: 'milky_way_stars',
      title: '2. Stars of Our Milky Way',
      subtitle: 'A sea of foreground & background stars',
      category: 'stars',
      scaleLabel: '350 – 5,000 light-years',
      ra: 84.18,
      dec: -5.52,
      x: 14500,
      y: 26500,
      zoomTarget: 0.065,
      whatYouSee:
        'Not everything shining here sits at the same distance. Thousands of pinpoint lights across this frame are stars belonging to our own Milky Way galaxy, scattered along our line of sight.',
      whyTheseColors:
        'A star’s color reveals its surface temperature: blue-white stars are far hotter than the Sun, while yellow and orange stars are cooler or reddened by interstellar dust.',
      funFact:
        'Many bright stars you see in front of the nebula sit just a few hundred light-years from Earth — much closer than the Orion Nebula (~1,344 light-years).',
    },
    {
      id: 'running_man',
      title: '3. Running Man Nebula (NGC 1977)',
      subtitle: 'Reflection nebula · Starlit dust cloud',
      category: 'dust',
      scaleLabel: '~10 light-years',
      ra: 83.85,
      dec: -4.855,
      x: 37200,
      y: 11800,
      zoomTarget: 0.072,
      whatYouSee:
        'A sweeping cloud of interstellar dust illuminated by a trio of bright young stars at the northern edge of the mosaic.',
      whyTheseColors:
        "Its vivid sapphire-blue glow comes from fine dust grains scattering blue starlight — the exact same physics that makes Earth's daytime sky blue.",
      funFact:
        'Look at the dark silhouette inside the blue glow: many observers see the shape of a runner striding through the stars!',
    },
    {
      id: 'ngc1980_hatysa',
      title: '4. NGC 1980 Cluster & Hatysa (ι Ori)',
      subtitle: 'Young open cluster · Brightest star in view',
      category: 'cluster',
      scaleLabel: '~8 light-years',
      ra: 83.85825,
      dec: -5.90989,
      x: 19800,
      y: 42500,
      zoomTarget: 0.09,
      whatYouSee:
        "A sparkling cluster of ~4-million-year-old stars surrounding Hatysa, the brightest star in the entire mosaic, at the southern tip of Orion's Sword.",
      whyTheseColors:
        'Most of the natal gas has already cleared here, leaving crisp blue-white starlight against delicate reddish wisps of leftover dust.',
      funFact:
        "These stars are slightly older 'siblings' of the Trapezium — showing what Orion's core will look like a few million years from now.",
    },
    {
      id: 'omc2_ridge',
      title: '5. OMC-2 Dust & Protostar Ridge',
      subtitle: 'Hidden baby stars in infrared',
      category: 'dust',
      scaleLabel: '~6 light-years',
      ra: 83.865,
      dec: -5.1,
      x: 32550,
      y: 19480,
      zoomTarget: 0.105,
      whatYouSee:
        'A turbulent bridge of dense molecular clouds linking Orion’s core to the Running Man Nebula, packed with newborn protostars.',
      whyTheseColors:
        'The fiery orange glow comes from Roman’s 2.1 µm infrared filter, which slices straight through opaque dust that blocks optical telescopes.',
      funFact:
        'Many tiny orange knots here are Herbig-Haro objects — supersonic jets of gas launched by newborn stars slamming into surrounding clouds.',
    },
    {
      id: 'm43_demairan',
      title: "6. De Mairan's Nebula (M43)",
      subtitle: 'Gas bubble sculpted by a single star',
      category: 'gas',
      scaleLabel: '~3.5 light-years',
      ra: 83.88071,
      dec: -5.26739,
      x: 29296,
      y: 24216,
      zoomTarget: 0.14,
      whatYouSee:
        'A rounded pocket of glowing hydrogen gas physically connected to M42, separated from our view by a foreground lane of dark dust.',
      whyTheseColors:
        'Warm peach, pink, and white hues trace gas and dust illuminated from within by a single massive young star: NU Orionis.',
      funFact:
        'First sketched in 1731, M43 is a natural laboratory showing how a single hot star carves a bubble inside its birth cloud.',
    },
    {
      id: 'dark_bay',
      title: "7. The Dark Bay (Fish's Mouth)",
      subtitle: 'Cosmic dust wall · Raw material for planets',
      category: 'dust',
      scaleLabel: '~3 light-years',
      ra: 83.855,
      dec: -5.345,
      x: 28750,
      y: 26850,
      zoomTarget: 0.16,
      whatYouSee:
        'A dramatic dark wedge of cold interstellar dust jutting right across the bright heart of the nebula.',
      whyTheseColors:
        'In visible light this wedge looks pitch black, but Roman’s infrared vision uncovers warm rusty-orange dust filaments and hidden stars behind it.',
      funFact:
        'Cosmic dust is made of microscopic grains of carbon, silicates, and ice — the exact building blocks that clump together to form rocky planets like Earth.',
    },
    {
      id: 'trapezium_core',
      title: '8. The Trapezium — Heart of Orion',
      subtitle: 'Deep zoom · Nursery of stars & planets',
      category: 'stars',
      scaleLabel: '~1.5 light-years',
      ra: 83.81858,
      dec: -5.38967,
      x: 29164,
      y: 28682,
      zoomTarget: 0.28,
      whatYouSee:
        'Four ultra-massive newborn stars packed into just 1.5 light-years. They are the powerhouse illuminating the entire Orion Nebula.',
      whyTheseColors:
        'The blinding blue-white glow comes from stars blazing at nearly 40,000 °C, heating surrounding hydrogen and oxygen gas to 10,000 °C.',
      funFact:
        "Zoom even closer here! Space telescopes have spotted 'proplyds' around these stars — tiny cocoons of gas and dust forming new solar systems.",
    },
  ],
};

export const UI_TEXT = {
  es: {
    appSubtitle: 'Cosmic Sandbox',
    selectImage: 'Seleccionar imagen',
    exploreLearn: 'Aprender',
    milkyWay: 'Vía Láctea 3D',
    identify: 'Identificar',
    stretch: 'Ajustes',
    pins: 'Marcadores',
    panTitle: 'Mover y hacer zoom (Esc)',
    identifyTitle: 'Haz clic en cualquier objeto para consultar SIMBAD / VizieR / Aladin',
    measureTitle: 'Medir distancia (clic en dos puntos)',
    pinTitle: 'Colocar marcador de coordenadas',
    reticleTitle: 'Mostrar/ocultar retícula central',
    zoomIn: 'Acercar (+)',
    zoomOut: 'Alejar (-)',
    rotate90: 'Rotar 90°',
    resetView: 'Restablecer vista',
    fullscreen: 'Pantalla completa',
    welcomeBadge: 'NASA · Telescopio Espacial Roman',
    welcomeTitle: 'Nebulosa de Orión (M42)',
    welcomeBody:
      'Explora este mosaico de 3.2 gigapíxeles captado por el nuevo Telescopio Espacial Nancy Grace Roman de la NASA. Estás mirando una guardería de estrellas a 1,344 años luz de la Tierra, donde nacen nuevos soles y planetas entre nubes de gas y polvo cósmico.',
    welcomeExploreBtn: 'Explorar libremente',
    welcomeTourBtn: 'Iniciar Tour Guiado',
    welcomeMilkyWayBtn: '¿Dónde está en la Vía Láctea?',
    nudgeText: '¿Quieres descubrir qué estrellas, gas y polvo estás viendo?',
    nudgeBtn: 'Abrir guía',
    exploreTitle: 'Explorar y Aprender',
    distanceLabel: 'Distancia',
    spanLabel: 'Extensión',
    overlaysTitle: 'Capas sutiles sobre la imagen',
    brightStarsToggle: 'Resaltar estrellas más brillantes',
    brightStarsSub: 'Marcas sutiles en las estrellas que iluminan Orión',
    nebulaZonesToggle: 'Etiquetas de zonas de Orión',
    nebulaZonesSub: 'Puntos discretos para gas, polvo, cúmulos y el Trapecio',
    identifyBtn: 'Identificar cualquier objeto (SIMBAD / VizieR / Aladin)',
    guidedTourTitle: 'Tour Guiado (de mayor a menor escala)',
    startTour: 'Iniciar Tour',
    exitTour: 'Ver lista',
    whatYouSee: 'Qué estás viendo',
    whyColors: 'Por qué tiene estos colores',
    funFact: '¿Sabías que...?',
    brightStarsList: 'Estrellas más brillantes',
    wavelengthTitle: 'Cómo leer los colores (Gas, Polvo y Estrellas)',
    wavelengthBands: [
      {
        color: 'Azul / Cian',
        swatch: '#38bdf8',
        wavelength: '0.63 µm (Óptico) y 1.1 µm',
        meaning: 'Gas caliente ionizado y luz de estrellas jóvenes dispersada por polvo fino (como en el Hombre Corriendo).',
      },
      {
        color: 'Blanco / Dorado suave',
        swatch: '#f8fafc',
        wavelength: '1.1 – 1.4 µm (Infrarrojo cercano)',
        meaning: 'Estrellas de nuestra Vía Láctea, el cúmulo del Trapecio y frentes de choque brillantes.',
      },
      {
        color: 'Naranja / Rojo intenso',
        swatch: '#f97316',
        wavelength: '2.1 µm (Infrarrojo)',
        meaning: 'Filamentos de polvo cósmico tibio, estrellas bebés ocultas en capullos y chorros Herbig-Haro.',
      },
    ],
    starProfile: 'Ficha de Estrella',
    nebulaRegion: 'Región de la Nebulosa',
    objectInspector: 'Inspector (SIMBAD / VizieR / Aladin)',
    spectralType: 'Tipo espectral',
    magnitude: 'Brillo (Mag)',
    coordsJ2000: 'Coordenadas J2000',
    whyItMatters: 'Por qué es especial',
    clickedCoord: 'Coordenada consultada (J2000)',
    queryingCatalogs: 'Consultando catálogos astronómicos SIMBAD y VizieR...',
    noCatalogMatch:
      'No hay una estrella brillante catalogada en este punto exacto: ¡probablemente estás viendo gas interestelar o polvo cósmico! Puedes abrir esta coordenada en Aladin Lite o VizieR para ver sondeos profundos.',
    viewCatalogEntry: 'Ver ficha en catálogo',
    adjustmentsTitle: 'Ajustes de Imagen y Filtros',
    brightness: 'Brillo',
    contrast: 'Contraste',
    saturation: 'Saturación',
    invertLabel: 'Invertir colores (ver estructuras débiles)',
    presetsLabel: 'Filtros astronómicos',
    presets: {
      original: 'RGB Original',
      negative: 'Cielo Negativo',
      halpha: 'Cálido / H-α',
      oiii: 'Frío / O-III',
      grayscale: 'Luminancia',
    },
    pinsTitle: 'Marcadores de Coordenadas',
    pinsEmpty:
      'Selecciona la herramienta Marcador en la barra superior y haz clic sobre la imagen para guardar estrellas o regiones de interés. Puedes exportarlos en JSON.',
    catalogTitle: 'Catálogo de Imágenes',
    milkyWayTitle: 'Nuestra Vía Láctea (3D interactivo)',
    milkyWayHint: 'Arrastra para rotar la galaxia · Rueda para acercar',
    milkyWayFullBtn: 'Toda la Galaxia',
    milkyWayLocalBtn: 'Vecindario Solar',
    milkyWayGalacticCenter: 'Centro Galáctico (Sgr A*)',
    milkyWaySun: 'Sol / Tierra',
    milkyWayOrion: 'Nebulosa de Orión (M42)',
    milkyWayScale1: 'Tierra → Orión: ~1,344 años luz (nuestro vecindario cósmico)',
    milkyWayScale2: 'Tierra → Centro Galáctico: ~26,000 años luz (19× más lejos)',
    milkyWayScale3: 'Diámetro de la Vía Láctea: ~100,000 años luz',
    milkyWayLookNote:
      'Desde la Tierra miramos hacia afuera del disco galáctico (hacia el brazo de Perseo, en dirección opuesta al centro de la Vía Láctea).',
    cursorPixel: 'Píxel',
    scale: 'Escala',
    fov: 'Campo',
    mosaic: 'Mosaico',
    missionSummary:
      'Mosaico de 3.2 gigapíxeles formado por 8 tomas del instrumento de campo amplio (WFI) en solo 10 horas durante la puesta en marcha del telescopio Roman.',
    missionDistance: '~1,344 – 1,500 años luz',
    missionSpan: '~42 años luz de ancho',
    categoryLabels: {
      overview: 'PANORAMA',
      gas: 'GAS',
      dust: 'POLVO',
      stars: 'ESTRELLAS',
      cluster: 'CÚMULO',
    },
  },
  en: {
    appSubtitle: 'Cosmic Sandbox',
    selectImage: 'Select Image',
    exploreLearn: 'Learn',
    milkyWay: 'Milky Way 3D',
    identify: 'Identify',
    stretch: 'Stretch',
    pins: 'Pins',
    panTitle: 'Pan & Zoom (Esc)',
    identifyTitle: 'Click any object to inspect via SIMBAD / VizieR / Aladin',
    measureTitle: 'Measure Distance (Click two points)',
    pinTitle: 'Drop Coordinate Pin',
    reticleTitle: 'Toggle Center Reticle',
    zoomIn: 'Zoom In (+)',
    zoomOut: 'Zoom Out (-)',
    rotate90: 'Rotate 90°',
    resetView: 'Reset View',
    fullscreen: 'Fullscreen',
    welcomeBadge: 'NASA · Roman Space Telescope',
    welcomeTitle: 'Orion Nebula (M42)',
    welcomeBody:
      "Explore this 3.2-gigapixel mosaic captured by NASA's new Nancy Grace Roman Space Telescope. You're looking into a stellar nursery 1,344 light-years from Earth, where new suns and planets are forming inside clouds of gas and cosmic dust.",
    welcomeExploreBtn: 'Explore Freely',
    welcomeTourBtn: 'Start Guided Tour',
    welcomeMilkyWayBtn: 'Where is it in the Milky Way?',
    nudgeText: "Want to discover the stars, gas, and dust you're looking at?",
    nudgeBtn: 'Open Guide',
    exploreTitle: 'Explore & Learn',
    distanceLabel: 'Distance',
    spanLabel: 'Span',
    overlaysTitle: 'Subtle Sky Overlays',
    brightStarsToggle: 'Highlight Brightest Stars',
    brightStarsSub: 'Delicate markers on the powerhouse stars lighting up Orion',
    nebulaZonesToggle: 'Orion Nebula Zone Labels',
    nebulaZonesSub: 'Minimal beacons for gas, dust, clusters, and the Trapezium',
    identifyBtn: 'Identify Any Object (SIMBAD / VizieR / Aladin)',
    guidedTourTitle: 'Guided Tour (Large Scale → Deep Core)',
    startTour: 'Start Tour',
    exitTour: 'Show List',
    whatYouSee: 'What you are seeing',
    whyColors: 'Why these colors?',
    funFact: 'Did you know?',
    brightStarsList: 'Brightest Stars',
    wavelengthTitle: 'Reading the Colors (Gas, Dust & Stars)',
    wavelengthBands: [
      {
        color: 'Blue / Cyan',
        swatch: '#38bdf8',
        wavelength: '0.63 µm (Optical) & 1.1 µm',
        meaning: 'Hot ionized gas cavities and starlight scattered by fine dust (like the blue Running Man Nebula).',
      },
      {
        color: 'White / Pale Gold',
        swatch: '#f8fafc',
        wavelength: '1.1 – 1.4 µm (Near-IR)',
        meaning: 'Milky Way stars, the Trapezium cluster, and bright shock fronts sculpted by stellar winds.',
      },
      {
        color: 'Orange / Deep Red',
        swatch: '#f97316',
        wavelength: '2.1 µm (Infrared)',
        meaning: 'Warm cosmic dust filaments, hidden newborn stars inside cocoons, and supersonic Herbig-Haro jets.',
      },
    ],
    starProfile: 'Star Profile',
    nebulaRegion: 'Nebula Region',
    objectInspector: 'Inspector (SIMBAD / VizieR / Aladin)',
    spectralType: 'Spectral Type',
    magnitude: 'Magnitude',
    coordsJ2000: 'J2000 Coords',
    whyItMatters: 'Why it matters',
    clickedCoord: 'Clicked Sky Coordinate (J2000)',
    queryingCatalogs: 'Querying SIMBAD & VizieR astronomical catalogs...',
    noCatalogMatch:
      'No bright cataloged source found at this exact spot — you may be looking at interstellar gas or cosmic dust! Open this coordinate in Aladin Lite or VizieR above to inspect deeper surveys.',
    viewCatalogEntry: 'View catalog entry',
    adjustmentsTitle: 'Image Stretch & Filters',
    brightness: 'Brightness',
    contrast: 'Contrast',
    saturation: 'Saturation',
    invertLabel: 'Invert Colors (Faint Structure View)',
    presetsLabel: 'Astronomical Presets',
    presets: {
      original: 'Original RGB',
      negative: 'Negative Sky',
      halpha: 'Warm / H-α',
      oiii: 'Cool / O-III',
      grayscale: 'Luminance',
    },
    pinsTitle: 'Coordinate Pins',
    pinsEmpty:
      'Select the Pin tool in the top bar and click anywhere on the sky mosaic to bookmark stars or regions of interest. Exported JSON pins can feed future detection apps.',
    catalogTitle: 'Image Catalog',
    milkyWayTitle: 'Our Milky Way (Interactive 3D)',
    milkyWayHint: 'Drag to rotate the galaxy · Scroll to zoom',
    milkyWayFullBtn: 'Full Galaxy',
    milkyWayLocalBtn: 'Solar Neighborhood',
    milkyWayGalacticCenter: 'Galactic Center (Sgr A*)',
    milkyWaySun: 'Sun / Earth',
    milkyWayOrion: 'Orion Nebula (M42)',
    milkyWayScale1: 'Earth → Orion: ~1,344 light-years (our cosmic backyard)',
    milkyWayScale2: 'Earth → Galactic Center: ~26,000 light-years (19× farther)',
    milkyWayScale3: 'Milky Way diameter: ~100,000 light-years',
    milkyWayLookNote:
      'From Earth we are looking outward toward the outer disk (away from the Galactic Center, toward the Perseus Arm).',
    cursorPixel: 'Pixel',
    scale: 'Scale',
    fov: 'FOV',
    mosaic: 'Mosaic',
    missionSummary:
      'A 3.2-gigapixel mosaic stitched from 8 Wide Field Instrument pointings captured in just 10 hours during Roman commissioning.',
    missionDistance: '~1,344 – 1,500 light-years',
    missionSpan: '~42 light-years across',
    categoryLabels: {
      overview: 'OVERVIEW',
      gas: 'GAS',
      dust: 'DUST',
      stars: 'STARS',
      cluster: 'CLUSTER',
    },
  },
} as const;
