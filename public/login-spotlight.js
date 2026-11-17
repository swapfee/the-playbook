const shell = document.querySelector(".auth-shell");

if (shell instanceof HTMLElement) {
  shell.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      const bounds = shell.getBoundingClientRect();
      shell.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
      shell.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
      shell.style.setProperty("--spotlight-opacity", "1");
    },
    { passive: true },
  );

  shell.addEventListener(
    "pointerleave",
    () => shell.style.setProperty("--spotlight-opacity", "0"),
    { passive: true },
  );
}
