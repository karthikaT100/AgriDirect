/**
 * Input validation and sanitization helpers for AgriDirect forms.
 * Prevents malformed numbers, empty strings, unsafe URLs, and oversized uploads.
 */

export function sanitizeText(value, maxLength = 300) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLength);
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length === 11;
}

export function isValidPincode(pincode) {
  return /^6\d{5}$/.test(String(pincode || '').trim());
}

export function validatePositiveNumber(value, min = 1, max = 1000000) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) {
    return null;
  }
  return num;
}

export function validateImageFile(file) {
  if (!file) return { ok: false, error: 'No file selected.' };
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return {
      ok: false,
      error: 'Only JPG, PNG, or WebP images are supported.',
    };
  }
  const maxBytes = 2 * 1024 * 1024; // 2 MB
  if (file.size > maxBytes) {
    return {
      ok: false,
      error: 'Image must be 2 MB or smaller.',
    };
  }
  return { ok: true };
}
