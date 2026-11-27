import { extractDefinitions, extractCalls } from './astSlicer.js';

// Simulate File 1: discount.js (the file edited in a Pull Request)
const discountFileCode = `
  export function calculateDiscount(price, userTier) {
    return userTier === 'PRO' ? price * 0.8 : price;
  }

  const helperFormat = (val) => '$' + val;
`;

// Simulate File 2: checkout.js (an UNTOUCHED file in the repo)
const checkoutFileCode = `
  import { calculateDiscount } from './discount.js';

  export function processCheckout(cartTotal) {
    const finalPrice = calculateDiscount(cartTotal);
    console.log("Final price:", finalPrice);
    return finalPrice;
  }
`;

const definedInDiscount = extractDefinitions(discountFileCode);
const calledInCheckout = extractCalls(checkoutFileCode);

// Find which functions defined in discount.js are called in checkout.js
const impactedFunctions = definedInDiscount.filter((fn) =>
  calledInCheckout.includes(fn)
);

console.log("Defined in discount.js:", definedInDiscount);
console.log("Called in checkout.js:", calledInCheckout);
console.log("🚨 Cross-file dependency detected:", impactedFunctions);