# Toman Guard
Offline, Persian RTL pre-flight check for manually comparing the customer-facing amount and intended gateway amount. Open dist/Toman-Guard.html directly. No payment, storage, network, or provider integration. Conversion assumes 1 toman = 10 rial, with prices supplied as whole non-negative tagged amounts; 30 digits max before conversion. A match verifies only the entered values.
 
Build with Node.js 24: `npm ci && npm run build`. Run `npm test`. For Chromium end-to-end testing: `CHROMIUM_PATH=/path/to/chromium npm run test:browser` after a build.
