// Sem dependências de servidor: importável também por componentes client.
/**
 * Texto de reserva de cada notificação ao cliente. Usado quando o negócio ligou o
 * toggle mas deixou a mensagem em branco — sem isso o envio real saía VAZIO (a
 * Uazapi recusa) enquanto o botão "enviar teste" funcionava, porque o teste já
 * tinha esse fallback. Fonte única: o app/actions/whatsapp.ts também lê daqui.
 */
export const DEFAULT_NOTIFICATION_MESSAGES = {
  createMessage: 'Olá {{nome_cliente}}! Seu agendamento foi confirmado para {{data}} às {{hora}}. Serviço: {{servico}}. Até breve!',
  pendingMessage: 'Olá {{nome_cliente}}! Recebemos seu pedido de {{servico}} para {{data}} às {{hora}}. Ele ainda precisa ser confirmado por {{empresa}} — assim que for, avisamos você por aqui.',
  cancelMessage: 'Olá {{nome_cliente}}, seu agendamento do dia {{data}} às {{hora}} foi cancelado. Entre em contato para reagendar.',
  confirmationMessage: 'Olá {{nome_cliente}}! Você tem {{servico}} em {{data}} às {{hora}}. Confirme sua presença: {{link_confirmacao}}',
  reminderMessage: 'Oi {{nome_cliente}}! Seu atendimento é daqui a poucas horas ({{hora}}). Te esperamos!',
  completedMessage: 'Olá {{nome_cliente}}, obrigado pela visita! Se puder, deixe sua avaliação: {{link_avaliacao}}',
} as const;
