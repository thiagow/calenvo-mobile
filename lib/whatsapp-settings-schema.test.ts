import { describe, it, expect } from 'vitest'
import { DEFAULT_NOTIFICATION_MESSAGES, NOTIFICATION_MESSAGE_LIMITS } from './whatsapp-default-messages'
import { WhatsAppSettingsSchema } from './whatsapp-settings-schema'

const base = {
  enabled: true,
  notifyOnCreate: true,
  createDelayMinutes: 0,
  notifyOnCancel: true,
  cancelDelayMinutes: 0,
  notifyProfessionalOnCancel: false,
  notifyProfessionalOnBooking: false,
  notifyConfirmation: false,
  confirmationDays: 1,
  notifyReminder: false,
  reminderHours: 2,
  notifyOnCompleted: false,
}

describe('WhatsAppSettingsSchema', () => {
  // Regressão: o servidor limitava estas três em 120 caracteres.
  it.each(['createMessage', 'cancelMessage', 'reminderMessage'] as const)('%s aceita 300 caracteres com emojis', (field) => {
    expect(WhatsAppSettingsSchema.safeParse({ ...base, [field]: '😊'.repeat(150) }).success).toBe(true)
  })

  it('acima do limite é recusada com mensagem em português', () => {
    const result = WhatsAppSettingsSchema.safeParse({ ...base, createMessage: 'a'.repeat(501) })
    expect(result.success).toBe(false)
    expect(result.error?.errors[0].message).toBe('Confirmação de agendamento: use no máximo 500 caracteres')
  })

  it('os textos padrão cabem nos limites', () => {
    for (const [field, text] of Object.entries(DEFAULT_NOTIFICATION_MESSAGES)) {
      expect(text.length).toBeLessThanOrEqual(NOTIFICATION_MESSAGE_LIMITS[field as keyof typeof NOTIFICATION_MESSAGE_LIMITS])
    }
  })
})
