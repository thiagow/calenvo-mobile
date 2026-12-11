'use client';

import { Smile } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

/** Curadoria para negócios de serviço — sem dependência nem download em runtime. */
const EMOJI_GROUPS: { label: string; emojis: [string, string][] }[] = [
  {
    label: 'Saudações',
    emojis: [
      ['😊', 'sorriso'], ['😄', 'feliz'], ['😉', 'piscadela'], ['🥰', 'apaixonado'], ['😍', 'encantado'], ['🤩', 'animado'],
      ['😎', 'estiloso'], ['👋', 'aceno'], ['🙌', 'mãos para o alto'], ['👏', 'palmas'], ['🙏', 'obrigado'], ['🤝', 'aperto de mãos'],
      ['👍', 'joinha'], ['🫶', 'coração com as mãos'], ['🎉', 'festa'], ['🥳', 'comemoração'],
    ],
  },
  {
    label: 'Agenda e avisos',
    emojis: [
      ['📅', 'calendário'], ['🗓️', 'agenda'], ['⏰', 'despertador'], ['🕒', 'relógio'], ['⏳', 'ampulheta'], ['📍', 'local'],
      ['📌', 'alfinete'], ['📲', 'celular'], ['📞', 'telefone'], ['💬', 'mensagem'], ['🔔', 'sino'], ['📣', 'megafone'],
      ['✅', 'confirmado'], ['✔️', 'certo'], ['❌', 'cancelado'], ['⚠️', 'atenção'], ['❗', 'importante'], ['❓', 'pergunta'],
      ['👉', 'apontando para a direita'], ['👇', 'apontando para baixo'], ['🔗', 'link'], ['🚗', 'carro'],
    ],
  },
  {
    label: 'Beleza, saúde e bem-estar',
    emojis: [
      ['💇‍♀️', 'corte feminino'], ['💇‍♂️', 'corte masculino'], ['💈', 'barbearia'], ['✂️', 'tesoura'], ['🧔', 'barba'], ['💅', 'unhas'],
      ['💄', 'batom'], ['🪞', 'espelho'], ['🧖‍♀️', 'spa'], ['💆‍♀️', 'massagem'], ['🧴', 'creme'], ['🌿', 'natural'],
      ['🦷', 'dente'], ['🩺', 'consulta'], ['💊', 'remédio'], ['🍎', 'nutrição'], ['🏋️', 'treino'], ['🧘', 'meditação'], ['🐶', 'pet'],
    ],
  },
  {
    label: 'Destaques',
    emojis: [
      ['✨', 'brilho'], ['⭐', 'estrela'], ['🌟', 'estrela brilhante'], ['💫', 'cintilante'], ['🔥', 'fogo'], ['💎', 'diamante'],
      ['🎁', 'presente'], ['💰', 'dinheiro'], ['💳', 'cartão'], ['🌸', 'flor'], ['🌹', 'rosa'], ['☀️', 'sol'],
      ['❤️', 'coração vermelho'], ['💜', 'coração roxo'], ['💙', 'coração azul'], ['💚', 'coração verde'], ['🤍', 'coração branco'], ['💖', 'coração brilhante'],
    ],
  },
];

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  disabled?: boolean;
}

export function EmojiPicker({ onSelect, disabled }: EmojiPickerProps) {
  return (
    // modal: dentro de uma Sheet, sem isso a rolagem do popover fica travada.
    <Popover modal>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" type="button" disabled={disabled} className="h-9 gap-1.5 px-2">
          <Smile className="h-4 w-4" aria-hidden="true" />
          Emoji
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={8}
        className="max-h-72 w-[min(20rem,calc(100vw-1rem))] overflow-y-auto overscroll-contain p-3"
      >
        {EMOJI_GROUPS.map((group) => (
          <div key={group.label} role="group" aria-label={group.label} className="mb-2 last:mb-0">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{group.label}</p>
            <div className="grid grid-cols-7">
              {group.emojis.map(([emoji, name]) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => onSelect(emoji)}
                  aria-label={name}
                  title={name}
                  className="flex h-10 items-center justify-center rounded-md text-xl transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        ))}
      </PopoverContent>
    </Popover>
  );
}
