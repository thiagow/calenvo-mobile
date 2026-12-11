// Puro e sem dependências de servidor: importável por componentes client.

const PLANS_WITH_FINANCE: readonly string[] = ['PRO', 'BUSINESS']

/** O Módulo Financeiro faz parte do PRO e do Avançado; no Básico, só por liberação do admin ou add-on. */
export function planIncludesFinance(planType: string | null | undefined): boolean {
  return Boolean(planType) && PLANS_WITH_FINANCE.includes(planType as string)
}
