import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { buildTelegramLink } from '../config/site';
import { triggerHaptic } from '../utils/haptics';

export interface OrderContext {
  title: string;
  summary: string;
  defaultComment?: string;
}

interface QuickOrderModalProps {
  context: OrderContext | null;
  onClose: () => void;
  onCopyTelegramText: (messageText: string) => void;
}

export const QuickOrderModal: React.FC<QuickOrderModalProps> = ({
  context,
  onClose,
  onCopyTelegramText,
}) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!context) return;
    setComment(context.defaultComment ?? '');
    setError('');
    setSubmitted(false);
  }, [context]);

  useEffect(() => {
    if (!context) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [context, onClose]);

  if (!context) return null;

  const formattedTelegramMessage = [
    `Заявка SÓLACE ATELIER (${context.title})`,
    `Выбор: ${context.summary}`,
    `Имя: ${name.trim() || 'Не указано'}`,
    `Контакт: ${contact.trim() || 'Не указан'}`,
    comment.trim() ? `Комментарий: ${comment.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      triggerHaptic('heavy');
      setError('Укажите имя (минимум 2 символа).');
      return;
    }
    if (contact.trim().length < 4) {
      triggerHaptic('heavy');
      setError('Укажите номер телефона или @username в Telegram.');
      return;
    }
    setError('');
    triggerHaptic('success');
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={context.title}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#141413]/72 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-enter w-full max-w-lg rounded-[2px] bg-[#FAF9F7] text-[#141413] border border-[#E4E2DC] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#E4E2DC] px-6 py-5">
          <h2 className="font-serif text-2xl sm:text-3xl leading-none">{context.title}</h2>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onClose();
            }}
            aria-label="Закрыть форму заявки"
            className="pressable flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#E4E2DC] text-[#141413] hover:bg-[#141413] hover:text-[#FAF9F7] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 pb-safe">
          {submitted ? (
            <div className="py-2">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] bg-[#1F2E25] text-[#FAF9F7]">
                <Check className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-serif text-3xl text-[#141413]">Заявка сформирована</h3>
              <p className="mt-2 text-sm text-[#63615C] leading-relaxed">
                Текст обращения подготовлен. Перейдите в Telegram, чтобы сразу отправить его
                консьержу ателье.
              </p>

              <div className="mt-4 border border-[#E4E2DC] bg-[#F2F1ED] p-4 text-xs text-[#141413] whitespace-pre-line rounded-[2px]">
                {formattedTelegramMessage}
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href={buildTelegramLink(formattedTelegramMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    triggerHaptic('medium');
                    onCopyTelegramText(formattedTelegramMessage);
                  }}
                  className="pressable min-h-[48px] inline-flex items-center justify-center rounded-[2px] bg-[#1F2E25] px-6 text-sm font-medium text-[#FAF9F7] hover:bg-[#141413]"
                >
                  Продолжить в Telegram
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] text-xs text-[#63615C] hover:text-[#141413] cursor-pointer"
                >
                  Вернуться на витрину
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="border border-[#E4E2DC] bg-[#F2F1ED] px-4 py-3 text-xs sm:text-sm text-[#141413] rounded-[2px]">
                <span className="block text-[11px] text-[#63615C]">Выбранная позиция</span>
                <span className="font-medium">{context.summary}</span>
              </div>

              <div>
                <label htmlFor="order-name" className="block text-xs text-[#63615C] mb-1.5">
                  Имя
                </label>
                <input
                  id="order-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Анна"
                  required
                  className="w-full min-h-[46px] rounded-[2px] bg-[#FAF9F7] border border-[#E4E2DC] px-3.5 text-sm text-[#141413] placeholder:text-[#63615C]/55 focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div>
                <label htmlFor="order-contact" className="block text-xs text-[#63615C] mb-1.5">
                  Телефон или @username в Telegram
                </label>
                <input
                  id="order-contact"
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="+7 (999) 000-00-00 или @username"
                  required
                  className="w-full min-h-[46px] rounded-[2px] bg-[#FAF9F7] border border-[#E4E2DC] px-3.5 text-sm text-[#141413] placeholder:text-[#63615C]/55 focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div>
                <label htmlFor="order-comment" className="block text-xs text-[#63615C] mb-1.5">
                  Комментарий (город доставки, желаемый оттенок)
                </label>
                <textarea
                  id="order-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Город доставки или уточнения по ткани"
                  className="w-full rounded-[2px] bg-[#FAF9F7] border border-[#E4E2DC] p-3.5 text-sm text-[#141413] placeholder:text-[#63615C]/55 focus:outline-none focus:border-[#141413] resize-none"
                />
              </div>

              {error && (
                <p className="border-l-2 border-[#141413] bg-[#F2F1ED] px-3.5 py-2 text-xs text-[#141413]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="pressable w-full min-h-[48px] rounded-[2px] bg-[#1F2E25] px-6 text-sm font-medium text-[#FAF9F7] hover:bg-[#141413] cursor-pointer"
              >
                Отправить заявку
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
