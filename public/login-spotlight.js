const inviteFragment = new URLSearchParams(window.location.hash.slice(1));
const accessToken = inviteFragment.get("access_token");
const refreshToken = inviteFragment.get("refresh_token");
const isInvite = inviteFragment.get("type") === "invite";
const hasAuthFragment =
  inviteFragment.has("access_token") ||
  inviteFragment.has("refresh_token") ||
  inviteFragment.has("error") ||
  inviteFragment.has("error_description") ||
  isInvite;

if (hasAuthFragment) {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);

  if (!isInvite || !accessToken || !refreshToken || inviteFragment.has("error")) {
    window.location.replace("/auth/error?reason=invalid");
  } else {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = "/auth/invite-session";

    for (const [name, value] of Object.entries({
      access_token: accessToken,
      refresh_token: refreshToken,
      type: "invite",
    })) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.append(input);
    }

    document.body.append(form);
    form.requestSubmit();
  }
}

// Matches GLOW.intensity in PresentationGlow so both spotlights peak at the same brightness.
const SPOTLIGHT_INTENSITY = "0.15";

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

      if (!(card instanceof HTMLElement)) {
        shell.style.setProperty("--spotlight-opacity", SPOTLIGHT_INTENSITY);
        return;
      }
      const cardBounds = card.getBoundingClientRect();
      const isOverCard =
        event.clientX >= cardBounds.left &&
        event.clientX <= cardBounds.right &&
        event.clientY >= cardBounds.top &&
        event.clientY <= cardBounds.bottom;

      shell.style.setProperty("--spotlight-opacity", isOverCard ? "0" : SPOTLIGHT_INTENSITY);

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
