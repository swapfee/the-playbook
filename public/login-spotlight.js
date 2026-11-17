const shell = document.querySelector(".auth-shell");
const card = document.querySelector(".auth-card-tilt");

const resetCardTilt = () => {
  if (!(card instanceof HTMLElement)) return;
  card.style.setProperty("--card-rotate-x", "0deg");
  card.style.setProperty("--card-rotate-y", "0deg");
};

if (shell instanceof HTMLElement) {
  shell.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      const shellBounds = shell.getBoundingClientRect();
      shell.style.setProperty("--spotlight-x", `${event.clientX - shellBounds.left}px`);
      shell.style.setProperty("--spotlight-y", `${event.clientY - shellBounds.top}px`);
      shell.style.setProperty("--spotlight-opacity", "1");

      if (!(card instanceof HTMLElement)) return;
      const cardBounds = card.getBoundingClientRect();
      const isOverCard =
        event.clientX >= cardBounds.left &&
        event.clientX <= cardBounds.right &&
        event.clientY >= cardBounds.top &&
        event.clientY <= cardBounds.bottom;

      if (!isOverCard) {
        resetCardTilt();
        return;
      }

      const pointerX = (event.clientX - cardBounds.left) / cardBounds.width - 0.5;
      const pointerY = (event.clientY - cardBounds.top) / cardBounds.height - 0.5;
      card.style.setProperty("--card-rotate-x", `${pointerY * -8}deg`);
      card.style.setProperty("--card-rotate-y", `${pointerX * 8}deg`);
    },
    { passive: true },
  );

  shell.addEventListener(
    "pointerleave",
    () => {
      shell.style.setProperty("--spotlight-opacity", "0");
      resetCardTilt();
    },
    { passive: true },
  );
}
