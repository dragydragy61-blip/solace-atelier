import React, { useCallback, useEffect, useState } from 'react';
import { AudioLines, Bookmark, Box, Check, Compass, Send, VolumeX } from 'lucide-react';
import {
  SITE_CONFIG,
  assetUrl,
  buildTelegramLink,
  calculatePriceRub,
  copyMessageForTelegram,
  formatPriceRub,
  getFormattedPrice,
} from './config/site';
import {
  ENGINEERING_SPECS,
  SOFA_PRODUCTS,
  SWATCH_MAP,
  SofaProduct,
  SwatchId,
} from './data/products';
import { useShortlist } from './hooks/useShortlist';
import { setTactileSoundEnabled, triggerHaptic } from './utils/haptics';
import { CatalogSection } from './components/CatalogSection';
import { InteractiveSofa3D } from './components/InteractiveSofa3D';
import { FabricLab } from './components/FabricLab';
import { ProductBoutiqueModal } from './components/ProductBoutiqueModal';
import { ShortlistDrawer } from './components/ShortlistDrawer';
import { OrderContext, QuickOrderModal } from './components/QuickOrderModal';

const DEFAULT_TELEGRAM_MSG =
  'Здравствуйте! Хочу подобрать бескаркасный диван SÓLACE ATELIER и уточнить сроки доставки.';
const PARTNER_TELEGRAM_MSG =
  'Здравствуйте! Интересуют партнёрские условия SÓLACE ATELIER для дизайнеров интерьеров и шоурумов.';

export const App: React.FC = () => {
  const {
    items: shortlistItems,
    isInShortlist,
    toggleShortlist,
    updateSwatchInShortlist,
    removeFromShortlist,
    clearShortlist,
  } = useShortlist();

  const [soundOn, setSoundOn] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<SofaProduct | null>(null);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [orderContext, setOrderContext] = useState<OrderContext | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = useCallback((text: string) => {
    setToastMessage(text);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === text ? null : curr));
    }, 3000);
  }, []);

  /**
   * Копирует текст обращения в буфер параллельно с переходом по ссылке <a>
   * (или синхронным window.open), не блокируя user-gesture в iOS Safari.
   */
  const copyTelegramMessageInBackground = useCallback(
    (messageText: string) => {
      void copyMessageForTelegram(messageText).then((copied) => {
        if (copied) {
          showToast('Текст обращения скопирован для Telegram');
        }
      });
    },
    [showToast]
  );

  /**
   * Синхронное открытие Telegram без какого-либо await перед window.open,
   * чтобы iOS Safari не блокировал переход как popup.
   */
  const handleOpenTelegramSync = useCallback(
    (messageText: string) => {
      const url = buildTelegramLink(messageText);
      window.open(url, '_blank', 'noopener,noreferrer');
      copyTelegramMessageInBackground(messageText);
    },
    [copyTelegramMessageInBackground]
  );

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setTactileSoundEnabled(next);
    triggerHaptic('light');
    showToast(next ? 'Тактильный звук включён' : 'Тактильный звук выключен');
  };

  const handleToggleShortlist = (productId: string, swatchId: SwatchId) => {
    const added = toggleShortlist(productId, swatchId);
    const model = SOFA_PRODUCTS.find((p) => p.id === productId);
    if (model) {
      showToast(
        added
          ? `${model.edition} «${model.name}» добавлен в шорт-лист`
          : `${model.edition} «${model.name}» удалён из шорт-листа`
      );
    }
  };

  const handleQuickOrderFromProduct = (product: SofaProduct, swatchId: SwatchId) => {
    const swatch = SWATCH_MAP[swatchId];
    setSelectedProduct(null);
    setOrderContext({
      title: 'Быстрая заявка на модель',
      summary: `${product.edition} «${product.name}», ${swatch.name}, ${getFormattedPrice(
        product.priceUsd
      )}`,
    });
  };

  const handleShortlistConsultation = () => {
    const resolved = shortlistItems
      .map((entry) => {
        const product = SOFA_PRODUCTS.find((p) => p.id === entry.productId);
        if (!product) return null;
        const swatch = SWATCH_MAP[entry.swatchId] ?? SWATCH_MAP[product.defaultSwatchId];
        return `${product.edition} «${product.name}» (${swatch.name})`;
      })
      .filter(Boolean);

    const totalRub = shortlistItems.reduce((sum, entry) => {
      const p = SOFA_PRODUCTS.find((item) => item.id === entry.productId);
      return sum + (p ? calculatePriceRub(p.priceUsd) : 0);
    }, 0);

    setOrderContext({
      title: 'Консультация по подборке',
      summary: `${resolved.join(', ')} — итого ${formatPriceRub(totalRub)}`,
    });
  };

  const selectedProductSavedEntry = selectedProduct
    ? shortlistItems.find((e) => e.productId === selectedProduct.id)
    : undefined;

  const baseRetailPrice = getFormattedPrice(SOFA_PRODUCTS[0].priceUsd);

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#141413] pb-18 md:pb-0">
      {/* Transparent-to-Alabaster Architectural Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-[background-color,color,border-color] duration-200 ${
          scrolled
            ? 'bg-[#FAF9F7]/95 backdrop-blur-md text-[#141413] border-b border-[#E4E2DC]'
            : 'bg-transparent text-[#FAF9F7] border-b border-white/15'
        }`}
      >
        <div className="mx-auto flex h-16 sm:h-18 max-w-[1400px] items-center justify-between px-5 sm:px-8">
          <a
            href="#top"
            onClick={() => triggerHaptic('light')}
            className="flex items-baseline gap-2"
          >
            <span className="font-serif text-xl sm:text-2xl tracking-[0.12em]">
              {SITE_CONFIG.brandName}
            </span>
            <span
              className={`text-[11px] tracking-[0.18em] ${
                scrolled ? 'text-[#63615C]' : 'text-[#FAF9F7]/75'
              }`}
            >
              {SITE_CONFIG.brandSubname}
            </span>
          </a>

          <nav aria-label="Основная навигация" className="hidden md:flex items-center gap-8 text-sm">
            <a
              href="#catalog"
              onClick={() => triggerHaptic('light')}
              className="opacity-80 hover:opacity-100 transition-opacity duration-150"
            >
              Коллекция
            </a>
            <a
              href="#anatomy-3d"
              onClick={() => triggerHaptic('light')}
              className="opacity-80 hover:opacity-100 transition-opacity duration-150"
            >
              Конструкция
            </a>
            <a
              href="#fabric-lab"
              onClick={() => triggerHaptic('light')}
              className="opacity-80 hover:opacity-100 transition-opacity duration-150"
            >
              Ткани
            </a>
            <a
              href="#partners"
              onClick={() => triggerHaptic('light')}
              className="opacity-80 hover:opacity-100 transition-opacity duration-150"
            >
              Партнёрам
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundOn}
              title={soundOn ? 'Выключить тактильный звук' : 'Включить тактильный звук'}
              className={`pressable flex h-10 w-10 items-center justify-center rounded-[2px] border cursor-pointer ${
                soundOn
                  ? 'bg-[#1F2E25] text-[#FAF9F7] border-[#1F2E25]'
                  : scrolled
                  ? 'border-[#E4E2DC] text-[#63615C] hover:border-[#141413] hover:text-[#141413]'
                  : 'border-white/25 text-[#FAF9F7]/85 hover:border-white/70'
              }`}
            >
              {soundOn ? <AudioLines className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setShortlistOpen(true);
              }}
              aria-label="Открыть шорт-лист"
              className={`pressable min-h-[40px] inline-flex items-center gap-2 rounded-[2px] border px-3 text-xs sm:text-sm cursor-pointer ${
                scrolled
                  ? 'border-[#E4E2DC] text-[#141413] hover:border-[#141413]'
                  : 'border-white/25 text-[#FAF9F7] hover:border-white/70'
              }`}
            >
              <Bookmark className="h-4 w-4" />
              <span className="hidden sm:inline">Шорт-лист</span>
              {shortlistItems.length > 0 && (
                <span className="tabular-nums font-medium">({shortlistItems.length})</span>
              )}
            </button>

            <a
              href={buildTelegramLink(DEFAULT_TELEGRAM_MSG)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                triggerHaptic('medium');
                copyTelegramMessageInBackground(DEFAULT_TELEGRAM_MSG);
              }}
              className={`pressable hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-[2px] px-4 text-xs sm:text-sm font-medium ${
                scrolled
                  ? 'bg-[#141413] text-[#FAF9F7] hover:bg-[#1F2E25]'
                  : 'bg-[#FAF9F7] text-[#141413] hover:bg-[#F2F1ED]'
              }`}
            >
              Telegram
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Full-Bleed Edge-to-Edge 100svh Cinema Hero */}
        <section className="relative min-h-[92svh] sm:min-h-[100svh] w-full overflow-hidden bg-[#141413] text-[#FAF9F7] flex flex-col justify-end">
          <video
            src={assetUrl('media/hero-cinema.mp4')}
            poster={assetUrl('media/video-still-lounge.webp')}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Delicate gradient ONLY at top (header legibility) and lower third (copy legibility) */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(20,20,19,0.52) 0%, rgba(20,20,19,0.06) 22%, rgba(20,20,19,0.28) 48%, rgba(20,20,19,0.86) 100%)',
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-8 pt-28 pb-0">
            <div className="max-w-4xl pb-10 sm:pb-12">
              <h1 className="font-serif text-4xl sm:text-6xl lg:text-[76px] text-[#FAF9F7] [text-shadow:0_2px_24px_rgba(20,20,19,0.36)]">
                Монолитные диваны без каркаса, доставляемые в двух коробках
              </h1>
              <p className="mt-5 max-w-xl text-sm sm:text-base text-[#FAF9F7]/85 leading-relaxed">
                Высокоэластичная беспылевая пена плотностью ≥35 кг/м³ в вельвете и шенилле Oeko-Tex
                100. Проходит в любой пассажирский лифт и принимает форму 266 × 266 см за 24 часа.
              </p>
            </div>

            {/* Strict Architectural Bottom Strip */}
            <div className="border-t border-white/20 py-5 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-5 sm:gap-7">
                <a
                  href="#catalog"
                  onClick={() => triggerHaptic('medium')}
                  className="pressable min-h-[46px] inline-flex items-center justify-center rounded-[2px] bg-[#FAF9F7] px-6 text-sm font-medium text-[#141413] hover:bg-[#F2F1ED]"
                >
                  Смотреть коллекцию (8)
                </a>
                <a
                  href="#anatomy-3d"
                  onClick={() => triggerHaptic('light')}
                  className="pressable min-h-[44px] inline-flex items-center text-sm text-[#FAF9F7] border-b border-white/55 hover:border-white"
                >
                  Конструкция и габариты
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#FAF9F7]/85 tabular-nums">
                <span>266 × 266 × 86 см</span>
                <span className="hidden sm:inline-block h-3.5 w-px bg-white/25" aria-hidden="true" />
                <span>Посадка 42 см</span>
                <span className="hidden sm:inline-block h-3.5 w-px bg-white/25" aria-hidden="true" />
                <span className="text-[#FAF9F7] font-medium">{baseRetailPrice}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Editorial Lookbook Catalog of 8 Models */}
        <CatalogSection
          isInShortlist={isInShortlist}
          onToggleShortlist={handleToggleShortlist}
          onOpenProduct={(product) => setSelectedProduct(product)}
        />

        {/* Hybrid Real Photo + SVG CAD + WebGL 3D Elevator Packaging Module */}
        <InteractiveSofa3D />

        {/* Tactile Fabric Lab with True 2.4x Pixel Loupe */}
        <FabricLab />

        {/* Architects, Designers & Showrooms — Clean 2-Column Architectural Block */}
        <section
          id="partners"
          className="bg-[#FAF9F7] text-[#141413] py-20 md:py-28 border-t border-[#E4E2DC]"
        >
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-6">
                <h2 className="font-serif text-4xl sm:text-5xl text-[#141413]">
                  Архитекторам, дизайнерам и шоурумам
                </h2>
                <p className="mt-4 max-w-xl text-sm sm:text-base text-[#63615C] leading-relaxed">
                  Работаем со студиями интерьеров, апарт-отелями и розничными галереями. Отправляем
                  комплекты образцов вельвета и шенилла, согласовываем палитру под объект и
                  обеспечиваем компактную складскую логистику с экономией объёма до 65%.
                </p>
              </div>

              <div className="lg:col-span-6 border-t lg:border-t-0 lg:border-l border-[#E4E2DC] pt-8 lg:pt-0 lg:pl-12 flex flex-col justify-between gap-8">
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs sm:text-sm">
                  <div>
                    <dt className="text-[#63615C]">Образцы тканей</dt>
                    <dd className="mt-1 font-medium text-[#141413]">Отправка в студию</dd>
                  </div>
                  <div>
                    <dt className="text-[#63615C]">Документация</dt>
                    <dd className="mt-1 font-medium text-[#141413]">Oeko-Tex, ISO 9001, BS5852</dd>
                  </div>
                  <div>
                    <dt className="text-[#63615C]">Поставки</dt>
                    <dd className="mt-1 font-medium text-[#141413]">Розница и проекты</dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('medium');
                      setOrderContext({
                        title: 'Партнёрские условия',
                        summary: 'Запрос для дизайнеров интерьеров, комплектаторов и шоурумов',
                        defaultComment: 'Интересуют образцы тканей и проектные условия.',
                      });
                    }}
                    className="pressable min-h-[48px] inline-flex items-center justify-center rounded-[2px] bg-[#141413] px-6 text-sm font-medium text-[#FAF9F7] hover:bg-[#1F2E25] cursor-pointer"
                  >
                    Запросить партнёрские условия
                  </button>

                  <a
                    href={buildTelegramLink(PARTNER_TELEGRAM_MSG)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      triggerHaptic('light');
                      copyTelegramMessageInBackground(PARTNER_TELEGRAM_MSG);
                    }}
                    className="pressable min-h-[48px] inline-flex items-center justify-center rounded-[2px] border border-[#141413] px-6 text-sm font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF9F7]"
                  >
                    Написать в Telegram
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Deep Graphite Architectural Footer */}
      <footer className="bg-[#141413] text-[#FAF9F7] border-t border-white/14">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/14">
            <div className="md:col-span-5">
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-2xl sm:text-3xl tracking-[0.12em]">
                  {SITE_CONFIG.brandName}
                </span>
                <span className="text-[11px] tracking-[0.18em] text-[#FAF9F7]/65">
                  {SITE_CONFIG.brandSubname}
                </span>
              </div>
              <p className="mt-3 max-w-sm text-sm text-[#FAF9F7]/68 leading-relaxed">
                {SITE_CONFIG.locationNote}.
              </p>
              <p className="mt-4 text-xs text-[#FAF9F7]/50">
                {ENGINEERING_SPECS.certifications.join(', ')}
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <div className="text-xs text-[#FAF9F7]/50 mb-3">Разделы</div>
              <a href="#catalog" className="block text-[#FAF9F7]/80 hover:text-[#FAF9F7]">
                Коллекция (8 моделей)
              </a>
              <a href="#anatomy-3d" className="block text-[#FAF9F7]/80 hover:text-[#FAF9F7]">
                Конструкция и упаковка
              </a>
              <a href="#fabric-lab" className="block text-[#FAF9F7]/80 hover:text-[#FAF9F7]">
                Лаборатория тканей
              </a>
              <a href="#partners" className="block text-[#FAF9F7]/80 hover:text-[#FAF9F7]">
                Архитекторам и шоурумам
              </a>
            </div>

            <div className="md:col-span-4 space-y-3 text-sm">
              <div className="text-xs text-[#FAF9F7]/50 mb-3">Связь с ателье</div>
              <div className="text-[#FAF9F7] tabular-nums">{SITE_CONFIG.phoneDisplay}</div>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('medium');
                  handleOpenTelegramSync(DEFAULT_TELEGRAM_MSG);
                }}
                className="pressable min-h-[44px] inline-flex items-center justify-center rounded-[2px] border border-white/25 px-5 text-sm text-[#FAF9F7] hover:border-white cursor-pointer"
              >
                Открыть диалог в Telegram
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#FAF9F7]/50">
            <span>
              © {new Date().getFullYear()} {SITE_CONFIG.brandName} {SITE_CONFIG.brandSubname}
            </span>
            <span className="tabular-nums">
              Powder-Free HR ≥35 кг/м³, 100% бескаркасная конструкция
            </span>
          </div>
        </div>
      </footer>

      {/* Strict Architectural Mobile Navigation Bar */}
      <nav
        aria-label="Мобильная панель навигации"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#141413] text-[#FAF9F7] border-t border-white/14 pb-safe"
      >
        <div className="grid grid-cols-4 divide-x divide-white/12">
          <a
            href="#catalog"
            onClick={() => triggerHaptic('light')}
            className="pressable min-h-[54px] flex flex-col items-center justify-center gap-1 text-[11px] text-[#FAF9F7]/85"
          >
            <Compass className="h-4 w-4" />
            <span>Коллекция</span>
          </a>

          <a
            href="#anatomy-3d"
            onClick={() => triggerHaptic('light')}
            className="pressable min-h-[54px] flex flex-col items-center justify-center gap-1 text-[11px] text-[#FAF9F7]/85"
          >
            <Box className="h-4 w-4" />
            <span>Чертёж</span>
          </a>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setShortlistOpen(true);
            }}
            className="pressable relative min-h-[54px] flex flex-col items-center justify-center gap-1 text-[11px] text-[#FAF9F7]/85 cursor-pointer"
          >
            <Bookmark className="h-4 w-4" />
            <span>
              Список{shortlistItems.length > 0 ? ` (${shortlistItems.length})` : ''}
            </span>
          </button>

          <a
            href={buildTelegramLink(DEFAULT_TELEGRAM_MSG)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              triggerHaptic('medium');
              copyTelegramMessageInBackground(DEFAULT_TELEGRAM_MSG);
            }}
            className="pressable min-h-[54px] flex flex-col items-center justify-center gap-1 bg-[#1F2E25] text-[11px] text-[#FAF9F7]"
          >
            <Send className="h-4 w-4" />
            <span>Telegram</span>
          </a>
        </div>
      </nav>

      {/* Boutique Product Modal */}
      <ProductBoutiqueModal
        product={selectedProduct}
        initialSwatchId={selectedProductSavedEntry?.swatchId}
        isInShortlist={selectedProduct ? isInShortlist(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleShortlist={handleToggleShortlist}
        onUpdateShortlistSwatch={updateSwatchInShortlist}
        onQuickOrder={handleQuickOrderFromProduct}
        onCopyTelegramText={copyTelegramMessageInBackground}
      />

      {/* Shortlist Drawer */}
      <ShortlistDrawer
        open={shortlistOpen}
        items={shortlistItems}
        onClose={() => setShortlistOpen(false)}
        onRemove={removeFromShortlist}
        onClear={clearShortlist}
        onSelectProduct={(product) => setSelectedProduct(product)}
        onCopyTelegramText={copyTelegramMessageInBackground}
        onRequestConsultation={handleShortlistConsultation}
      />

      {/* Quick Order Modal */}
      <QuickOrderModal
        context={orderContext}
        onClose={() => setOrderContext(null)}
        onCopyTelegramText={copyTelegramMessageInBackground}
      />

      {/* Quiet Architectural Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-enter fixed bottom-20 md:bottom-6 left-1/2 z-[70] inline-flex items-center gap-2 rounded-[2px] bg-[#141413] border border-white/20 px-4 py-2.5 text-xs sm:text-sm text-[#FAF9F7] shadow-lg"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span className="whitespace-nowrap">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default App;
