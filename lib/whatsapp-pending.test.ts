import { describe, it, expect, vi, beforeEach } from 'vitest'

const { findUnique, updateMany, sendText } = vi.hoisted(() => ({
  findUnique: vi.fn(),
  updateMany: vi.fn(),
  sendText: vi.fn(async () => ({})),
}))

vi.mock('./db', () => ({
  prisma: {
    whatsAppConfig: { findUnique },
    businessConfig: { findUnique: vi.fn(async () => ({ timezone: 'America/Sao_Paulo' })) },
    appointment: { updateMany },
  },
}))
vi.mock('./crypto', () => ({ decryptSecret: (v: string) => `dec:${v}` }))
vi.mock('./uazapi', () => ({ sendText }))

import { WhatsAppTriggerService } from './whatsapp-trigger'

const config = {
  enabled: true,
  isConnected: true,
  apiKey: 'enc',
  notifyOnCreate: true,
  createMessage: 'CONFIRMADO {{nome_cliente}}',
  pendingMessage: null as string | null,
}

const appointment = () =>
  ({
    id: 'a1',
    userId: 'u1',
    date: new Date('2026-10-10T14:00:00'),
    client: { name: 'Maria', phone: '62999999999' },
    user: { businessName: 'Studio' },
  }) as never

const sentTexts = () => (sendText.mock.calls as unknown as string[][]).map((c) => c[2])

beforeEach(() => {
  findUnique.mockReset()
  updateMany.mockReset()
  sendText.mockClear()
})

describe('onAppointmentPendingConfirmation', () => {
  it('envia o aviso de pendência padrão, sem dizer que foi confirmado', async () => {
    findUnique.mockResolvedValue(config)
    await WhatsAppTriggerService.onAppointmentPendingConfirmation(appointment(), 'Corte')
    expect(sendText).toHaveBeenCalledTimes(1)
    const [text] = sentTexts()
    expect(text).toContain('Maria')
    expect(text).toContain('Corte')
    expect(text).toContain('Studio')
    expect(text).toMatch(/confirmad/i)
    expect(text).not.toMatch(/foi confirmado/i)
  })

  it('usa a mensagem personalizada quando existe', async () => {
    findUnique.mockResolvedValue({ ...config, pendingMessage: 'Aguarde, {{nome_cliente}}' })
    await WhatsAppTriggerService.onAppointmentPendingConfirmation(appointment(), 'Corte')
    expect(sentTexts()).toEqual(['Aguarde, Maria'])
  })

  it('mensagem em branco cai no padrão (nunca envia vazio)', async () => {
    findUnique.mockResolvedValue({ ...config, pendingMessage: '' })
    await WhatsAppTriggerService.onAppointmentPendingConfirmation(appointment(), 'Corte')
    expect(sentTexts()[0].trim().length).toBeGreaterThan(20)
  })

  it('respeita o toggle de criação e o estado da conexão', async () => {
    findUnique.mockResolvedValue({ ...config, notifyOnCreate: false })
    await WhatsAppTriggerService.onAppointmentPendingConfirmation(appointment())
    findUnique.mockResolvedValue({ ...config, isConnected: false })
    await WhatsAppTriggerService.onAppointmentPendingConfirmation(appointment())
    expect(sendText).not.toHaveBeenCalled()
  })
})

describe('onAppointmentConfirmedAfterReview', () => {
  it('consome o marcador e envia a confirmação quando havia pendência', async () => {
    updateMany.mockResolvedValue({ count: 1 })
    findUnique.mockResolvedValue(config)
    await WhatsAppTriggerService.onAppointmentConfirmedAfterReview(appointment(), 'Corte')
    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'a1', awaitingConfirmationNotice: true },
      data: { awaitingConfirmationNotice: false },
    })
    expect(sentTexts()).toEqual(['CONFIRMADO Maria'])
  })

  it('não envia nada se não havia pendência (agendamento criado no dashboard ou já avisado)', async () => {
    updateMany.mockResolvedValue({ count: 0 })
    findUnique.mockResolvedValue(config)
    await WhatsAppTriggerService.onAppointmentConfirmedAfterReview(appointment(), 'Corte')
    expect(sendText).not.toHaveBeenCalled()
    expect(findUnique).not.toHaveBeenCalled()
  })

  it('duas confirmações concorrentes enviam uma só mensagem', async () => {
    updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 })
    findUnique.mockResolvedValue(config)
    await Promise.all([
      WhatsAppTriggerService.onAppointmentConfirmedAfterReview(appointment(), 'Corte'),
      WhatsAppTriggerService.onAppointmentConfirmedAfterReview(appointment(), 'Corte'),
    ])
    expect(sendText).toHaveBeenCalledTimes(1)
  })

  it('erro ao consumir o marcador não propaga (não quebra a confirmação do dono)', async () => {
    updateMany.mockRejectedValue(new Error('db down'))
    await expect(
      WhatsAppTriggerService.onAppointmentConfirmedAfterReview(appointment(), 'Corte')
    ).resolves.toBeUndefined()
    expect(sendText).not.toHaveBeenCalled()
  })
})
