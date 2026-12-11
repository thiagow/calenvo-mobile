export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { confirmByToken } from '@/lib/confirmation-service';
import { checkRateLimit } from '@/lib/rate-limit';
import { hashConfirmationToken, isValidTokenShape } from '@/lib/confirmation-token';
import { getClientIp } from '@/lib/client-ip';

// Contrato com a página /c/[token]: TODA resposta é JSON `{ ok, error?, view? }`.
// Uma resposta sem body (exceção não tratada) aparece para o cliente como erro de conexão.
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

    const result = await confirmByToken(token);
    return NextResponse.json(result);
  } catch (error) {
    console.error('[api/c/confirm] Erro ao confirmar agendamento:', { tokenPrefix: token.slice(0, 8), error });
    return NextResponse.json(
      { ok: false, error: 'Tivemos um problema ao confirmar. Tente novamente em instantes.' },
      { status: 500 }
    );
  }
}
