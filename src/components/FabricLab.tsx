import React, { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../config/site';
import {
  ATELIER_SWATCHES,
  FABRIC_PROFILES,
  FabricCategory,
  SWATCH_MAP,
  SwatchId,
} from '../data/products';
import { triggerHaptic } from '../utils/haptics';

const MAGNIFICATION = 2.4;
const LENS_SIZE = 168;

export const FabricLab: React.FC = () => {
  const [fabricType, setFabricType] = useState<FabricCategory>('corduroy');
  const [swatchId, setSwatchId] = useState<SwatchId>('moss');
  const [frameSize, setFrameSize] = useState<{ width: number; height: number }>({
    width: 480,
    height: 480,
  });
  const [pointerPx, setPointerPx] = useState<{ x: number; y: number }>({ x: 240, y: 240 });
  const [loupeEngaged, setLoupeEngaged] = useState<boolean>(false);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const activeSwatch = SWATCH_MAP[swatchId];
  const profile = FABRIC_PROFILES[fabricType];

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFrameSize({ width: rect.width, height: rect.height });
        setPointerPx((prev) =>
          loupeEngaged
            ? {
                x: Math.max(0, Math.min(rect.width, prev.x)),
                y: Math.max(0, Math.min(rect.height, prev.y)),
              }
            : { x: rect.width * 0.5, y: rect.height * 0.5 }
        );
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [loupeEngaged]);

  const updatePointerFromClient = (clientX: number, clientY: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    // Sync exact dimensions in case layout shifted
    if (Math.abs(rect.width - frameSize.width) > 1 || Math.abs(rect.height - frameSize.height) > 1) {
      setFrameSize({ width: rect.width, height: rect.height });
    }

    const pxX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const pxY = Math.max(0, Math.min(rect.height, clientY - rect.top));
    setPointerPx({ x: pxX, y: pxY });
    setLoupeEngaged(true);
    triggerHaptic('tick');
  };

  // Keep circular lens inside visual edges slightly padded
  const clampedLensLeft = Math.max(
    LENS_SIZE * 0.35,
    Math.min(frameSize.width - LENS_SIZE * 0.35, pointerPx.x)
  );
  const clampedLensTop = Math.max(
    LENS_SIZE * 0.35,
    Math.min(frameSize.height - LENS_SIZE * 0.35, pointerPx.y)
  );

  // True 2.4x optical magnification in pixels aligned with lens center and clamped to image bounds
  const bgWidth = frameSize.width * MAGNIFICATION;
  const bgHeight = frameSize.height * MAGNIFICATION;
  const minBgPosX = Math.min(0, LENS_SIZE - bgWidth);
  const minBgPosY = Math.min(0, LENS_SIZE - bgHeight);
  const bgPosX = Math.max(minBgPosX, Math.min(0, -(clampedLensLeft * MAGNIFICATION - LENS_SIZE / 2)));
  const bgPosY = Math.max(minBgPosY, Math.min(0, -(clampedLensTop * MAGNIFICATION - LENS_SIZE / 2)));

  return (
    <section
      id="fabric-lab"
      className="bg-[#F2F1ED] text-[#141413] py-20 md:py-28 border-t border-[#E4E2DC]"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        {/* Header + clean underlined fabric selector */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between pb-8 border-b border-[#E4E2DC]">
          <div className="max-w-2xl">
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-[56px] text-[#141413]">
              Тактильная лаборатория тканей
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#63615C] leading-relaxed">
              Две мебельные фактуры стандарта Oeko-Tex Standard 100 на съёмных чехлах со скрытой
              молнией. Проведите по образцу, чтобы рассмотреть переплетение нитей с оптическим
              увеличением 2.4×.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Выбор типа ткани"
            className="flex items-center gap-6 border-b border-[#E4E2DC] lg:border-b-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={fabricType === 'corduroy'}
              onClick={() => {
                triggerHaptic('light');
                setFabricType('corduroy');
              }}
              className={`pressable min-h-[44px] pb-2.5 text-sm font-medium border-b-2 cursor-pointer ${
                fabricType === 'corduroy'
                  ? 'border-[#141413] text-[#141413]'
                  : 'border-transparent text-[#63615C] hover:text-[#141413]'
              }`}
            >
              Широкорубчатый вельвет
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={fabricType === 'chenille'}
              onClick={() => {
                triggerHaptic('light');
                setFabricType('chenille');
              }}
              className={`pressable min-h-[44px] pb-2.5 text-sm font-medium border-b-2 cursor-pointer ${
                fabricType === 'chenille'
                  ? 'border-[#141413] text-[#141413]'
                  : 'border-transparent text-[#63615C] hover:text-[#141413]'
              }`}
            >
              Шенилл Easy-Clean
            </button>
          </div>
        </div>

        {/* Architectural 12-col split */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 5 cols: Seamless Macro Hand Video */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-[#141413] border border-[#E4E2DC]">
              <video
                src={assetUrl('media/tactile-hand.mp4')}
                poster={assetUrl('media/video-still-rib-macro.webp')}
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-4 pt-4 border-t border-[#E4E2DC] flex items-baseline justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl text-[#141413]">Живая глубина ворса</h3>
                <p className="mt-1 text-xs sm:text-sm text-[#63615C] leading-relaxed">
                  Ворс мягко реагирует на прикосновение, сохраняет тепло и безопасен для детей и
                  домашних животных.
                </p>
              </div>
              <span className="shrink-0 text-xs text-[#63615C] tabular-nums">Oeko-Tex 100</span>
            </div>
          </div>

          {/* Right 7 cols: True 2.4x Pixel Optical Loupe + Swatches + Metrics */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Square 1:1 macro texture frame matching 1012x1012 natural aspect */}
            <div className="md:col-span-7">
              <div className="flex items-center justify-between text-xs text-[#63615C] mb-2.5">
                <span>Наведите курсор или проведите пальцем</span>
                <span className="text-[#141413] tabular-nums">Лупа 2.4×</span>
              </div>

              <div
                ref={frameRef}
                onMouseMove={(e) => updatePointerFromClient(e.clientX, e.clientY)}
                onMouseEnter={(e) => updatePointerFromClient(e.clientX, e.clientY)}
                onMouseLeave={() => setLoupeEngaged(false)}
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  if (t) updatePointerFromClient(t.clientX, t.clientY);
                }}
                onTouchMove={(e) => {
                  const t = e.touches[0];
                  if (t) updatePointerFromClient(t.clientX, t.clientY);
                }}
                className="relative aspect-square w-full overflow-hidden rounded-[2px] border border-[#E4E2DC] bg-[#E4E2DC] cursor-crosshair select-none touch-none"
              >
                <img
                  src={activeSwatch.macroImage}
                  alt={`Макро-фактура ткани ${activeSwatch.name}`}
                  className="h-full w-full object-cover block"
                  draggable={false}
                />

                {/* Optically exact 2.4x circular glass loupe */}
                <div
                  aria-hidden="true"
                  data-testid="fabric-loupe-lens"
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FAF9F7] shadow-[0_12px_32px_rgba(20,20,19,0.34)] transition-opacity duration-200"
                  style={{
                    width: `${LENS_SIZE}px`,
                    height: `${LENS_SIZE}px`,
                    left: `${clampedLensLeft}px`,
                    top: `${clampedLensTop}px`,
                    backgroundImage: `url("${activeSwatch.macroImage}")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: `${bgWidth}px ${bgHeight}px`,
                    backgroundPosition: `${bgPosX}px ${bgPosY}px`,
                    opacity: loupeEngaged ? 1 : 0.92,
                  }}
                >
                  <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-black/20" />
                  <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 bg-[#141413]/85 px-2 py-0.5 text-[10px] text-[#FAF9F7] tabular-nums rounded-[2px]">
                    2.4×
                  </span>
                </div>
              </div>

              {/* 5 Swatches */}
              <div className="mt-4 grid grid-cols-5 gap-2">
                {ATELIER_SWATCHES.map((swatch) => {
                  const selected = swatch.id === swatchId;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setSwatchId(swatch.id);
                      }}
                      className={`pressable min-h-[44px] flex flex-col items-center justify-center gap-1.5 py-2 px-1 rounded-[2px] border cursor-pointer ${
                        selected
                          ? 'bg-[#FAF9F7] border-[#141413] text-[#141413]'
                          : 'bg-transparent border-[#E4E2DC] text-[#63615C] hover:border-[#141413]/40'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span className="text-[11px] truncate max-w-full">{swatch.shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fabric profile description & clean architectural bars */}
            <div className="md:col-span-5 flex flex-col justify-between h-full">
              <div>
                <div className="text-xs text-[#63615C]">Выбранный оттенок</div>
                <div className="mt-1 font-serif text-2xl text-[#141413]">{activeSwatch.name}</div>
                <p className="mt-2 text-xs text-[#63615C] leading-relaxed">
                  {activeSwatch.description}
                </p>

                <div className="mt-6 pt-6 border-t border-[#E4E2DC]">
                  <h3 className="font-serif text-2xl text-[#141413]">{profile.title}</h3>
                  <p className="mt-2.5 text-sm text-[#63615C] leading-relaxed">
                    {profile.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-[#E4E2DC] space-y-4">
                {profile.metrics.map((metric) => (
                  <div key={metric.label}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-[#63615C]">{metric.label}</span>
                      <span className="text-[#141413] font-medium tabular-nums">
                        {metric.value}/100
                      </span>
                    </div>
                    <div className="h-[2px] w-full bg-[#141413]/12 overflow-hidden">
                      <div
                        className="h-full bg-[#1F2E25] transition-[width] duration-300"
                        style={{ width: `${metric.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
