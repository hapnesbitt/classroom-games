// Works with no signal: registers sw.js (beside this file), which keeps every page of the site on the device.
(function () {
  if (!("serviceWorker" in navigator)) return;
  const src = document.currentScript && document.currentScript.src;
  if (!src) return;
  navigator.serviceWorker.register(new URL("sw.js", src).href).catch(function () { /* offline mode is a bonus, never an error */ });
})();
