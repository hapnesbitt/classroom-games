// Winter I Spy: every sentence the game says, one whole sentence function per language (see I18N.md: never glue pieces together).
// The native app reads the same sentences: classroom-games-ios/tools/export_web.js writes them into its Spy.json.
// Spanish and Brazilian Portuguese are AI-assisted drafts until a native speaker has read them (their status is in languages.js).
(function () {
  "use strict";
  const f = (word) => word.g === "f";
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
      find: (it) => `Busca ${f(it.es) ? "todas las" : "todos los"} ${it.es.many}.`,
      oneToFind: () => "Hay 1 para encontrar.",
      foundOf: (n, all) => `Encontraste ${n} de ${all}.`,
      name: (it) => it.es.one,
      nameFound: (it) => `${it.es.one}, ${f(it.es) ? "encontrada" : "encontrado"}`,
      thatIs: (it) => `Eso es ${f(it.es) ? "una" : "un"} ${it.es.one}.`,
      goOn: (want) => `Busca ${f(want.es) ? "las" : "los"} ${want.es.many}.`,
      howMany: (it) => `¿${f(it.es) ? "Cuántas" : "Cuántos"} ${it.es.many} hay?`,
      yesOne: (it) => `Sí: 1 ${it.es.one}.`,
      yesMany: (it, n) => `Sí: ${n} ${it.es.many}.`
    },
    pt: {
      find: (it) => `Encontre ${f(it.pt) ? "todas as" : "todos os"} ${it.pt.many}.`,
      oneToFind: () => "Há 1 para encontrar.",
      foundOf: (n, all) => `Você encontrou ${n} de ${all}.`,
      name: (it) => it.pt.one,
      nameFound: (it) => `${it.pt.one}, ${f(it.pt) ? "encontrada" : "encontrado"}`,
      thatIs: (it) => `Isso é ${f(it.pt) ? "uma" : "um"} ${it.pt.one}.`,
      goOn: (want) => `Encontre ${f(want.pt) ? "as" : "os"} ${want.pt.many}.`,
      howMany: (it) => `${f(it.pt) ? "Quantas" : "Quantos"} ${it.pt.many} há?`,
      yesOne: (it) => `Sim: 1 ${it.pt.one}.`,
      yesMany: (it, n) => `Sim: ${n} ${it.pt.many}.`
    }
  };
})();
