export const timePeriods = ["1D", "1W", "1M", "3M", "1Y", "ALL"] as const;
export type TimePeriod = (typeof timePeriods)[number];

export const TIME_PERIOD_OFFSETS: Record<TimePeriod, number> = {
  "1D": 1 * 24 * 60 * 60 * 1000,
  "1W": 7 * 24 * 60 * 60 * 1000,
  "1M": 30 * 24 * 60 * 60 * 1000,
  "3M": 90 * 24 * 60 * 60 * 1000,
  "1Y": 365 * 24 * 60 * 60 * 1000,
  ALL: 0,
};
