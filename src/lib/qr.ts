const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ELC_REGEX = /^ELC:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}):(\d{8,15})$/i;

export interface ParsedCustomerQr {
  customer_id?: string;
  whatsapp_number?: string;
  error?: string;
}

/**
 * Builds a compact customer QR payload so QR modules remain large and easy to
 * scan quickly under mobile camera lighting.
 */
export function buildCustomerQrValue(customer: { id: string; whatsapp_number: string }): string {
  const cleanWa = String(customer.whatsapp_number || '').replace(/\D/g, '');
  return `ELC:${customer.id}:${cleanWa}`;
}

function normalizeDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

function extractValidPhone(raw: unknown): string | undefined {
  if (typeof raw !== 'string' && typeof raw !== 'number') return undefined;
  const digits = normalizeDigits(String(raw));
  return /^[1-9]\d{8,14}$/.test(digits) ? digits : undefined;
}

export function parseCustomerQr(raw: string): ParsedCustomerQr {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return { error: 'QR kosong atau tidak terbaca.' };
  }

  // 1. Compact ELC:<uuid>:<wa>
  const elcMatch = trimmed.match(ELC_REGEX);
  if (elcMatch) {
    return {
      customer_id: elcMatch[1],
      whatsapp_number: normalizeDigits(elcMatch[2]),
    };
  }

  // 2. Legacy JSON format {"customer_id": "...", "whatsapp_number": "..."}
  if (trimmed.startsWith('{')) {
    try {
      const obj = JSON.parse(trimmed) as Record<string, unknown>;
      const rawId = obj.customer_id ?? obj.cid;
      const customer_id = typeof rawId === 'string' && UUID_REGEX.test(rawId.trim()) ? rawId.trim() : undefined;
      const whatsapp_number = extractValidPhone(obj.whatsapp_number ?? obj.wa ?? obj.phone);
      if (customer_id || whatsapp_number) {
        return { customer_id, whatsapp_number };
      }
    } catch {
      // ignore invalid JSON and continue checking other formats
    }
  }

  // 3. Raw UUID
  if (UUID_REGEX.test(trimmed)) {
    return { customer_id: trimmed };
  }

  // 4. WhatsApp / tel URLs
  const waMeMatch = trimmed.match(/^(?:https?:\/\/)?(?:www\.)?wa\.me\/(\+?\d{8,15})(?:[/?#].*)?$/i);
  if (waMeMatch) {
    const phone = extractValidPhone(waMeMatch[1]);
    if (phone) return { whatsapp_number: phone };
  }

  const waSendMatch = trimmed.match(
    /^(?:https?:\/\/)?(?:api\.whatsapp\.com\/send|whatsapp:\/\/send)\?.*phone=(\+?\d{8,15})/i
  );
  if (waSendMatch) {
    const phone = extractValidPhone(waSendMatch[1]);
    if (phone) return { whatsapp_number: phone };
  }

  const telMatch = trimmed.match(/^tel:(\+?[\d\s()-]{8,20})$/i);
  if (telMatch) {
    const phone = extractValidPhone(telMatch[1]);
    if (phone) return { whatsapp_number: phone };
  }

  // 5. Plain phone number (e.g. 081234567890, +62812-3456-7890, 81234567890)
  const compactPhone = trimmed.replace(/[\s()-]/g, '');
  if (/^(\+?62|0)?8\d{7,13}$/.test(compactPhone)) {
    const phone = extractValidPhone(compactPhone);
    if (phone) return { whatsapp_number: phone };
  }

  // 6. Anything else (e.g. store table QR /c/<slug> or unrelated URL)
  return {
    error: 'QR ini bukan QR pelanggan. Minta pelanggan membuka kartu loyalty dan menunjukkan QR pada kartunya.',
  };
}
