const PLAYER_SCRIPT_SRC = "https://fast.wistia.com/player.js";

function appendScriptOnce(src: string, type?: "module") {
  if (document.querySelector(`script[src="${src}"]`)) return;

  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  if (type) script.type = type;
  document.head.appendChild(script);
}

export function loadWistia(mediaId: string) {
  appendScriptOnce(PLAYER_SCRIPT_SRC);
  appendScriptOnce(`https://fast.wistia.com/embed/${mediaId}.js`, "module");
}

export function swatchUrl(mediaId: string) {
  return `https://fast.wistia.com/embed/medias/${mediaId}/swatch`;
}
