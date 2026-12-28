async function prepareOfflinePlay() {
  if (!("serviceWorker" in navigator)) return;

  const firstVisit = !navigator.serviceWorker.controller;
  try {
    await navigator.serviceWorker.register("./sw.js");
    if (!firstVisit) return;
    await navigator.serviceWorker.ready;
  } catch (error) {
    console.warn("Offline setup could not start.", error);
    return;
  }

  const notice = document.createElement("div");
  notice.className = "offline-ready";
  notice.setAttribute("role", "status");
  document.body.append(notice);
  requestAnimationFrame(() => { notice.textContent = "Ready to play offline"; });
  setTimeout(() => notice.remove(), 5000);
}

prepareOfflinePlay();
