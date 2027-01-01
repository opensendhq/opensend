import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const PRODUCT_CODE = resolve(import.meta.dir, '../../../packages/app')

const {
  sesBill,
  sesBills,
  sesCents,
  sesCheapest,
  sesCountRead,
  sesDollars,
  sesPerThousand,
  sesUsageOf,
  sesVolumeStep,
  sesYear,
} = await import(join(PRODUCT_CODE, 'lib/ses-cost'))
const { sesCloudLine, sesCloudPrice } = await import(join(PRODUCT_CODE, 'lib/ses-cost-here'))
const { SES_LINE_IDS, SES_NO_COUNTS, SES_NO_SWITCHES, SES_START_TEXTS, SES_VOLUMES, SES_WAYS } =
  await import(join(PRODUCT_CODE, 'constants/ses-cost'))

const usageOf = (given: object) => ({ ...SES_NO_COUNTS, ...SES_NO_SWITCHES, ...given })

const amountOf = (bill: { lines: { id: string; amount: number }[] }, id: string) => {
  const line = bill.lines.find((entry) => entry.id === id)
  return line ? sesDollars(line.amount) : undefined
}

describe("Amazon's own worked examples, as its price page printed them on 2027-01-01", () => {
  test('Essentials: 250,000 emails of 32 KB', () => {
    const bill = sesBill(SES_WAYS.ESSENTIALS, usageOf({ sent: 250_000, sentKilobytes: 32 }))
    expect(amountOf(bill, SES_LINE_IDS.SENT)).toBe(40)
    expect(amountOf(bill, SES_LINE_IDS.DATA)).toBe(0.96)
    expect(sesDollars(bill.total)).toBe(40.96)
  })

  test('Pro: 2 million emails of 32 KB with managed addresses, validation and the manager', () => {
    const bill = sesBill(
      SES_WAYS.PRO,
      usageOf({
        sent: 2_000_000,
        sentKilobytes: 32,
        managedAddresses: true,
        autoValidation: true,
        deliverability: true,
      }),
    )
    expect(amountOf(bill, SES_LINE_IDS.SENT)).toBe(440)
    expect(amountOf(bill, SES_LINE_IDS.DATA)).toBe(7.68)
    expect(amountOf(bill, SES_LINE_IDS.PLAN)).toBe(105)
    expect(amountOf(bill, SES_LINE_IDS.MANAGED)).toBe(0)
    expect(sesDollars(bill.total)).toBe(552.68)
  })

  test('Enterprise: 50 million sent and 300,000 received with Mail Manager, 50 KB each', () => {
    const bill = sesBill(
      SES_WAYS.ENTERPRISE,
      usageOf({
        sent: 50_000_000,
        sentKilobytes: 50,
        received: 300_000,
        receivedKilobytes: 50,
        mailManager: true,
      }),
    )
    expect(amountOf(bill, SES_LINE_IDS.SENT)).toBe(9_500)
    expect(amountOf(bill, SES_LINE_IDS.DATA)).toBe(300)
    expect(amountOf(bill, SES_LINE_IDS.RECEIVED)).toBe(69)
    expect(amountOf(bill, SES_LINE_IDS.PIECES)).toBe(5.27)
    expect(amountOf(bill, SES_LINE_IDS.PLAN)).toBe(500)
    expect(sesDollars(bill.total)).toBe(10_374.27)
  })

  test('no plan: 2 million sent, 500,000 received, every add-on of the example', () => {
    const bill = sesBill(
      SES_WAYS.NONE,
      usageOf({
        sent: 2_000_000,
        sentKilobytes: 32,
        received: 500_000,
        receivedKilobytes: 32,
        mailManager: true,
        openEndpoints: 1,
        managedAddresses: true,
        deliverability: true,
        globalDeliverability: true,
        globalEndpoints: true,
      }),
    )
    expect(amountOf(bill, SES_LINE_IDS.SENT)).toBe(200)
    expect(amountOf(bill, SES_LINE_IDS.DATA)).toBe(7.68)
    expect(amountOf(bill, SES_LINE_IDS.DELIVERABILITY)).toBe(140)
    expect(amountOf(bill, SES_LINE_IDS.GLOBAL_DELIVERABILITY)).toBe(1_250)
    expect(amountOf(bill, SES_LINE_IDS.MANAGED)).toBe(175)
    expect(amountOf(bill, SES_LINE_IDS.GLOBAL_ENDPOINTS)).toBe(60)
    expect(amountOf(bill, SES_LINE_IDS.RECEIVED)).toBe(75)
    expect(bill.lines.find((line: { id: string }) => line.id === SES_LINE_IDS.PIECES)?.amount).toBe(
      5.625,
    )
    expect(amountOf(bill, SES_LINE_IDS.ENDPOINTS)).toBe(50)
    expect(sesDollars(bill.total)).toBe(1_963.31)
  })
})

describe('the rules of the plans', () => {
  test('a price of a plan holds for the emails inside its tier only', () => {
    const total = (sent: number) => sesBill(SES_WAYS.ESSENTIALS, usageOf({ sent })).total
    expect(sesDollars(total(10_000_000))).toBe(1_600)
    expect(sesDollars(total(20_000_000))).toBe(3_000)
    expect(sesDollars(total(200_000_000))).toBe(1_600 + 12_600 + 11_000)
  })

  test('sent and received emails climb the tiers on their own', () => {
    const usage = usageOf({ sent: 10_000_000, received: 10_000_000, mailManager: true })
    const bill = sesBill(SES_WAYS.PRO, usage)
    expect(amountOf(bill, SES_LINE_IDS.SENT)).toBe(2_200)
    expect(amountOf(bill, SES_LINE_IDS.RECEIVED)).toBe(2_200)
  })

  test('receiving without Mail Manager costs the same on every plan', () => {
    const usage = usageOf({ received: 100_000, receivedKilobytes: 256 })
    for (const bill of sesBills(usage)) {
      expect(amountOf(bill, SES_LINE_IDS.RECEIVED)).toBe(10)
      expect(amountOf(bill, SES_LINE_IDS.PIECES)).toBe(9)
    }
  })

  test('the manager costs more alone than the step to Essentials', () => {
    const usage = usageOf({ sent: 100_000, deliverability: true })
    const [none, essentials] = sesBills(usage)
    expect(sesDollars(none.total)).toBe(17)
    expect(sesDollars(essentials.total)).toBe(16)
    expect(sesCheapest(sesBills(usage))).toBe(SES_WAYS.ESSENTIALS)
    expect(sesCheapest(sesBills(usageOf({ sent: 100_000 })))).toBe(SES_WAYS.NONE)
  })

  test('what a plan holds is free up to its number', () => {
    const usage = usageOf({
      sent: 1_000_000,
      tenants: 1_200,
      validations: 6_000,
      openEndpoints: 2,
      mailManager: true,
    })
    const amounts = (way: string) => {
      const bill = sesBill(way, usage)
      return [SES_LINE_IDS.TENANTS, SES_LINE_IDS.VALIDATION, SES_LINE_IDS.ENDPOINTS].map((id) =>
        amountOf(bill, id),
      )
    }
    expect(amounts(SES_WAYS.NONE)).toEqual([11, 60, 100])
    expect(amounts(SES_WAYS.ESSENTIALS)).toEqual([11, 60, 100])
    expect(amounts(SES_WAYS.PRO)).toEqual([11, 35, 100])
    expect(amounts(SES_WAYS.ENTERPRISE)).toEqual([1, 10, 50])
  })

  test('own addresses: a price for each, or a fee with a price that falls', () => {
    const usage = usageOf({ sent: 60_000_000, standardAddresses: 4, managedAddresses: true })
    const bill = sesBill(SES_WAYS.ESSENTIALS, usage)
    expect(amountOf(bill, SES_LINE_IDS.STANDARD)).toBe(99.8)
    expect(amountOf(bill, SES_LINE_IDS.MANAGED)).toBe(15 + 800 + 1_600 + 200)
    const pro = sesBill(SES_WAYS.PRO, usage)
    expect(amountOf(pro, SES_LINE_IDS.STANDARD)).toBe(99.8)
    expect(amountOf(pro, SES_LINE_IDS.MANAGED)).toBe(0)
  })

  test('the first year of an older account takes 3,000 charges off, without a plan only', () => {
    const small = usageOf({ sent: 2_000, received: 5_000, freeTier: true })
    expect(amountOf(sesBill(SES_WAYS.NONE, small), SES_LINE_IDS.FREE)).toBe(-0.3)
    expect(amountOf(sesBill(SES_WAYS.ESSENTIALS, small), SES_LINE_IDS.FREE)).toBeUndefined()
    const looked = usageOf({ sent: 1_500, deliverability: true, freeTier: true })
    expect(sesCents(sesBill(SES_WAYS.NONE, looked).total)).toBe(0)
  })

  test('nothing entered costs the fee of the plan and no more', () => {
    expect(sesBills(usageOf({})).map((bill: { total: number }) => bill.total)).toEqual([
      0, 0, 105, 500,
    ])
  })
})

describe('what a person types', () => {
  test('numbers as people write them', () => {
    expect(sesCountRead('100,000', 'sent')).toBe(100_000)
    expect(sesCountRead('100.000', 'sent')).toBe(100_000)
    expect(sesCountRead('1.500.000', 'sent')).toBe(1_500_000)
    expect(sesCountRead("1'500'000", 'sent')).toBe(1_500_000)
    expect(sesCountRead(' 250 000 ', 'sent')).toBe(250_000)
    expect(sesCountRead('250k', 'sent')).toBe(250_000)
    expect(sesCountRead('1.5M', 'sent')).toBe(1_500_000)
    expect(sesCountRead('1,5m', 'sent')).toBe(1_500_000)
    expect(sesCountRead('32.5', 'sentKilobytes')).toBe(32.5)
    expect(sesCountRead('1,500', 'sentKilobytes')).toBe(1_500)
  })

  test('anything else is no number, and is never taken for another one', () => {
    for (const text of ['', ' ', '-5', '1e9', '0x10', 'many', '1,5', '12,34,567', '1.5', '5 kb']) {
      expect(sesCountRead(text, 'sent')).toBeNull()
    }
    expect(sesCountRead('99999999999999', 'sent')).toBeNull()
    expect(sesCountRead('9'.repeat(5_000_000), 'sent')).toBeNull()
  })

  test('one field that cannot be read gives no bill', () => {
    expect(sesUsageOf({ ...SES_START_TEXTS, tenants: 'a few' }, SES_NO_SWITCHES)).toBeNull()
    const usage = sesUsageOf(SES_START_TEXTS, SES_NO_SWITCHES)
    expect(sesDollars(sesBill(SES_WAYS.NONE, usage).total)).toBe(10.38)
  })

  test('a year, a thousand emails and the place on the slider', () => {
    expect(sesYear(10.384)).toBe(124.56)
    expect(sesPerThousand(40.96, 250_000)).toBeCloseTo(0.16384, 6)
    expect(sesPerThousand(40.96, 0)).toBeNull()
    expect(SES_VOLUMES[sesVolumeStep(100_000)]).toBe(100_000)
    expect(SES_VOLUMES[sesVolumeStep(0)]).toBe(SES_VOLUMES[0])
    expect(sesVolumeStep(9_000_000_000)).toBe(SES_VOLUMES.length - 1)
  })
})

describe('what the same month costs on our cloud', () => {
  test('each price stands beside the plan that has it, also where another plan costs less by the year', () => {
    const shown = [100, 20_000, 50_000, 100_000, 200_000, 300_000, 500_000].map((sent) => [
      sesCloudPrice(sent),
      sesCloudLine(sent).split('. ')[0],
    ])
    expect(shown).toEqual([
      ['$0 a month', 'Our Free plan'],
      ['$20 a month', 'Our Starter plan, or $15 a month when you pay for a year'],
      ['$35 a month', 'Our Starter plan, or $30 a month when you pay for a year'],
      ['$60 a month', 'Our Pro plan, or $40 a month when you pay for a year'],
      ['$110 a month', 'Our Starter plan, or $100 a month on Pro when you pay for a year'],
      ['$160 a month', 'Our Starter plan, or $120 a month on Max when you pay for a year'],
      ['$200 a month', 'Our Max plan, or $120 a month when you pay for a year'],
    ])
  })
})
