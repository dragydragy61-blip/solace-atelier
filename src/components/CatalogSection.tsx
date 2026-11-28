import React, { useMemo, useRef, useState } from 'react';
import { Bookmark, Check } from 'lucide-react';
import { SOFA_PRODUCTS, SofaProduct, SwatchId } from '../data/products';
import { getFormattedPrice } from '../config/site';
import { triggerHaptic } from '../utils/haptics';

type FilterId = 'all' | 'corduroy' | 'chenille' | 'light' | 'deep';

interface CatalogSectionProps {
  isInShortlist: (productId: string) => boolean;
  onToggleShortlist: (productId: string, swatchId: SwatchId) => void;
  onOpenProduct: (product: SofaProduct) => void;
}

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'Все модели (8)' },
  { id: 'corduroy', label: 'Широкий вельвет' },
  { id: 'chenille', label: 'Шенилл Easy-Clean' },
  { id: 'light', label: 'Светлая гамма' },
  { id: 'deep', label: 'Глубокие тона' },
];

interface LookbookItemProps {
  product: SofaProduct;
  saved: boolean;
  aspectClass: string;
  featuredFlagship?: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
}

const LookbookItem: React.FC<LookbookItemProps> = ({
  product,
  saved,
  aspectClass,
  featuredFlagship = false,
  onToggleSave,
  onOpen,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const displayedIndex =
    isHovered && product.images.length > 1 && activeIndex === 0 ? 1 : activeIndex;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 32) return;

    triggerHaptic('tick');
    if (delta < 0) {
      setActiveIndex((prev) => (prev + 1) % product.images.length);
    } else {
      setActiveIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
    }
  };

  const photoBlock = (
    <div
      className={`relative w-full overflow-hidden rounded-[2px] bg-[#F2F1ED] ${aspectClass}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {product.images.map((src, idx) => (
        <img
          key={src}
          src={src}
          alt={`${product.edition} ${product.name}`}
          loading={idx === 0 ? 'eager' : 'lazy'}
          className={`lookbook-img absolute inset-0 h-full w-full object-cover ${
            idx === displayedIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
      ))}

      {/* Only minimal bookmark icon in top-right; zero text badges over the sofa */}
      <button
        type="button"
        aria-label={saved ? 'Убрать из шорт-листа' : 'Добавить в шорт-лист'}
        onClick={(e) => {
          e.stopPropagation();
          triggerHaptic(saved ? 'light' : 'medium');
          onToggleSave();
        }}
        className={`pressable absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-[2px] border cursor-pointer ${
          saved
            ? 'bg-[#1F2E25] text-[#FAF9F7] border-[#1F2E25]'
            : 'bg-[#FAF9F7]/85 text-[#141413] border-[#141413]/12 hover:bg-[#141413] hover:text-[#FAF9F7]'
        }`}
      >
        {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
      </button>

      {/* Quiet hairline slide dashes at bottom */}
      {product.images.length > 1 && (
        <div
          className="absolute bottom-3 left-3 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {product.images.map((src, idx) => (
            <button
              key={src}
              type="button"
              aria-label={`Ракурс ${idx + 1}`}
              onClick={() => {
                triggerHaptic('tick');
                setActiveIndex(idx);
              }}
              className={`h-[2px] transition-[width,background-color] duration-200 cursor-pointer ${
                idx === displayedIndex ? 'w-6 bg-[#FAF9F7]' : 'w-2.5 bg-[#FAF9F7]/45'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );

  if (featuredFlagship) {
    return (
      <article
        onClick={() => {
          triggerHaptic('light');
          onOpen();
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="lookbook-card grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pt-8 border-t border-[#E4E2DC] cursor-pointer items-end"
      >
        <div className="lg:col-span-8">{photoBlock}</div>
        <div className="lg:col-span-4 flex flex-col justify-between h-full py-1">
          <div>
            <div className="text-xs text-[#63615C] tabular-nums">{product.edition}</div>
            <h3 className="mt-2 font-serif text-3xl sm:text-4xl text-[#141413]">{product.name}</h3>
            <p className="mt-3 text-sm text-[#63615C] leading-relaxed">{product.accentNote}</p>
            <div className="mt-5 flex items-center gap-2 text-xs text-[#63615C]">
              <span
                className="h-2.5 w-2.5 rounded-full border border-black/20 shrink-0"
                style={{ backgroundColor: product.defaultColorHex }}
              />
              <span>
                {product.defaultColorName} · {product.fabricLabel} · {product.dimensionsLabel}
              </span>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-[#E4E2DC] flex items-baseline justify-between gap-4">
            <span className="text-xl text-[#141413] font-medium tabular-nums">
              {getFormattedPrice(product.priceUsd)}
            </span>
            <span className="text-sm text-[#141413] border-b border-[#141413] pb-0.5">
              Паспорт модели
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => {
        triggerHaptic('light');
        onOpen();
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="lookbook-card flex flex-col cursor-pointer"
    >
      {photoBlock}

      {/* Architectural monograph plate caption */}
      <div className="pt-3.5">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-serif text-2xl sm:text-[26px] text-[#141413] leading-tight">
            <span className="mr-2.5 text-[#63615C]">{product.edition}</span>
            {product.name}
          </h3>
          <span className="shrink-0 text-sm sm:text-base font-medium text-[#141413] tabular-nums">
            {getFormattedPrice(product.priceUsd)}
          </span>
        </div>

        <div className="mt-1.5 flex items-center gap-2 text-xs text-[#63615C]">
          <span
            className="h-2.5 w-2.5 rounded-full border border-black/15 shrink-0"
            style={{ backgroundColor: product.defaultColorHex }}
          />
          <span className="truncate">
            {product.defaultColorName} · {product.fabricLabel} · 266 × 266 см
          </span>
        </div>
      </div>
    </article>
  );
};

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  isInShortlist,
  onToggleShortlist,
  onOpenProduct,
}) => {
  const [filter, setFilter] = useState<FilterId>('all');

  const filteredProducts = useMemo(() => {
    switch (filter) {
      case 'corduroy':
        return SOFA_PRODUCTS.filter((p) => p.fabricCategory === 'corduroy');
      case 'chenille':
        return SOFA_PRODUCTS.filter((p) => p.fabricCategory === 'chenille');
      case 'light':
        return SOFA_PRODUCTS.filter((p) => p.toneCategory === 'light');
      case 'deep':
        return SOFA_PRODUCTS.filter((p) => p.toneCategory === 'deep');
      default:
        return SOFA_PRODUCTS;
    }
  }, [filter]);

  // Editorial Asymmetric Layout mapping for the full 8-model monograph view
  const getAsymmetricLayout = (index: number) => {
    switch (index) {
      case 0:
        return { span: 'lg:col-span-7', aspect: 'aspect-[16/10]' };
      case 1:
        return { span: 'lg:col-span-5', aspect: 'aspect-square' };
      case 2:
      case 3:
      case 4:
        return { span: 'lg:col-span-4', aspect: 'aspect-[4/3]' };
      case 5:
        return { span: 'lg:col-span-5', aspect: 'aspect-[4/3]' };
      case 6:
        return { span: 'lg:col-span-7', aspect: 'aspect-[16/10]' };
      default:
        return { span: 'lg:col-span-12', aspect: 'aspect-[16/9]' };
    }
  };

  return (
    <section id="catalog" className="bg-[#FAF9F7] text-[#141413] py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        {/* Heading + quiet editorial note */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-[60px] text-[#141413]">
            Коллекция
          </h2>
          <p className="max-w-md text-sm text-[#63615C] leading-relaxed">
            Восемь конфигураций углового дивана 266 × 266 см. Внутри любой карточки доступны все
            пять оттенков ателье и проверка проёма двери.
          </p>
        </div>

        {/* Hairline Architectural Filter Bar (no oval pills) */}
        <div
          role="tablist"
          aria-label="Фильтр коллекции диванов"
          className="mt-8 flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar border-b border-[#E4E2DC]"
        >
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  triggerHaptic('light');
                  setFilter(item.id);
                }}
                className={`pressable shrink-0 min-h-[44px] pb-3 text-sm border-b-2 cursor-pointer ${
                  active
                    ? 'border-[#141413] text-[#141413] font-medium'
                    : 'border-transparent text-[#63615C] hover:text-[#141413]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Lookbook Grid */}
        {filter === 'all' ? (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-12 items-start">
            {filteredProducts.map((product, idx) => {
              const layout = getAsymmetricLayout(idx);
              const isFlagship = idx === 7;
              return (
                <div key={product.id} className={layout.span}>
                  <LookbookItem
                    product={product}
                    saved={isInShortlist(product.id)}
                    aspectClass={layout.aspect}
                    featuredFlagship={isFlagship}
                    onToggleSave={() => onToggleShortlist(product.id, product.defaultSwatchId)}
                    onOpen={() => onOpenProduct(product)}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filteredProducts.map((product) => (
              <LookbookItem
                key={product.id}
                product={product}
                saved={isInShortlist(product.id)}
                aspectClass="aspect-[4/3]"
                onToggleSave={() => onToggleShortlist(product.id, product.defaultSwatchId)}
                onOpen={() => onOpenProduct(product)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
