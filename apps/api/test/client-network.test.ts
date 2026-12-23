import { describe, expect, test } from 'bun:test'
import { CLIENT_NETWORK_UNKNOWN } from '#api/constants/client-network'
import { DASHBOARD_CLIENT_ADDRESS_HEADER } from '#api/constants/dashboard'
import { clientNetworkOf } from '#api/lib/client-network'

const from = (address?: string): Request => {
  const headers = new Headers()
  if (address !== undefined) headers.set(DASHBOARD_CLIENT_ADDRESS_HEADER, address)
  return new Request('https://api-adm.example.test/sign-in', { headers })
}

const networkOf = (address?: string): string => clientNetworkOf(from(address))

describe('the network a caller of a sign-in is counted under', () => {
  test('every spelling of an address in one IPv6 /64 is that one network', () => {
    const spellings = [
      '2001:db8::1',
      '2001:db8::5:1',
      '2001:db8::6:1',
      '2001:db8::ffff:1',
      '2001:DB8::1',
      '2001:0db8:0000:0000:0000:0000:0000:0001',
      '2001:db8:0:0:ffff:ffff:ffff:ffff',
      '2001:db8:0:0:1::',
      '2001:db8::',
      ' 2001:db8:0:0:1:2:3:4 \t',
      '2001:db8::203.0.113.7',
      '2001:db8:0:0:0:0:203.0.113.7',
    ]
    for (const address of spellings) expect(networkOf(address)).toBe('2001:db8:0:0::/64')
  })

  test('addresses in different /64s are different networks', () => {
    const addresses = ['2001:db8::1', '2001:db8:0:1::1', '2001:db8:1::1', '2001:db9::1', 'fe80::1', '::1']
    expect(addresses.map(networkOf)).toEqual([
      '2001:db8:0:0::/64',
      '2001:db8:0:1::/64',
      '2001:db8:1:0::/64',
      '2001:db9:0:0::/64',
      'fe80:0:0:0::/64',
      '0:0:0:0::/64',
    ])
    expect(networkOf('2001:db8:0:ffff::1')).not.toBe(networkOf('2001:db8:0:fffe::1'))
  })

  test('an IPv4 address is a network of its own, kept whole', () => {
    expect(networkOf('203.0.113.7')).toBe('203.0.113.7')
    expect(networkOf('203.0.113.8')).toBe('203.0.113.8')
    expect(networkOf(' 198.51.100.1\n')).toBe('198.51.100.1')
    expect(networkOf('0.0.0.0')).toBe('0.0.0.0')
    expect(networkOf('255.255.255.255')).toBe('255.255.255.255')
  })

  test('an IPv4 address mapped into IPv6 is that IPv4 address, however it is written', () => {
    const spellings = [
      '::ffff:203.0.113.7',
      '::FFFF:203.0.113.7',
      '::ffff:cb00:7107',
      '0:0:0:0:0:ffff:cb00:7107',
      '0000:0000:0000:0000:0000:ffff:203.0.113.7',
    ]
    for (const address of spellings) expect(networkOf(address)).toBe('203.0.113.7')
    expect(networkOf('::ffff:203.0.113.8')).toBe('203.0.113.8')
    expect(networkOf('::203.0.113.7')).toBe('0:0:0:0::/64')
    expect(networkOf('::ffff:0:203.0.113.7')).toBe('0:0:0:0::/64')
  })

  test('a missing header and anything that is not an address are one fixed network', () => {
    const garbage = [
      '',
      '   ',
      'not an address',
      'localhost',
      '203.0.113',
      '203.0.113.7.1',
      '256.0.0.1',
      '203.0.113.-7',
      '203.0.113.7x',
      '203.0.113.7, 198.51.100.1',
      '\u00b203.0.113.7',
      '2001:db8::1::2',
      '2001:db8:::1',
      ':2001:db8::1',
      '2001:db8::1:',
      '2001:db8:0:0:0:0:0:0:1',
      '2001:db8:0:0:0:0:0',
      '1:2:3:4:5:6:7:8::',
      '::1:2:3:4:5:6:7:8',
      '2001:db8::g',
      '2001:db8::12345',
      'fe80::1%eth0',
      '[2001:db8::1]',
      '2001:db8::203.0.113',
      '2001:db8::256.0.113.7',
      '203.0.113.7::',
      '::203.0.113.7:1',
      ':',
      ':::',
    ]
    for (const address of garbage) expect([address, networkOf(address)]).toEqual([address, CLIENT_NETWORK_UNKNOWN])
    expect(networkOf()).toBe(CLIENT_NETWORK_UNKNOWN)
    expect(clientNetworkOf(undefined)).toBe(CLIENT_NETWORK_UNKNOWN)
    expect(CLIENT_NETWORK_UNKNOWN).toBe('unknown')
  })
})
