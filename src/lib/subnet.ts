import { ipv4ToString, validateCidr, validateIpv4, toUnsigned } from './ipv4'

export interface SubnetResult {
  ipAddress: string
  cidrPrefix: number
  subnetMask: string
  wildcardMask: string
  networkAddress: string
  broadcastAddress: string
  firstUsableHost: string
  lastUsableHost: string
  totalAddresses: number
  usableHostCount: number
  networkBits: number
  hostBits: number
  ipValue: number
  subnetMaskValue: number
  wildcardMaskValue: number
  networkAddressValue: number
  broadcastAddressValue: number
  behavior: 'Normal subnet' | 'Point-to-point subnet' | 'Single-host route' | 'Full IPv4 address space'
}

export function calculateSubnet(ip: string, cidrInput: string | number) {
  const ipCheck = validateIpv4(ip)
  if (!ipCheck.valid) return { ok: false as const, error: ipCheck.error }

  const cidrCheck = validateCidr(cidrInput)
  if (!cidrCheck.valid) return { ok: false as const, error: cidrCheck.error }

  const prefix = cidrCheck.prefix
  const ipValue = toUnsigned(ipCheck.value)
  const hostBits = 32 - prefix
  const subnetMaskValue = prefix === 0 ? 0 : toUnsigned((0xffffffff << hostBits) & 0xffffffff)
  const wildcardMaskValue = toUnsigned(subnetMaskValue ^ 0xffffffff)
  const networkAddressValue = toUnsigned(ipValue & subnetMaskValue)
  const broadcastAddressValue = toUnsigned(networkAddressValue | wildcardMaskValue)
  const totalAddresses = 2 ** hostBits

  let usableHostCount: number
  let firstUsableHost: string
  let lastUsableHost: string
  let behavior: SubnetResult['behavior']

  if (prefix === 32) {
    usableHostCount = 1
    firstUsableHost = ipv4ToString(ipValue)
    lastUsableHost = ipv4ToString(ipValue)
    behavior = 'Single-host route'
  } else if (prefix === 31) {
    usableHostCount = 2
    firstUsableHost = ipv4ToString(networkAddressValue)
    lastUsableHost = ipv4ToString(broadcastAddressValue)
    behavior = 'Point-to-point subnet'
  } else if (prefix === 0) {
    usableHostCount = 4294967294
    firstUsableHost = '0.0.0.1'
    lastUsableHost = '255.255.255.254'
    behavior = 'Full IPv4 address space'
  } else {
    usableHostCount = totalAddresses - 2
    firstUsableHost = ipv4ToString(networkAddressValue + 1)
    lastUsableHost = ipv4ToString(broadcastAddressValue - 1)
    behavior = 'Normal subnet'
  }

  return {
    ok: true as const,
    data: {
      ipAddress: ipv4ToString(ipValue),
      cidrPrefix: prefix,
      subnetMask: ipv4ToString(subnetMaskValue),
      wildcardMask: ipv4ToString(wildcardMaskValue),
      networkAddress: ipv4ToString(networkAddressValue),
      broadcastAddress: ipv4ToString(broadcastAddressValue),
      firstUsableHost,
      lastUsableHost,
      totalAddresses,
      usableHostCount,
      networkBits: prefix,
      hostBits,
      ipValue,
      subnetMaskValue,
      wildcardMaskValue,
      networkAddressValue,
      broadcastAddressValue,
      behavior,
    } satisfies SubnetResult,
  }
}
