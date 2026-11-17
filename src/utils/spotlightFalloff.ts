export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const falloff = (color: string, softness: number) => {
  const soft = clamp(softness, 0, 1);
  const core = (1 - soft) ** 1.5 * 0.85;
  const stop = (alpha: number, at: number) =>
    `color-mix(in srgb, ${color} ${(alpha * 100).toFixed(2)}%, transparent) ${(at * 100).toFixed(2)}%`;
  const list = [stop(1, 0)];

  for (let index = 0; index <= 14; index += 1) {
    const time = core + ((1 - core) * index) / 14;
    const progress = (time - core) / (1 - core);
    const smooth = 1 - progress * progress * (3 - 2 * progress);
    const glow = Math.exp(-4.6 * progress * progress) * (1 - progress ** 6);
    list.push(stop(smooth + (glow - smooth) * soft, time));
  }

  return list.join(", ");
};

export const circleGradient = (
  size: number,
  x: number,
  y: number,
  stops: string,
) => `radial-gradient(circle ${size.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, ${stops})`;