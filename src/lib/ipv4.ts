export type IpValidation =
  | { valid: true; value: number; octets: number[] }
  | { valid: false; error: string }

export function validateIpv4(input: string): IpValidation {
  const trimmed = input.trim()
  const parts = trimmed.split('.')
  if (parts.length !== 4) {
    return { valid: false, error: 'Enter exactly four octets separated by dots.' }
  }

  const octets: number[] = []
  for (const part of parts) {
    if (!/^\d+$/.test(part)) {
      return { valid: false, error: 'Octets may contain digits only.' }
    }
    const value = Number(part)
    if (!Number.isSafeInteger(value) || value < 0 || value > 255) {
      return { valid: false, error: 'Each octet must be between 0 and 255.' }
    }
    octets.push(value)
  }

  const value = (((octets[0] * 256 + octets[1]) * 256 + octets[2]) * 256 + octets[3]) >>> 0
  return { valid: true, value, octets }
}

export function validateCidr(input: string | number): { valid: true; prefix: number } | { valid: false; error: string } {
  const prefix = Number(input)
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return { valid: false, error: 'CIDR prefix must be an integer from 0 to 32.' }
  }
  return { valid: true, prefix }
}

export function ipv4ToString(value: number): string {
  const unsigned = value >>> 0
  return [
    (unsigned >>> 24) & 255,
    (unsigned >>> 16) & 255,
    (unsigned >>> 8) & 255,
    unsigned & 255,
  ].join('.')
}

export function toBinaryOctets(value: number): string[] {
  const unsigned = value >>> 0
  return [
    (unsigned >>> 24) & 255,
    (unsigned >>> 16) & 255,
    (unsigned >>> 8) & 255,
    unsigned & 255,
  ].map((octet) => octet.toString(2).padStart(8, '0'))
}

export function toUnsigned(value: number): number {
  return value >>> 0
}
