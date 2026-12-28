async function launchGame() {
  const screen = document.querySelector("#game-loading");
  const surface = document.querySelector(screen.dataset.surface);
  const message = screen.querySelector("[role=status]");
  const retry = screen.querySelector("button");
  surface.inert = true;

  const artwork = screen.dataset.images.split(" ").map((path) => {
    const image = new Image();
    image.src = path;
    return image.decode();
  });
  const fonts = (screen.dataset.fonts || "").split(" ").filter(Boolean);
  const typography = fonts.map((font) => document.fonts.load(`1em "${font}"`));

  try {
    await Promise.all([...artwork, ...typography]);
    await new Promise((resolve, reject) => {
      const gameScript = document.createElement("script");
      gameScript.src = "game.js";
      gameScript.onload = resolve;
      gameScript.onerror = reject;
      document.body.append(gameScript);
    });
    if (window.report) throw new Error(window.report);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      await screen.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: "forwards" }).finished;
    }
  } catch {
    screen.classList.add("load-failed");
    message.textContent = "The game couldn’t load.";
    retry.hidden = false;
    retry.addEventListener("click", () => location.reload());
    return;
  }

  screen.remove();
  surface.inert = false;
}

launchGame();
