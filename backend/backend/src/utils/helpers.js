// Mass-assignment se bachne ke liye sirf allowed fields uthao
export const pick = (obj = {}, keys = []) =>
  keys.reduce((acc, k) => {
    if (obj[k] !== undefined) acc[k] = obj[k];
    return acc;
  }, {});

// User ke search text ko regex me safe banao
export const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const inrRate = () => Number(process.env.INR_RATE) || 80;

// Frontend jaise hi price: USD * 80 = INR
export const toInr = (usdPrice) => Math.round(usdPrice * inrRate());
