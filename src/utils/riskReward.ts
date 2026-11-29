export interface LongRiskReward {
  entry: number;
  stopLoss: number;
  takeProfit: number;
  exposureOunces: number;
  lots: number;
  riskDistance: number;
  rewardDistance: number;
  ratio: number;
  plannedRisk: number;
  potentialReward: number;
}

// One lot of gold is 100 ounces, so 10 ounces is 0.10 lot.
const OUNCES_PER_LOT = 100;

/** Every figure on the slide comes from these inputs, the same ones the chart draws. */
export function calculateLongRiskReward(
  entry: number,
  stopLoss: number,
  takeProfit: number,
  exposureOunces: number,
): LongRiskReward {
  const riskDistance = entry - stopLoss;
  const rewardDistance = takeProfit - entry;
  return {
    entry,
    stopLoss,
    takeProfit,
    exposureOunces,
    lots: exposureOunces / OUNCES_PER_LOT,
    riskDistance,
    rewardDistance,
    ratio: rewardDistance / riskDistance,
    plannedRisk: exposureOunces * riskDistance,
    potentialReward: exposureOunces * rewardDistance,
  };
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export function formatPrice(value: number): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatMoney(value: number): string {
  return `$${formatNumber(value)}`;
}
