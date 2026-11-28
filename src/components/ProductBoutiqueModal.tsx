import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, Check, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import {
  ATELIER_SWATCHES,
  ENGINEERING_SPECS,
  SWATCH_MAP,
  SofaProduct,
  SwatchId,
} from '../data/products';
import { buildTelegramLink, getFormattedPrice } from '../config/site';
import { triggerHaptic } from '../utils/haptics';

interface ProductBoutiqueModalProps {
  product: SofaProduct | null;
  initialSwatchId?: SwatchId;
  isInShortlist: boolean;
  onClose: () => void;
  onToggleShortlist: (productId: string, swatchId: SwatchId) => void;
  onUpdateShortlistSwatch: (productId: string, swatchId: SwatchId) => void;
  onQuickOrder: (product: SofaProduct, swatchId: SwatchId) => void;
  onCopyTelegramText: (messageText: string) => void;
}

export const ProductBoutiqueModal: React.FC<ProductBoutiqueModalProps> = ({
  product,
  initialSwatchId,
  isInShortlist,
  onClose,
  onToggleShortlist,
  onUpdateShortlistSwatch,
  onQuickOrder,
  onCopyTelegramText,
}) => {
  const [selectedSwatchId, setSelectedSwatchId] = useState<SwatchId>('moss');
  const [imageIndex, setImageIndex] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [doorwayWidthCm, setDoorwayWidthCm] = useState<number>(70);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!product) return;
    setSelectedSwatchId(initialSwatchId ?? product.defaultSwatchId);
    setImageIndex(0);
    setLightboxOpen(false);
  }, [product, initialSwatchId]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
        } else {
          onClose();
        }
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, lightboxOpen, onClose]);

  const activeImages = useMemo(() => {
    if (!product) return [];
    if (selectedSwatchId === product.defaultSwatchId) {
      return product.images;
    }
    return SWATCH_MAP[selectedSwatchId].gallery;
  }, [product, selectedSwatchId]);

  if (!product) return null;

  const activeSwatch = SWATCH_MAP[selectedSwatchId];
  const priceText = getFormattedPrice(product.priceUsd);
  const safeImageIndex = Math.min(imageIndex, Math.max(0, activeImages.length - 1));
  const currentPhoto = activeImages[safeImageIndex] ?? product.images[0];

  const clearanceCm = doorwayWidthCm - ENGINEERING_SPECS.maxBoxWidthCm;
  const fitsComfortably = clearanceCm >= 6;

  const handleSelectSwatch = (id: SwatchId) => {
    triggerHaptic('light');
    setSelectedSwatchId(id);
    setImageIndex(0);
    if (isInShortlist) {
      onUpdateShortlistSwatch(product.id, id);
    }
  };

  const stepPhoto = (dir: 1 | -1) => {
    triggerHaptic('tick');
    setImageIndex((prev) => (prev + dir + activeImages.length) % activeImages.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 34) return;
    stepPhoto(delta < 0 ? 1 : -1);
  };

  const telegramMessage = `Здравствуйте! Интересует диван SÓLACE ATELIER ${product.edition} «${product.name}», оттенок: ${activeSwatch.name}, цена: ${priceText}. Подскажите наличие и сроки доставки.`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Паспорт модели ${product.edition} ${product.name}`}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#141413]/72 backdrop-blur-[2px] sm:p-4 md:p-6"
      onClick={onClose}
    >
      <div
        className="animate-modal-enter relative flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-[2px] bg-[#FAF9F7] text-[#141413] border border-[#E4E2DC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Architectural header bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E4E2DC] px-5 py-4 sm:px-8">
          <div className="min-w-0">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#141413] truncate">
              <span className="mr-2.5 text-[#63615C]">{product.edition}</span>
              {product.name}
            </h2>
            <p className="mt-0.5 text-xs text-[#63615C] truncate">{product.subtitle}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(isInShortlist ? 'light' : 'medium');
                onToggleShortlist(product.id, selectedSwatchId);
              }}
              aria-label={isInShortlist ? 'Убрать из шорт-листа' : 'Сохранить в шорт-лист'}
              className={`pressable min-h-[42px] inline-flex items-center gap-2 rounded-[2px] px-3.5 text-xs font-medium border cursor-pointer ${
                isInShortlist
                  ? 'bg-[#1F2E25] text-[#FAF9F7] border-[#1F2E25]'
                  : 'bg-transparent text-[#141413] border-[#E4E2DC] hover:border-[#141413]'
              }`}
            >
              {isInShortlist ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              <span className="hidden sm:inline">
                {isInShortlist ? 'В шорт-листе' : 'В шорт-лист'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onClose();
              }}
              aria-label="Закрыть карточку товара"
              className="pressable flex h-[42px] w-[42px] items-center justify-center rounded-[2px] border border-[#E4E2DC] text-[#141413] hover:bg-[#141413] hover:text-[#FAF9F7] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto overscroll-contain p-5 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Left 6 cols: Gallery + Doorway checker */}
            <div className="lg:col-span-6 flex flex-col gap-3">
              <div
                className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-[#F2F1ED] border border-[#E4E2DC] select-none"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <img
                  src={currentPhoto}
                  alt={`${product.name} — ${activeSwatch.name}`}
                  className="h-full w-full object-cover"
                />

                {activeImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => stepPhoto(-1)}
                      aria-label="Предыдущее фото"
                      className="pressable absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-[2px] bg-[#FAF9F7]/90 text-[#141413] border border-[#141413]/15 hover:bg-[#141413] hover:text-[#FAF9F7] cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepPhoto(1)}
                      aria-label="Следующее фото"
                      className="pressable absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-[2px] bg-[#FAF9F7]/90 text-[#141413] border border-[#141413]/15 hover:bg-[#141413] hover:text-[#FAF9F7] cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setLightboxOpen(true);
                  }}
                  aria-label="Открыть фото на весь экран"
                  className="pressable absolute bottom-3 right-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] bg-[#141413]/82 px-3 text-xs text-[#FAF9F7] hover:bg-[#1F2E25] cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Увеличить</span>
                </button>

                <span className="absolute bottom-3 left-3 bg-[#FAF9F7]/90 px-2.5 py-1 text-[11px] text-[#141413] tabular-nums rounded-[2px]">
                  {safeImageIndex + 1} / {activeImages.length}
                </span>
              </div>

              {/* Thumbnail strip */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {activeImages.map((imgSrc, idx) => (
                  <button
                    key={imgSrc}
                    type="button"
                    onClick={() => {
                      triggerHaptic('tick');
                      setImageIndex(idx);
                    }}
                    className={`relative h-16 w-20 sm:h-18 sm:w-24 shrink-0 overflow-hidden rounded-[2px] border cursor-pointer ${
                      idx === safeImageIndex
                        ? 'border-[#141413]'
                        : 'border-[#E4E2DC] opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={`Миниатюра ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>

              {/* Doorway / Elevator Carry-In Checker */}
              <div className="mt-3 border border-[#E4E2DC] bg-[#F2F1ED] p-5 rounded-[2px]">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-[#141413]">
                    Проверить занос в квартиру
                  </span>
                  <span className="text-sm font-medium text-[#1F2E25] tabular-nums">
                    Проём {doorwayWidthCm} см
                  </span>
                </div>

                <label htmlFor="doorway-width-slider" className="sr-only">
                  Ширина дверного проёма или лифта в сантиметрах
                </label>
                <input
                  id="doorway-width-slider"
                  type="range"
                  min={50}
                  max={120}
                  value={doorwayWidthCm}
                  onChange={(e) => {
                    triggerHaptic('tick');
                    setDoorwayWidthCm(Number(e.target.value));
                  }}
                  className="monograph-range mt-2 w-full"
                />

                <div className="flex justify-between text-[11px] text-[#63615C] tabular-nums">
                  <span>50 см</span>
                  <span>80 см (лифт)</span>
                  <span>120 см</span>
                </div>

                <p className="mt-3 pt-3 border-t border-[#E4E2DC] text-xs sm:text-sm text-[#141413] leading-relaxed tabular-nums">
                  {fitsComfortably ? (
                    <>
                      Свободный занос с запасом <strong>+{clearanceCm} см</strong> — максимальная
                      ширина коробки 39 см. Разбор дверей и грузовой лифт не нужны.
                    </>
                  ) : (
                    <>
                      Проходит с запасом <strong>+{clearanceCm} см</strong> — коробка 39 см пройдёт
                      аккуратно по прямой.
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Right 6 cols: Price, 5 Swatches, CTAs, Engineering Passport */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              {/* Price */}
              <div className="flex items-end justify-between gap-4 pb-5 border-b border-[#E4E2DC]">
                <div>
                  <div className="text-2xl sm:text-3xl font-medium text-[#141413] tabular-nums">
                    {priceText}
                  </div>
                  <p className="mt-1 text-xs text-[#63615C]">
                    Полный угловой комплекс 266 × 266 см в двух коробках
                  </p>
                </div>
                <div className="text-right text-xs text-[#63615C] tabular-nums">
                  <div>Посадка {ENGINEERING_SPECS.seatHeight}</div>
                  <div>{ENGINEERING_SPECS.foamDensity} HR</div>
                </div>
              </div>

              {/* 5 Atelier Swatches Switcher */}
              <div>
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="text-[#63615C]">Оттенок обивки</span>
                  <span className="font-medium text-[#141413]">{activeSwatch.name}</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {ATELIER_SWATCHES.map((swatch) => {
                    const selected = swatch.id === selectedSwatchId;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => handleSelectSwatch(swatch.id)}
                        className={`pressable flex flex-col items-center gap-1.5 rounded-[2px] py-2.5 px-1 border cursor-pointer ${
                          selected
                            ? 'bg-[#F2F1ED] border-[#141413] text-[#141413]'
                            : 'bg-transparent border-[#E4E2DC] text-[#63615C] hover:border-[#141413]/45'
                        }`}
                      >
                        <span
                          className="h-6 w-6 rounded-full border border-black/15 flex items-center justify-center"
                          style={{ backgroundColor: swatch.hex }}
                        >
                          {selected && (
                            <Check
                              className={`h-3.5 w-3.5 ${
                                swatch.tone === 'light' ? 'text-[#141413]' : 'text-[#FAF9F7]'
                              }`}
                            />
                          )}
                        </span>
                        <span className="text-[11px] truncate max-w-full">{swatch.shortName}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs sm:text-sm text-[#63615C] leading-relaxed">
                  {product.accentNote}
                </p>
              </div>

              {/* Two primary CTAs — Direct <a> for Telegram prevents iOS Safari popup blocking */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('medium');
                    onQuickOrder(product, selectedSwatchId);
                  }}
                  className="pressable min-h-[48px] inline-flex items-center justify-center rounded-[2px] bg-[#1F2E25] px-5 text-sm font-medium text-[#FAF9F7] hover:bg-[#141413] cursor-pointer"
                >
                  Оформить быструю заявку
                </button>

                <a
                  href={buildTelegramLink(telegramMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    triggerHaptic('medium');
                    onCopyTelegramText(telegramMessage);
                  }}
                  className="pressable min-h-[48px] inline-flex items-center justify-center rounded-[2px] border border-[#141413] bg-transparent px-5 text-sm font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF9F7]"
                >
                  Написать в Telegram
                </a>
              </div>

              {/* Engineering Passport */}
              <div className="border-t border-[#E4E2DC] pt-5">
                <h3 className="font-serif text-2xl text-[#141413]">Технические характеристики</h3>
                <dl className="mt-3 divide-y divide-[#E4E2DC] text-xs sm:text-sm">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#63615C]">Габариты в разложенном виде</dt>
                    <dd className="text-right text-[#141413] tabular-nums">
                      {ENGINEERING_SPECS.unfoldedDimensions}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#63615C]">Высота посадки</dt>
                    <dd className="text-right text-[#141413] tabular-nums">
                      {ENGINEERING_SPECS.seatHeight} (серия {ENGINEERING_SPECS.seatHeightRange})
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#63615C]">Конструкция</dt>
                    <dd className="text-right text-[#141413]">100% Frameless All-Foam</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#63615C]">Пена и жёсткость</dt>
                    <dd className="text-right text-[#141413] tabular-nums">
                      {ENGINEERING_SPECS.foamDensity}, {ENGINEERING_SPECS.foamIld}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#63615C]">Допустимая нагрузка</dt>
                    <dd className="text-right text-[#141413] tabular-nums">
                      {ENGINEERING_SPECS.maxLoad}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#63615C]">Упаковка (2 коробки)</dt>
                    <dd className="text-right text-[#141413] tabular-nums">
                      109×37×37 и 112×39×39 см
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#63615C]">Восстановление формы</dt>
                    <dd className="text-right text-[#141413] tabular-nums">
                      5 мин старт, 24 ч (&gt;98%)
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-xs text-[#63615C]">
                  Сертификация: {ENGINEERING_SPECS.certifications.join(', ')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#141413]/94 p-4"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Закрыть полноэкранный просмотр"
            className="pressable absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/25 text-[#FAF9F7] hover:bg-white/15 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={currentPhoto}
            alt={`${product.name} — полноразмерный кадр`}
            className="max-h-[90vh] max-w-[94vw] rounded-[2px] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
