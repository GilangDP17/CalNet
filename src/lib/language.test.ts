import { describe, expect, it } from 'vitest'
import { translateSubnetError } from './language'

describe('translateSubnetError', () => {
  it('translates IPv4 and CIDR validation errors to Indonesian', () => {
    expect(translateSubnetError('Enter exactly four octets separated by dots.', 'id'))
      .toBe('Masukkan tepat empat oktet yang dipisahkan dengan titik.')
    expect(translateSubnetError('Octets may contain digits only.', 'id'))
      .toBe('Oktet hanya boleh berisi angka.')
    expect(translateSubnetError('Each octet must be between 0 and 255.', 'id'))
      .toBe('Setiap oktet harus bernilai antara 0 dan 255.')
    expect(translateSubnetError('CIDR prefix must be an integer from 0 to 32.', 'id'))
      .toBe('Prefiks CIDR harus berupa bilangan bulat dari 0 sampai 32.')
  })

  it('keeps English messages and unknown errors unchanged', () => {
    const message = 'Enter exactly four octets separated by dots.'
    expect(translateSubnetError(message, 'en')).toBe(message)
    expect(translateSubnetError('Unexpected validation error.', 'id')).toBe('Unexpected validation error.')
  })
})
