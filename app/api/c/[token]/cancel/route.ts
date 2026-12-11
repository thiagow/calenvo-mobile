export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { cancelByToken } from '@/lib/confirmation-service';
import { checkRateLimit } from '@/lib/rate-limit';
import { hashConfirmationToken, isValidTokenShape } from '@/lib/confirmation-token';
import { getClientIp } from '@/lib/client-ip';

const MAX_REASON_LENGTH = 280;

// Contrato com a página /c/[token]: TODA resposta é JSON `{ ok, error?, view? }`.
export async function POST(request: NextRequest, { params }: { params: { token: string } }) {
  const { token } = params;

  if (!isValidTokenShape(token)) {
    return NextResponse.json({ ok: false, error: 'Link inválido' }, { status: 404 });
  }

  try {
    const tokenKey = hashConfirmationToken(token).slice(0, 16);
    const [ipRate, tokenRate] = await Promise.all([
      checkRateLimit(`confirm-act:ip:${getClientIp(request)}`, { tier: 'public', failClosed: false }),
      checkRateLimit(`confirm-act:tok:${tokenKey}`, { tier: 'public', failClosed: false }),
    ]);
    if (!ipRate.success || !tokenRate.success) {
      return NextResponse.json({ ok: false, error: 'Muitas tentativas. Tente novamente em instantes.' }, { status: 429 });
    }

    let reason = '';
    try {
      const body = await request.json();
      if (typeof body?.reason === 'string') reason = body.reason.slice(0, MAX_REASON_LENGTH);
    } catch {
      // corpo ausente/inválido — cancela sem motivo, não é bloqueante
    }

    const result = await cancelByToken(token, reason);
    return NextResponse.json(result);
  } catch (error) {
    console.error('[api/c/cancel] Erro ao cancelar agendamento:', { tokenPrefix: token.slice(0, 8), error });
    return NextResponse.json(
      { ok: false, error: 'Tivemos um problema ao cancelar. Tente novamente em instantes.' },
      { status: 500 }
    );
  }
}
