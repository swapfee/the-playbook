export interface CandleColors {
  upBody: string;
  upEdge: string;
  downBody: string;
  downEdge: string;
}

export function getCandleColors(): CandleColors {
  const styles = getComputedStyle(document.documentElement);
  return {
    upBody: styles.getPropertyValue("--candle-up-body").trim(),
    upEdge: styles.getPropertyValue("--candle-up-edge").trim(),
    downBody: styles.getPropertyValue("--candle-down-body").trim(),
    downEdge: styles.getPropertyValue("--candle-down-edge").trim(),
  };
}
