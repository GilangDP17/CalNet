import { describe, expect, it } from 'vitest'
import { calculateSubnet } from './subnet'
import { validateCidr, validateIpv4 } from './ipv4'

describe('IPv4 validation', () => {
  it('accepts valid four-octet addresses', () => {
    expect(validateIpv4('192.168.1.10')).toEqual(expect.objectContaining({ valid: true }))
  })

  it('rejects malformed and out-of-range addresses', () => {
    expect(validateIpv4('192.168.1').valid).toBe(false)
    expect(validateIpv4('192.168.1.256').valid).toBe(false)
    expect(validateIpv4('192.168.-1.1').valid).toBe(false)
  })

  it('accepts CIDR 0 through 32 and rejects others', () => {
    expect(validateCidr(0).valid).toBe(true)
    expect(validateCidr(32).valid).toBe(true)
    expect(validateCidr(33).valid).toBe(false)
    expect(validateCidr(-1).valid).toBe(false)
  })
})

describe('calculateSubnet', () => {
  it('calculates a normal /24 subnet', () => {
    const output = calculateSubnet('192.168.1.10', 24)
    expect(output.ok).toBe(true)
    if (!output.ok) return
    expect(output.data.subnetMask).toBe('255.255.255.0')
    expect(output.data.networkAddress).toBe('192.168.1.0')
    expect(output.data.broadcastAddress).toBe('192.168.1.255')
    expect(output.data.firstUsableHost).toBe('192.168.1.1')
    expect(output.data.lastUsableHost).toBe('192.168.1.254')
    expect(output.data.totalAddresses).toBe(256)
    expect(output.data.usableHostCount).toBe(254)
  })

  it('calculates a /30 with two usable hosts', () => {
    const output = calculateSubnet('10.0.0.5', 30)
    expect(output.ok).toBe(true)
    if (!output.ok) return
    expect(output.data.networkAddress).toBe('10.0.0.4')
    expect(output.data.broadcastAddress).toBe('10.0.0.7')
    expect(output.data.firstUsableHost).toBe('10.0.0.5')
    expect(output.data.lastUsableHost).toBe('10.0.0.6')
    expect(output.data.usableHostCount).toBe(2)
  })

  it('handles /31 as a point-to-point subnet', () => {
    const output = calculateSubnet('10.0.0.5', 31)
    expect(output.ok).toBe(true)
    if (!output.ok) return
    expect(output.data.networkAddress).toBe('10.0.0.4')
    expect(output.data.broadcastAddress).toBe('10.0.0.5')
    expect(output.data.totalAddresses).toBe(2)
    expect(output.data.usableHostCount).toBe(2)
    expect(output.data.behavior).toBe('Point-to-point subnet')
  })

  it('handles /32 as a single-host route', () => {
    const output = calculateSubnet('203.0.113.7', 32)
    expect(output.ok).toBe(true)
    if (!output.ok) return
    expect(output.data.networkAddress).toBe('203.0.113.7')
    expect(output.data.broadcastAddress).toBe('203.0.113.7')
    expect(output.data.firstUsableHost).toBe('203.0.113.7')
    expect(output.data.lastUsableHost).toBe('203.0.113.7')
    expect(output.data.totalAddresses).toBe(1)
    expect(output.data.usableHostCount).toBe(1)
  })

  it('handles /0 as the full IPv4 address space', () => {
    const output = calculateSubnet('203.0.113.7', 0)
    expect(output.ok).toBe(true)
    if (!output.ok) return
    expect(output.data.subnetMask).toBe('0.0.0.0')
    expect(output.data.wildcardMask).toBe('255.255.255.255')
    expect(output.data.networkAddress).toBe('0.0.0.0')
    expect(output.data.broadcastAddress).toBe('255.255.255.255')
    expect(output.data.totalAddresses).toBe(4294967296)
    expect(output.data.usableHostCount).toBe(4294967294)
  })
})
