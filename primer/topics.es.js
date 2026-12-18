// Primer en español: the same pages as topics.js, in Spanish for Mexican and US Spanish speakers (tú form).
// Same facts and sources (SOURCES.md); lengths in meters. Pictures, ids and answers must match topics.js page for page:
// tools/check_primer_lang.js es checks that. Extra fields: "done" (the topic's last page title) and, for order pages,
// "notyet" (said after a tap out of order). Games that are only in English say so in their link.
window.PRIMER_I18N = window.PRIMER_I18N || {};
window.PRIMER_I18N.es = [
  {
    id: "space", name: "El espacio", color: "#2f3f8f", cover: "coverSpace", done: "¡Leíste todo sobre el espacio!",
    pages: [
      { title: "El Sol", art: "sun",
        facts: ["El Sol es una estrella.", "Es la estrella más cercana a la Tierra.", "Nos da luz y nos mantiene calientitos."],
        do: { type: "tap", prompt: "Toca el Sol.", steps: [
          "¡El Sol brilla! Nunca lo mires directamente. Te puede lastimar los ojos.",
          "La luz del Sol tarda unos 8 minutos en llegar a la Tierra."] } },
      { title: "El día y la noche", art: "earthSpin",
        facts: ["La Tierra gira y gira.", "Da una vuelta completa cada día.", "Cuando tu lado de la Tierra mira hacia el Sol, es de día. Cuando le da la espalda al Sol, es de noche."],
        do: { type: "slider", prompt: "Desliza para girar la Tierra.", label: "Gira la Tierra", min: 0, max: 360, value: 0, hook: "spin" } },
      { title: "La Luna", art: "moon",
        facts: ["La Luna da vueltas alrededor de la Tierra.", "La Luna no tiene luz propia. La luz del Sol rebota en ella.", "Por eso parece que cambia de forma de una noche a otra."],
        do: { type: "tap", prompt: "Toca la Luna para ver sus formas.", steps: [
          "Luna nueva. Casi no la vemos.", "Luna creciente. Una rebanada delgadita.", "Media luna.",
          "Luna gibosa. Está casi llena.", "Luna llena. ¡Un círculo grande y redondo!"] } },
      { title: "Los planetas", art: "planets",
        facts: ["Ocho planetas giran alrededor del Sol.", "La Tierra es nuestro planeta, nuestro hogar.", "Júpiter es el planeta más grande."],
        do: { type: "choose", prompt: "¿Cuál planeta es el más grande?", options: [
          { art: "iMars", label: "Marte", say: "Ese es Marte. Es pequeño y rojo." },
          { art: "iJupiter", label: "Júpiter", right: true, say: "¡Sí! Júpiter es el más grande. Más de 1,000 Tierras cabrían dentro de él." },
          { art: "iEarth", label: "La Tierra", say: "Esa es la Tierra, nuestro hogar." }] },
        link: { href: "../planet-line-up/", label: "Jugar Planet line-up (en inglés)" } },
      { title: "Los astronautas", art: "rocket",
        facts: ["Los astronautas son personas que viajan al espacio.", "Viajan en un cohete.", "¡En el espacio, flotan!"],
        do: { type: "tap", prompt: "Toca para la cuenta regresiva.", steps: ["3", "2", "1", "¡Despegue!", "El astronauta flota en el espacio."] } }
    ],
    more: [{ href: "../planet-line-up/", label: "Planet line-up (en inglés)" }, { href: "../timeline-line-up/", label: "Timeline line-up: la exploración del espacio (en inglés)" }]
  },
  {
    id: "animals", name: "Los animales", color: "#3d8a4c", cover: "coverAnimals", done: "¡Leíste todo sobre los animales!",
    pages: [
      { title: "Los sonidos de los animales", art: null,
        facts: ["Los animales hacen sonidos para hablar entre ellos.", "¿Qué sonido hace cada uno?"],
        do: { type: "sound", prompt: "Toca un animal.", animals: [
          { art: "iCow", label: "Vaca", sound: "¡Muu!", say: "La vaca dice muu." },
          { art: "iDuck", label: "Pato", sound: "¡Cuac!", say: "El pato dice cuac." },
          { art: "iSheep", label: "Oveja", sound: "¡Bee!", say: "La oveja dice bee." },
          { art: "iDog", label: "Perro", sound: "¡Guau!", say: "El perro dice guau." },
          { art: "iCat", label: "Gato", sound: "¡Miau!", say: "El gato dice miau." },
          { art: "iOwl", label: "Búho", sound: "¡Hu, hu!", say: "El búho dice hu, hu." }] } },
      { title: "Las arañas", art: "spider",
        facts: ["Una araña tiene ocho patas.", "Un insecto, como la hormiga, tiene seis patas.", "¡Así que la araña no es un insecto!"],
        do: { type: "count", prompt: "Toca cada pata para contar.", noun: "patas", done: "¡8 patas! Una araña tiene ocho patas." } },
      { title: "Los animales bebés", art: null,
        facts: ["Los animales bebés tienen sus propios nombres.", "Un perro bebé es un cachorro. Un gato bebé es un gatito.", "Una vaca bebé es un becerro. Una gallina bebé es un pollito."],
        do: { type: "sort", prompt: "Ayuda a cada bebé a encontrar a su mamá. Toca un bebé y luego toca a su mamá.",
          bins: [{ id: "dog", art: "iDog", label: "Perra" }, { id: "cat", art: "iCat", label: "Gata" }, { id: "cow", art: "iCow", label: "Vaca" }, { id: "hen", art: "iHen", label: "Gallina" }],
          items: [
            { art: "iPuppy", label: "Cachorro", bin: "dog", say: "Un cachorro crece y se hace perro." },
            { art: "iKitten", label: "Gatito", bin: "cat", say: "Un gatito crece y se hace gato." },
            { art: "iCalf", label: "Becerro", bin: "cow", say: "Un becerro crece y se hace grande, como la vaca." },
            { art: "iChick", label: "Pollito", bin: "hen", say: "Un pollito crece y se hace gallina o gallo." }] } },
      { title: "Alto y bajito", art: null,
        facts: ["De todos los animales que viven en la tierra, la jirafa es el más alto.", "Usa su cuello largo para comer hojas de lo alto de los árboles."],
        do: { type: "order", prompt: "Toca los animales del más bajito al más alto.", first: "más bajito", last: "más alto",
          notyet: "Todavía no. Busca el más bajito de los que quedan.", items: [
          { art: "iMouse", label: "Ratón" }, { art: "iCat", label: "Gato" }, { art: "iHorse", label: "Caballo" }, { art: "iGiraffe", label: "Jirafa" }],
          done: "Ratón, gato, caballo, jirafa. ¡La jirafa es la más alta!" } },
      { title: "A esconderse", art: "hide",
        facts: ["Algunos animales tienen colores que se parecen a su hogar.", "Eso les ayuda a esconderse.", "Se llama camuflaje."],
        do: { type: "find", prompt: "Encuentra 3 animales escondidos.", button: "Muéstrame uno", done: "¡Los encontraste a todos! Sus colores les ayudan a esconderse.",
          found: ["¡Encontraste la rana!", "¡Encontraste la polilla!", "¡Encontraste el búho!"] } }
    ],
    more: [{ href: "../concept-pairs/", label: "Concept pairs: grande y pequeño, más y menos (en inglés)" }, { href: "../trace-letters/", label: "Trace a letter (en inglés)" }]
  },
  {
    id: "dinosaurs", name: "Los dinosaurios", color: "#b8661f", cover: "coverDinos", done: "¡Leíste todo sobre los dinosaurios!",
    pages: [
      { title: "Huevos de dinosaurio", art: "egg",
        facts: ["Los dinosaurios vivieron hace muchísimo tiempo.", "Los dinosaurios bebés salían de huevos.", "¡Las aves vienen de los dinosaurios!"],
        do: { type: "tap", prompt: "Toca el huevo.", steps: ["¡Crac!", "¡Crac, crac!", "¡Hola, dinosaurio bebé!"] } },
      { title: "El T. rex", art: "trex",
        facts: ["El tiranosaurio rex comía carne.", "Tenía dientes grandes y filosos, tan largos como plátanos.", "Era casi tan largo como un autobús escolar."],
        do: { type: "tap", prompt: "Toca para pararte junto al T. rex.", steps: [
          "¡Ese pequeño eres tú, junto al T. rex!",
          "El T. rex medía unos 12 metros de largo. Es como 10 niños acostados en fila."] } },
      { title: "¿Plantas o carne?", art: null,
        facts: ["Muchos dinosaurios comían solo plantas.", "Algunos dinosaurios comían carne.", "El tricerátops comía plantas. El T. rex comía carne."],
        do: { type: "sort", prompt: "¿Qué comía cada dinosaurio? Toca un dinosaurio y luego toca su comida.",
          bins: [{ id: "plants", art: "iLeaf", label: "Comía plantas" }, { id: "meat", art: "iMeat", label: "Comía carne" }],
          items: [
            { art: "iTrex", label: "T. rex", bin: "meat", say: "El T. rex comía carne." },
            { art: "iTrike", label: "Tricerátops", bin: "plants", say: "El tricerátops comía plantas." },
            { art: "iStego", label: "Estegosaurio", bin: "plants", say: "El estegosaurio comía plantas." },
            { art: "iRaptor", label: "Velocirraptor", bin: "meat", say: "El velocirraptor comía carne. Era más o menos del tamaño de un pavo." },
            { art: "iBrachio", label: "Braquiosaurio", bin: "plants", say: "El braquiosaurio comía plantas de las copas de los árboles." }] } },
      { title: "Cuellos largos", art: "brachio",
        facts: ["El braquiosaurio tenía un cuello muy largo.", "Alcanzaba las hojas de las copas de los árboles altos.", "¡Era más alto que una casa!"],
        do: { type: "tap", prompt: "Toca para ayudarlo a comer.", steps: ["Se estira muy alto. ¡Ñam, ñam!", "Y baja otra vez."], loop: 1 } },
      { title: "Los fósiles", art: "dig",
        facts: ["Sabemos de los dinosaurios gracias a los fósiles.", "Los fósiles son huesos y huellas muy viejos, convertidos en piedra.", "Los científicos los desentierran con mucho cuidado."],
        do: { type: "find", prompt: "Toca la arena para excavar.", button: "Excava un poco", done: "¡Desenterraste el esqueleto de un dinosaurio!", found: [] } }
    ],
    more: [{ href: "../trace-letters/", label: "Trace a letter (en inglés)" }, { href: "../timeline-line-up/", label: "Timeline line-up (en inglés)" }]
  },
  {
    id: "ocean", name: "El océano", color: "#1d6f99", cover: "coverOcean", done: "¡Leíste todo sobre el océano!",
    pages: [
      { title: "Nuestro planeta de agua", art: "ocean10",
        facts: ["La mayor parte de la Tierra está cubierta por el océano.", "Si la Tierra fuera 10 cuadros, unos 7 serían océano."],
        do: { type: "count", prompt: "Toca cada cuadro.", noun: "cuadros", plain: true, done: "7 cuadros azules de océano y 3 cuadros verdes de tierra." } },
      { title: "La ballena azul", art: null,
        facts: ["La ballena azul es el animal más grande que ha existido.", "Es aún más grande que los dinosaurios más grandes.", "Puede ser tan larga como dos autobuses escolares."],
        do: { type: "order", prompt: "Toca del más pequeño al más grande.", first: "más pequeño", last: "más grande",
          notyet: "Todavía no. Busca el más pequeño de los que quedan.", items: [
          { art: "iClownfish", label: "Pez payaso" }, { art: "iTurtle", label: "Tortuga marina" }, { art: "iDolphin", label: "Delfín" }, { art: "iWhale", label: "Ballena azul" }],
          done: "Pez payaso, tortuga marina, delfín, ballena azul. ¡La ballena azul es la más grande!" } },
      { title: "Las ballenas respiran aire", art: "whale",
        facts: ["La ballena no es un pez.", "Respira aire, como tú.", "Respira por un agujero que tiene arriba de la cabeza."],
        do: { type: "tap", prompt: "Toca la ballena.", steps: ["¡Fuuu! La ballena sube y saca el aire.", "Ahora se sumerge otra vez."], loop: 1 } },
      { title: "El pulpo", art: "octopus",
        facts: ["El pulpo tiene ocho brazos.", "Puede cambiar de color para esconderse.", "¡Tiene tres corazones!"],
        do: { type: "tap", prompt: "Toca el pulpo.", steps: ["Ahora es rojo.", "Ahora es color arena, como el fondo del mar. ¿Todavía lo ves?", "Ahora es anaranjado otra vez."], loop: 1 } },
      { title: "¿Pez o no?", art: null,
        facts: ["Los peces respiran bajo el agua con branquias.", "El tiburón es un pez. ¡El caballito de mar también es un pez!", "Los delfines y las ballenas no son peces. Respiran aire."],
        do: { type: "sort", prompt: "¿Es un pez? Toca un animal y luego toca Pez o No es pez.",
          bins: [{ id: "fish", art: "iClownfish", label: "Pez" }, { id: "not", art: "iNot", label: "No es pez" }],
          items: [
            { art: "iShark", label: "Tiburón", bin: "fish", say: "El tiburón es un pez. Respira con branquias." },
            { art: "iSeahorse", label: "Caballito de mar", bin: "fish", say: "¡El caballito de mar es un pez!" },
            { art: "iDolphin", label: "Delfín", bin: "not", say: "El delfín no es un pez. Respira aire." },
            { art: "iOctopus", label: "Pulpo", bin: "not", say: "El pulpo no es un pez. No tiene ni un solo hueso." },
            { art: "iWhale", label: "Ballena", bin: "not", say: "La ballena no es un pez. Respira aire." }] } }
    ],
    more: [{ href: "../concept-pairs/", label: "Concept pairs (en inglés)" }, { href: "../trace-letters/", label: "Trace a letter (en inglés)" }]
  },
  {
    id: "weather", name: "El clima", color: "#2f86c4", cover: "coverWeather", done: "¡Leíste todo sobre el clima!",
    pages: [
      { title: "¿De dónde viene la lluvia?", art: "rain",
        facts: ["El Sol calienta el agua de los lagos y del mar.", "El agua sube al aire y forma nubes.", "Cuando las gotas de una nube se hacen grandes y pesadas, caen como lluvia."],
        do: { type: "tap", prompt: "Toca para ver cómo se hace la lluvia.", steps: ["El Sol calienta el agua.", "El agua sube al aire.", "Forma una nube.", "¡Plic, ploc! Cae la lluvia."] } },
      { title: "El arcoíris", art: "rainbow",
        facts: ["Ves un arcoíris cuando la luz del Sol pasa por las gotas de lluvia.", "Para ver uno, ponte de espaldas al Sol.", "El rojo siempre está por fuera."],
        do: { type: "order", prompt: "Toca los colores en orden, de arriba hacia abajo.", first: "arriba", last: "abajo", keep: true,
          notyet: "Todavía no. Busca el color de más arriba de los que quedan.", items: [
          { swatch: "#e0403a", label: "Rojo" }, { swatch: "#f08a24", label: "Anaranjado" }, { swatch: "#f5cf2e", label: "Amarillo" },
          { swatch: "#4caf50", label: "Verde" }, { swatch: "#3b7fd9", label: "Azul" }, { swatch: "#7b4bc4", label: "Morado" }],
          done: "Rojo, anaranjado, amarillo, verde, azul, morado. ¡Un arcoíris!" } },
      { title: "Hielo, agua y vapor", art: "thermo",
        facts: ["El agua puede ser hielo, agua o vapor.", "Cuando el agua se pone muy fría, se congela y se hace hielo.", "Cuando se pone muy caliente, hierve y se hace vapor."],
        do: { type: "slider", prompt: "Desliza para hacerla más fría o más caliente.", label: "Temperatura", min: 0, max: 100, value: 45, hook: "water" } },
      { title: "Los copos de nieve", art: "snow",
        facts: ["Los copos de nieve están hechos de hielo.", "Casi todos los copos de nieve tienen seis lados o seis puntas.", "Cada uno crece a su manera, por eso todos se ven un poco diferentes."],
        do: { type: "tap", prompt: "Toca para hacer un copo de nieve.", hook: "snow", steps: ["¡Un copo de nieve nuevo! Cuenta sus puntas: seis."], loop: 1 } },
      { title: "Vístete para el clima", art: null,
        facts: ["El clima puede estar soleado, lluvioso o con nieve.", "Usamos ropa diferente para cada clima."],
        do: { type: "sort", prompt: "¿Qué te pones? Toca una cosa y luego toca el clima.",
          bins: [{ id: "sun", art: "iSunny", label: "Soleado" }, { id: "rain", art: "iRainy", label: "Lluvioso" }, { id: "snow", art: "iSnowy", label: "Con nieve" }],
          items: [
            { art: "iSunhat", label: "Sombrero para el sol", bin: "sun", say: "El sombrero te protege la cara del sol." },
            { art: "iUmbrella", label: "Paraguas", bin: "rain", say: "El paraguas te protege de la lluvia." },
            { art: "iMittens", label: "Guantes", bin: "snow", say: "Los guantes te calientan las manos en la nieve." },
            { art: "iSunglasses", label: "Lentes de sol", bin: "sun", say: "Los lentes de sol cuidan tus ojos en un día con mucho sol." },
            { art: "iBoots", label: "Botas de lluvia", bin: "rain", say: "Las botas de lluvia te mantienen los pies secos en los charcos." },
            { art: "iCoat", label: "Abrigo de invierno", bin: "snow", say: "El abrigo de invierno te mantiene calientito en la nieve." }] } }
    ],
    more: [{ href: "../calm-corner/", label: "Calm corner: la respiración del arcoíris (en inglés)" }, { href: "../concept-pairs/", label: "Concept pairs: frío y caliente (en inglés)" }]
  },
  {
    id: "body", name: "Mi cuerpo", color: "#c4485f", cover: "coverBody", done: "¡Leíste todo sobre tu cuerpo!",
    pages: [
      { title: "Tu corazón", art: "heart",
        facts: ["Tu corazón es un músculo.", "Bombea sangre por todo tu cuerpo.", "Es más o menos del tamaño de tu puño."],
        do: { type: "tap", prompt: "Toca el corazón.", steps: ["¡Pum-pum! Pon tu mano en el pecho. ¿Lo sientes?", "Tu corazón late más rápido cuando corres y juegas."] } },
      { title: "La respiración", art: "lungs",
        facts: ["Respiras aire por la nariz y la boca.", "El aire entra a tus dos pulmones.", "Respirar despacio te puede ayudar a sentir calma."],
        do: { type: "tap", prompt: "Toca para inhalar. Toca otra vez para exhalar.", steps: ["Inhala despacio...", "Exhala despacio..."], loop: 1 },
        link: { href: "../calm-corner/", label: "Prueba la respiración del león y del conejito (en inglés)" } },
      { title: "Tus huesos", art: "skeleton",
        facts: ["Los huesos te sostienen y te ayudan a moverte.", "Un adulto tiene 206 huesos.", "Tu cráneo protege tu cerebro."],
        do: { type: "explore", prompt: "Toca un hueso para aprender sobre él.", parts: [
          { id: "skull", label: "Cráneo", say: "Tu cráneo protege tu cerebro." },
          { id: "ribs", label: "Costillas", say: "Tus costillas protegen tu corazón y tus pulmones." },
          { id: "hand", label: "Mano", say: "Cada mano tiene 27 huesos." },
          { id: "thigh", label: "Fémur", say: "El fémur es el hueso del muslo. Es el hueso más largo de tu cuerpo." }] } },
      { title: "Tus cinco sentidos", art: "senses",
        facts: ["Conoces el mundo con tus cinco sentidos.", "Ves, oyes, hueles, saboreas y tocas."],
        do: { type: "explore", prompt: "Toca una parte para encontrar su sentido.", parts: [
          { id: "eyes", label: "Ojos", say: "Veo con mis ojos." },
          { id: "ears", label: "Oídos", say: "Oigo con mis oídos." },
          { id: "nose", label: "Nariz", say: "Huelo con mi nariz." },
          { id: "tongue", label: "Lengua", say: "Saboreo con mi lengua." },
          { id: "skin", label: "Piel", say: "Toco y siento con mi piel. ¡Las yemas de mis dedos sienten mucho!" }] } },
      { title: "Tu cerebro", art: "brain",
        facts: ["Tu cerebro es el jefe de tu cuerpo.", "Manda mensajes por los nervios para decirle a tu cuerpo qué hacer.", "Sigue trabajando aun cuando duermes."],
        do: { type: "tap", prompt: "Toca el cerebro para mandar un mensaje.", steps: ["Tu cerebro dice: ¡mueve la mano!", "Tu cerebro dice: ¡mueve los dedos de los pies!"], loop: 1 } }
    ],
    more: [{ href: "../calm-corner/", label: "Calm corner (en inglés)" }, { href: "../concept-pairs/", label: "Concept pairs (en inglés)" }]
  }
];
