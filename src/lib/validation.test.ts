import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsappUrl,
  detectSensitiveCredentialText,
  formatIdr,
  formatPriceRange,
  generateOrderCode,
  getOrderStatusLabel,
  isSafeHttpUrl,
  isSafeImageUrl,
  isValidOrderStatus,
  normalizeUploadedImageUrl,
  normalizeWhatsappNumber,
  slugify,
  validateInquiryPayload,
} from './validation.ts';

test('formatIdr and formatPriceRange format Indonesian Rupiah accurately', () => {
  assert.equal(formatIdr(25000), 'Rp25.000');
  assert.equal(formatPriceRange(2000, null, 'halaman'), 'Rp2.000/halaman');
  assert.equal(formatPriceRange(50000, 100000), 'Rp50.000–100.000');
});

test('WhatsApp normalization and deep link generation', () => {
  assert.equal(normalizeWhatsappNumber('0812-3456-7890'), '6281234567890');
  const url = buildWhatsappUrl('081234567890', 'Halo VampTech');
  assert.equal(url, 'https://wa.me/6281234567890?text=Halo%20VampTech');
});

test('URL safety checks reject dangerous schemes', () => {
  assert.equal(isSafeHttpUrl('https://github.com/user/repo'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeImageUrl('/src/assets/images/demo.jpg'), true);
  assert.equal(isSafeImageUrl('//evil.example/x.png'), false);
});

test('legacy uploaded image paths use the proxy-compatible API route', () => {
  assert.equal(normalizeUploadedImageUrl('/uploads/thumb.jpg'), '/api/uploads/thumb.jpg');
  assert.equal(normalizeUploadedImageUrl('/api/uploads/thumb.jpg'), '/api/uploads/thumb.jpg');
});

test('detectSensitiveCredentialText catches private keys and root passwords', () => {
  assert.equal(
    detectSensitiveCredentialText('Butuh setup Ubuntu dengan reverse proxy Nginx'),
    false,
  );
  assert.equal(
    detectSensitiveCredentialText('Ini key -----BEGIN OPENSSH PRIVATE KEY-----'),
    true,
  );
  assert.equal(
    detectSensitiveCredentialText('root password: MySecretPassword123'),
    true,
  );
  assert.equal(
    detectSensitiveCredentialText('password vps: RahasiaBanget'),
    true,
  );
});

test('validateInquiryPayload requires server details for server category and blocks secrets', () => {
  const missingServer = validateInquiryPayload({
    customerName: 'Budi Santoso',
    email: 'budi@campus.ac.id',
    whatsapp: '081234567890',
    serviceCategoryId: 6,
    serviceId: 1,
    description: 'Butuh bantuan deploy proyek skripsi Laravel di DigitalOcean.',
    budgetRange: 'Rp50.000 – Rp150.000',
    preferredDeadline: '2026-12-30',
    isServerCategory: true,
    serverDetails: null,
  });
  assert.equal(missingServer.valid, false);
  assert.ok(missingServer.errors['serverDetails']);

  const withPassword = validateInquiryPayload({
    customerName: 'Budi Santoso',
    email: 'budi@campus.ac.id',
    whatsapp: '081234567890',
    serviceCategoryId: 6,
    serviceId: 1,
    description: 'Tolong deploy aplikasi. vps password: secretvalue123',
    budgetRange: 'Rp50.000 – Rp150.000',
    preferredDeadline: '2026-12-30',
    isServerCategory: true,
    serverDetails: {
      applicationFramework: 'Laravel 12',
      programmingLanguage: 'PHP',
      serverProvider: 'DigitalOcean',
      operatingSystem: 'Ubuntu 24.04',
      domainAvailability: 'Sudah punya domain',
      databaseType: 'PostgreSQL',
      deploymentRequirements: 'Nginx, SSL Certbot, dan queue worker.',
      repositoryUrl: 'https://github.com/budi/campus-app',
    },
  });
  assert.equal(withPassword.valid, false);
  assert.ok(withPassword.errors['description']);

  const validServer = validateInquiryPayload({
    customerName: 'Budi Santoso',
    email: 'budi@campus.ac.id',
    whatsapp: '081234567890',
    serviceCategoryId: 6,
    serviceId: 1,
    description: 'Butuh bantuan deploy tugas akhir Laravel ke VPS Ubuntu baru.',
    budgetRange: 'Rp50.000 – Rp150.000',
    preferredDeadline: '2026-12-30',
    isServerCategory: true,
    serverDetails: {
      applicationFramework: 'Laravel 12',
      programmingLanguage: 'PHP',
      serverProvider: 'DigitalOcean',
      operatingSystem: 'Ubuntu 24.04',
      domainAvailability: 'Sudah punya domain',
      databaseType: 'PostgreSQL',
      deploymentRequirements: 'Nginx, SSL Certbot, dan migrasi database.',
      repositoryUrl: 'https://github.com/budi/campus-app',
    },
  });
  assert.equal(validServer.valid, true);
});

test('order code, slugify, status label, and order status checks', () => {
  assert.equal(generateOrderCode(14, 2026), 'VT-2026-0014');
  assert.equal(slugify('Server & Deployment Services'), 'server-deployment-services');
  assert.equal(isValidOrderStatus('In Progress'), true);
  assert.equal(getOrderStatusLabel('In Progress'), 'Sedang Dikerjakan');
  assert.equal(isValidOrderStatus('Invalid'), false);
});
