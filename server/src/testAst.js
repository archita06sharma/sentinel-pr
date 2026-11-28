import { extractDefinitions, extractCalls } from './astSlicer.js';
import { auditCodeSlice } from './aiAuditor.js';

const discountFileCode = `
  export function calculateDiscount(price, userTier) {
    return userTier === 'PRO' ? price * 0.8 : price;
  }
`;

const checkoutFileCode = `
  import { calculateDiscount } from './discount.js';

  export function processCheckout(cartTotal) {
    const finalPrice = calculateDiscount(cartTotal);
    return finalPrice;
  }
`;

// Step 1: Deterministic AST check (Zero AI)
const definedInDiscount = extractDefinitions(discountFileCode);
const calledInCheckout = extractCalls(checkoutFileCode);
const impactedFunctions = definedInDiscount.filter((fn) => calledInCheckout.includes(fn));

console.log('1. AST Slicer detected cross-file link:', impactedFunctions);

// Step 2: Only call Gemini if AST found impacted files
if (impactedFunctions.length > 0) {
  console.log('2. Sending minimal code slice to Gemini AI Auditor...');
  const findings = await auditCodeSlice({
    changedFile: 'discount.js',
    changedCode: discountFileCode,
    impactedFiles: [{ fileName: 'checkout.js', code: checkoutFileCode }],
  });

  console.log('3. Structured AI Audit Report:');
  console.dir(findings, { depth: null });
}