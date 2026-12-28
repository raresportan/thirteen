const gameStorage = (() => {
  const key = "astra-games/thirteen/save";
  const nativeSave = window.webkit?.messageHandlers?.save;
  const isBrowser = location.protocol === "https:" || location.protocol === "http:";

  return {
    load() {
      if (!isBrowser) return window.saved;
      try {
        return JSON.parse(localStorage.getItem(key));
      } catch {
        return null;
      }
    },
    save(state) {
      const json = JSON.stringify(state);
      if (nativeSave) {
        nativeSave.postMessage(json);
      } else if (isBrowser) {
        try {
          localStorage.setItem(key, json);
        } catch {
          // Play can continue when persistent storage is unavailable.
        }
      }
    }
  };
})();
