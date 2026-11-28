import React, { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import { ShortlistEntry } from '../hooks/useShortlist';
import { SOFA_PRODUCTS, SWATCH_MAP, SofaProduct } from '../data/products';
import {
  buildTelegramLink,
  calculatePriceRub,
  formatPriceRub,
  getFormattedPrice,
} from '../config/site';
import { triggerHaptic } from '../utils/haptics';

interface ShortlistDrawerProps {
  open: boolean;
  items: ShortlistEntry[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
  onSelectProduct: (product: SofaProduct) => void;
  onCopyTelegramText: (messageText: string) => void;
  onRequestConsultation: () => void;
}

export const ShortlistDrawer: React.FC<ShortlistDrawerProps> = ({
  open,
  items,
  onClose,
  onRemove,
  onClear,
  onSelectProduct,
  onCopyTelegramText,
  onRequestConsultation,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const resolved = items
    .map((entry) => {
      const product = SOFA_PRODUCTS.find((p) => p.id === entry.productId);
      if (!product) return null;
      const swatch = SWATCH_MAP[entry.swatchId] ?? SWATCH_MAP[product.defaultSwatchId];
      return { entry, product, swatch };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);

  const totalRub = resolved.reduce((sum, item) => sum + calculatePriceRub(item.product.priceUsd), 0);

  const shortlistTelegramMessage = (() => {
    const lines = resolved.map(
      (item, idx) =>
        `${idx + 1}. ${item.product.edition} «${item.product.name}» (${item.swatch.name}) — ${getFormattedPrice(
          item.product.priceUsd
        )}`
    );
    return `Здравствуйте! Мой шорт-лист в SÓLACE ATELIER:\n${lines.join('\n')}\nИтого: ${formatPriceRub(
      totalRub
    )}. Подскажите наличие и условия доставки.`;
  })();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ваш шорт-лист"
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/68 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="animate-drawer-right flex h-full w-full max-w-md flex-col bg-[#FAF9F7] text-[#141413] border-l border-[#E4E2DC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#E4E2DC] px-6 py-5">
          <h2 className="font-serif text-3xl leading-none">
            Шорт-лист ({resolved.length})
          </h2>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onClose();
            }}
            aria-label="Закрыть шорт-лист"
            className="pressable flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#E4E2DC] text-[#141413] hover:bg-[#141413] hover:text-[#FAF9F7] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#E4E2DC] px-6">
          {resolved.length === 0 ? (
            <div className="flex h-full flex-col items-start justify-center py-16">
              <h3 className="font-serif text-2xl text-[#141413]">Список избранного пуст</h3>
              <p className="mt-2 text-sm text-[#63615C] leading-relaxed">
                Отмечайте модели в коллекции, чтобы сравнить оттенки и отправить готовую подборку в
                Telegram.
              </p>
              <a
                href="#catalog"
                onClick={onClose}
                className="pressable mt-6 min-h-[44px] inline-flex items-center justify-center rounded-[2px] bg-[#141413] px-5 text-sm font-medium text-[#FAF9F7] hover:bg-[#1F2E25]"
              >
                Перейти к коллекции
              </a>
            </div>
          ) : (
            resolved.map(({ product, swatch }) => (
              <div key={product.id} className="flex gap-4 py-5">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    onClose();
                    onSelectProduct(product);
                  }}
                  className="h-20 w-24 shrink-0 overflow-hidden rounded-[2px] bg-[#F2F1ED] border border-[#E4E2DC] cursor-pointer"
                >
                  <img
                    src={
                      swatch.id === product.defaultSwatchId ? product.images[0] : swatch.gallery[0]
                    }
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </button>

                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#63615C] tabular-nums">{product.edition}</div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProduct(product);
                        }}
                        className="font-serif text-xl text-left text-[#141413] hover:text-[#1F2E25] truncate block max-w-full cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        onRemove(product.id);
                      }}
                      aria-label={`Удалить ${product.name} из шорт-листа`}
                      className="pressable flex h-8 w-8 items-center justify-center rounded-[2px] text-[#63615C] hover:text-[#141413] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-[#63615C] truncate">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span className="truncate">{swatch.name}</span>
                    </div>
                    <span className="text-sm font-medium text-[#141413] tabular-nums shrink-0">
                      {getFormattedPrice(product.priceUsd)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer actions */}
        {resolved.length > 0 && (
          <div className="border-t border-[#E4E2DC] bg-[#F2F1ED] p-6 pb-safe space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-[#63615C]">Итого по подборке</span>
              <span className="text-xl font-medium text-[#141413] tabular-nums">
                {formatPriceRub(totalRub)}
              </span>
            </div>

            <a
              href={buildTelegramLink(shortlistTelegramMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                triggerHaptic('medium');
                onCopyTelegramText(shortlistTelegramMessage);
              }}
              className="pressable w-full min-h-[48px] inline-flex items-center justify-center rounded-[2px] bg-[#1F2E25] px-5 text-sm font-medium text-[#FAF9F7] hover:bg-[#141413]"
            >
              Отправить подборку в Telegram
            </a>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onClose();
                onRequestConsultation();
              }}
              className="pressable w-full min-h-[46px] inline-flex items-center justify-center rounded-[2px] border border-[#141413] bg-transparent px-5 text-sm font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF9F7] cursor-pointer"
            >
              Запросить консультацию по подборке
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onClear();
              }}
              className="w-full py-1 text-xs text-[#63615C] hover:text-[#141413] cursor-pointer"
            >
              Очистить шорт-лист
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
