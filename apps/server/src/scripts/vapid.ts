/**
 * Prints a new VAPID key pair as .env lines: `pnpm --filter @levelbrew/server vapid`.
 * Paste them into the root .env (gitignored). Never commit them.
 */
import * as webpush from 'web-push';

const { publicKey, privateKey } = webpush.generateVAPIDKeys();
console.log('# Web push keys for the root .env (never commit these)');
console.log(`VAPID_PUBLIC_KEY=${publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${privateKey}`);
console.log('VAPID_SUBJECT=mailto:you@example.invalid');
