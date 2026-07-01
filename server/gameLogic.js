/**
 * Gaussian scoring: score = e^(-(error)^2 / (2*sigma^2))
 * sigma = 1
 */
function scoreGaussian(etalon, userAnswer) {
  if (userAnswer === null || userAnswer === undefined) return 0;
  const error = Math.abs(Number(userAnswer) - Number(etalon));
  const sigma = 1;
  return Math.exp(-(error * error) / (2 * sigma * sigma));
}

/**
 * Pick n random items from array without replacement
 */
function pickRandom(arr, n) {
  const copy = [...arr];
  const result = [];
  for (let i = 0; i < n && copy.length > 0; i++) {
    const idx = Math.floor(Math.random() * copy.length);
    result.push(copy.splice(idx, 1)[0]);
  }
  return result;
}

module.exports = { scoreGaussian, pickRandom };
