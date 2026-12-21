import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  hashPassword,
  verifyPassword,
  timingSafeEqualHex,
  sanitizeFilename,
  checkRateLimit,
} from '../src/lib/security';
import { formatINR, isSafeHttpUrl, isSafeInternalOrHttpUrl } from '../src/lib/utils';
import { validateUpload } from '../src/services/storage';
import { verifyRazorpayPaymentSignature, verifyRazorpayWebhookSignature } from '../src/services/razorpay';

test('scrypt password hashing verifies matching password and rejects wrong password', () => {
  const hash = hashPassword('StrongPass123!');
  assert.ok(hash.startsWith('scrypt:'));
  assert.equal(verifyPassword('StrongPass123!', hash), true);
  assert.equal(verifyPassword('WrongPass123!', hash), false);
});

test('timingSafeEqualHex compares hex digests safely', () => {
  const a = crypto.createHash('sha256').update('hello').digest('hex');
  const b = crypto.createHash('sha256').update('hello').digest('hex');
  const c = crypto.createHash('sha256').update('world').digest('hex');
  assert.equal(timingSafeEqualHex(a, b), true);
  assert.equal(timingSafeEqualHex(a, c), false);
  assert.equal(timingSafeEqualHex(a, 'short'), false);
});

test('sanitizeFilename strips directory traversal and unsafe characters', () => {
  assert.equal(sanitizeFilename('../../etc/passwd'), 'passwd');
  assert.equal(sanitizeFilename('my resume (2026).pdf'), 'my_resume_2026_.pdf');
  assert.equal(sanitizeFilename('a..b..c.png'), 'a.b.c.png');
});

test('checkRateLimit enforces sliding window cap', () => {
  const key = `unit-test-${Date.now()}`;
  assert.equal(checkRateLimit(key, 2, 10000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 10000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 10000).allowed, false);
});

test('formatINR formats integer and decimal launch offer amounts cleanly', () => {
  assert.equal(formatINR(149900), '₹1,499');
  assert.equal(formatINR(29900), '₹299');
  assert.equal(formatINR(14950), '₹149.50');
});

test('URL safety helpers reject javascript: and protocol-relative URLs', () => {
  assert.equal(isSafeHttpUrl('https://firstfolio.studio'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeInternalOrHttpUrl('/pricing#launch-offer'), true);
  assert.equal(isSafeInternalOrHttpUrl('//evil.com'), false);
});

test('validateUpload enforces extension, category allowlist, and magic bytes', () => {
  const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  const res = validateUpload({ name: 'avatar.png', type: 'image/png', size: validPng.length }, validPng, 'PROFILE_PHOTO');
  assert.equal(res.mimeType, 'image/png');

  const spoofedPdf = Buffer.from('not really a pdf at all');
  assert.throws(() =>
    validateUpload({ name: 'fake.pdf', type: 'application/pdf', size: spoofedPdf.length }, spoofedPdf, 'RESUME')
  );

  assert.throws(() =>
    validateUpload({ name: 'shell.exe', type: 'application/octet-stream', size: 10 }, Buffer.alloc(10), 'DOCUMENT')
  );
});

test('Razorpay HMAC payment and webhook signature verification', () => {
  process.env.RAZORPAY_KEY_SECRET = 'test_secret_key';
  process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret';

  const orderId = 'order_test123';
  const paymentId = 'pay_test456';
  const goodSig = crypto
    .createHmac('sha256', 'test_secret_key')
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  assert.equal(
    verifyRazorpayPaymentSignature({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: goodSig,
    }),
    true
  );
  assert.equal(
    verifyRazorpayPaymentSignature({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: 'deadbeef'.repeat(8),
    }),
    false
  );

  const rawBody = JSON.stringify({ event: 'payment.captured' });
  const whSig = crypto.createHmac('sha256', 'test_webhook_secret').update(rawBody).digest('hex');
  assert.equal(verifyRazorpayWebhookSignature(rawBody, whSig), true);
  assert.equal(verifyRazorpayWebhookSignature(rawBody, 'invalid'), false);
});
