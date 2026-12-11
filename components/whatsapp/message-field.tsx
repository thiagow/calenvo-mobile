'use client';

import { forwardRef, useId, useImperativeHandle, useRef, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { toast } from 'sonner';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { EmojiPicker } from '@/components/whatsapp/emoji-picker';
import { insertAtCursor } from '@/lib/insert-at-cursor';
import { cn } from '@/lib/utils';

export interface MessageFieldHandle {
  /** Insere no ponto do cursor (variáveis, emojis). `focus` devolve o foco ao texto. */
  insert: (text: string, options?: { focus?: boolean }) => void;
}

type NativeProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange' | 'maxLength'>;

interface MessageFieldProps extends NativeProps {
  value: string;
  onValueChange: (value: string) => void;
  maxLength: number;
  label?: ReactNode;
  /** Ação ao lado do rótulo (ex.: lista de variáveis). */
  actions?: ReactNode;
}

export const MessageField = forwardRef<MessageFieldHandle, MessageFieldProps>(function MessageField(
  { value, onValueChange, maxLength, label = 'Mensagem', actions, id, disabled, className, ...textareaProps },
  ref
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insert: MessageFieldHandle['insert'] = (text, options) => {
    const el = textareaRef.current;
    const result = insertAtCursor(value, text, el?.selectionStart ?? value.length, el?.selectionEnd ?? value.length, maxLength);
    if (!result) {
      toast.error(`A mensagem pode ter no máximo ${maxLength} caracteres`);
      return;
    }
    onValueChange(result.value);
    requestAnimationFrame(() => {
      // Sem focus() o cursor ainda avança, e o teclado do celular não abre a cada emoji.
      if (options?.focus) el?.focus();
      el?.setSelectionRange(result.cursor, result.cursor);
    });
  };

  useImperativeHandle(ref, () => ({ insert }));

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <Label htmlFor={fieldId}>{label}</Label>
        {actions}
      </div>
      <Textarea
        {...textareaProps}
        id={fieldId}
        ref={textareaRef}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        maxLength={maxLength}
        disabled={disabled}
        className={className}
      />
      <div className="flex items-center justify-between gap-2">
        <EmojiPicker onSelect={(emoji) => insert(emoji)} disabled={disabled} />
        <span className={cn('text-xs tabular-nums', value.length > maxLength * 0.9 ? 'text-amber-600' : 'text-muted-foreground')}>
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  );
});
