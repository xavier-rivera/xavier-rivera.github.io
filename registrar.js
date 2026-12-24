// Una versión nueva se activa sola. La página se recarga si todavía no la tocaste; si no, al cambiar de pestaña. Nunca con una ventana o un entrenamiento abiertos.
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker, habia = !!sw.controller; let tocada = false, lista = false;
  const recargar = () => { if (lista && !document.querySelector('dialog[open]')) { lista = false; location.reload(); } };
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { tocada = true; }, { once: true, capture: true });
  sw.addEventListener('controllerchange', () => { if (!habia) return; lista = true; if (!tocada) recargar(); });
  addEventListener('hashchange', recargar);
  sw.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
}
navigator.storage?.persist?.().catch(() => {});
