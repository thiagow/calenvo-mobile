import { z } from 'zod'
import { NOTIFICATION_MESSAGE_LIMITS } from '@/lib/whatsapp-default-messages'

const message = (field: keyof typeof NOTIFICATION_MESSAGE_LIMITS, label: string) =>
  z
    .string()
    .max(NOTIFICATION_MESSAGE_LIMITS[field], `${label}: use no máximo ${NOTIFICATION_MESSAGE_LIMITS[field]} caracteres`)
    .optional()

/** Validação das configurações de notificação por WhatsApp. */
export const WhatsAppSettingsSchema = z.object({
  enabled: z.boolean(),
  notifyOnCreate: z.boolean(),
  createDelayMinutes: z.number().min(0),
  createMessage: message('createMessage', 'Confirmação de agendamento'),
  pendingMessage: message('pendingMessage', 'Aguardando confirmação'),
  notifyOnCancel: z.boolean(),
  cancelDelayMinutes: z.number().min(0),
  cancelMessage: message('cancelMessage', 'Cancelamento'),
  notifyProfessionalOnCancel: z.boolean(),
  professionalCancelMessage: message('professionalCancelMessage', 'Aviso de cancelamento ao profissional'),
  notifyProfessionalOnBooking: z.boolean(),
  professionalBookingMessage: message('professionalBookingMessage', 'Aviso de novo agendamento ao profissional'),
  notifyConfirmation: z.boolean(),
  confirmationDays: z.number().min(0),
  confirmationMessage: message('confirmationMessage', 'Confirmação de presença'),
  notifyReminder: z.boolean(),
  reminderHours: z.number().min(0),
  reminderMessage: message('reminderMessage', 'Lembrete'),
  notifyOnCompleted: z.boolean(),
  completedMessage: message('completedMessage', 'Solicitação de avaliação'),
  reviewLink: z.string().url('Link inválido').optional().or(z.literal('')),
})
