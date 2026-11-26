export function formatKobo(value: unknown): string {
  if (value === undefined || value === null || value === '') return '₦0';

  let num = 0;

  if (typeof value === 'number') {
    num = value;
  } else if (typeof value === 'bigint' || typeof value === 'string') {
    num = Number(value);
  } else if (typeof value === 'object' && value !== null) {
    // Handle Prisma Decimal objects ({ s, e, d }) or custom objects with toString
    try {
      const valObj = value as { d?: number[]; s?: number; e?: number; toString?: () => string };
      if (typeof valObj.toString === 'function') {
        const strVal = valObj.toString();
        num = strVal !== '[object Object]' ? Number(strVal) : Number(valObj.d?.[0] ?? 0);
      } else if (Array.isArray(valObj.d)) {
        num = Number(valObj.d[0] ?? 0);
      }
    } catch {
      num = 0;
    }
  }

  if (isNaN(num)) return '₦0';
  return `₦${(num / 100).toLocaleString()}`;
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const message = (error as { response?: { data?: { message?: string | string[] } } }).response?.data?.message;
    if (Array.isArray(message)) return message[0] ?? fallback;
    if (typeof message === 'string') return message;
  }
  return fallback;
}
