// Pricing configuration
const BASE_RATES = {
  small: 20,       // ₹20/day
  medium: 35,      // ₹35/day
  large: 55,       // ₹55/day
  "extra-large": 80, // ₹80/day
};

const WEIGHT_FACTORS = {
  light: 1.0,    // < 5kg
  medium: 1.2,   // 5-15kg
  heavy: 1.5,    // 15-30kg
  oversize: 2.0, // > 30kg
};

const getWeightFactor = (weight) => {
  if (weight < 5) return WEIGHT_FACTORS.light;
  if (weight <= 15) return WEIGHT_FACTORS.medium;
  if (weight <= 30) return WEIGHT_FACTORS.heavy;
  return WEIGHT_FACTORS.oversize;
};

const calculatePrice = (luggageType, weight, startDate, endDate) => {
  const baseRate = BASE_RATES[luggageType] || BASE_RATES.medium;
  const days = Math.max(1, Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)));
  const weightFactor = getWeightFactor(weight);
  const price = baseRate * days * weightFactor;
  return {
    price: Math.round(price),
    days,
    baseRate,
    weightFactor,
    breakdown: { baseRate, days, weightFactor },
  };
};

module.exports = { calculatePrice, BASE_RATES, WEIGHT_FACTORS };
