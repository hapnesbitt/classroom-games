// Winter I Spy: every sentence the game says, one whole sentence function per language (see I18N.md: never glue pieces together).
// The native app reads the same sentences: classroom-games-ios/tools/export_web.js writes them into its Spy.json.
// Spanish is a machine-assisted draft until a Spanish-speaking teacher has read it (status "review" in languages.js).
(function () {
  "use strict";
  const f = (it) => it.es.g === "f";
  window.SPY_TEXT = {
    en: {
      find: (it) => `Find all the ${it.many}.`,
      oneToFind: () => "There is 1 to find.",
      foundOf: (n, all) => `Found ${n} of ${all}.`,
      name: (it) => it.one,
      nameFound: (it) => `${it.one}, found`,
      thatIs: (it) => `That is a ${it.one}.`,
      goOn: (want) => `Find the ${want.many}.`,
      howMany: (it) => `How many ${it.many}?`,
      yesOne: (it) => `Yes: 1 ${it.one}.`,
      yesMany: (it, n) => `Yes: ${n} ${it.many}.`
    },
    es: {
      find: (it) => `Busca ${f(it) ? "todas las" : "todos los"} ${it.es.many}.`,
      oneToFind: () => "Hay 1 para encontrar.",
      foundOf: (n, all) => `Encontraste ${n} de ${all}.`,
      name: (it) => it.es.one,
      nameFound: (it) => `${it.es.one}, ${f(it) ? "encontrada" : "encontrado"}`,
      thatIs: (it) => `Eso es ${f(it) ? "una" : "un"} ${it.es.one}.`,
      goOn: (want) => `Busca ${f(want) ? "las" : "los"} ${want.es.many}.`,
      howMany: (it) => `¿${f(it) ? "Cuántas" : "Cuántos"} ${it.es.many} hay?`,
      yesOne: (it) => `Sí: 1 ${it.es.one}.`,
      yesMany: (it, n) => `Sí: ${n} ${it.es.many}.`
    }
  };
})();
