import { describe, it, expect } from 'vitest'
import { planIncludesFinance } from './plan-features'
import { PLAN_LIMITS } from './plan-limits'
import { PLAN_CONFIGS } from './types'
import pt from '../messages/pt.json'

describe('planos', () => {
  it('Financeiro vem no PRO e no Avançado', () => {
    expect(planIncludesFinance('PRO')).toBe(true)
    expect(planIncludesFinance('BUSINESS')).toBe(true)
    expect(planIncludesFinance('BASICO')).toBe(false)
    expect(planIncludesFinance(null)).toBe(false)
  })

  it('o limite anunciado é o limite aplicado', () => {
    for (const plan of ['BASICO', 'PRO', 'BUSINESS'] as const) {
      expect(PLAN_CONFIGS[plan].userLimit).toBe(PLAN_LIMITS[plan].maxProfessionals)
    }
  })

  it('preços em reais, com o anual 20% menor', () => {
    expect([PLAN_CONFIGS.BASICO.priceMonthly, PLAN_CONFIGS.PRO.priceMonthly, PLAN_CONFIGS.BUSINESS.priceMonthly]).toEqual([59.9, 129.9, 249.9])
    for (const plan of Object.values(PLAN_CONFIGS)) expect(plan.priceAnnual).toBeCloseTo(plan.priceMonthly * 0.8, 2)
  })

  it('a página pública lista os mesmos recursos que o painel', () => {
    const pricing = JSON.stringify(pt)
    for (const plan of Object.values(PLAN_CONFIGS)) {
      for (const feature of plan.features) expect(pricing).toContain(feature)
    }
  })
})
