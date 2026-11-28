import { assetUrl } from '../config/site';

export type FabricCategory = 'corduroy' | 'chenille';
export type ToneCategory = 'light' | 'deep';
export type SwatchId = 'moss' | 'sage' | 'champagne' | 'graphite' | 'cognac';

export interface AtelierSwatch {
  id: SwatchId;
  name: string;
  shortName: string;
  hex: string;
  threeHex: number;
  tone: ToneCategory;
  description: string;
  macroImage: string;
  gallery: string[];
}

export interface SofaProduct {
  id: string;
  edition: string;
  name: string;
  subtitle: string;
  defaultSwatchId: SwatchId;
  defaultColorName: string;
  defaultColorHex: string;
  fabricLabel: string;
  fabricCategory: FabricCategory;
  toneCategory: ToneCategory;
  images: string[];
  priceUsd: number;
  tag: string;
  accentNote: string;
  seatHeightCm: number;
  dimensionsLabel: string;
}

export const ATELIER_SWATCHES: AtelierSwatch[] = [
  {
    id: 'moss',
    name: 'Лесной мох',
    shortName: 'Мох',
    hex: '#2B3B2C',
    threeHex: 0x2f4332,
    tone: 'deep',
    description: 'Глубокий ботанический оттенок хвои, раскрывающий бархатистую тень рубчика.',
    macroImage: assetUrl('media/moss-macro.webp'),
    gallery: [
      assetUrl('media/moss-room.webp'),
      assetUrl('media/moss-chaise.webp'),
      assetUrl('media/moss-macro.webp'),
    ],
  },
  {
    id: 'sage',
    name: 'Изумрудный шалфей',
    shortName: 'Шалфей',
    hex: '#354A39',
    threeHex: 0x3f5845,
    tone: 'deep',
    description: 'Приглушённый природный шалфей для спокойных скандинавских и панорамных гостиных.',
    macroImage: assetUrl('media/sage-macro.webp'),
    gallery: [
      assetUrl('media/sage-window.webp'),
      assetUrl('media/sage-chaise.webp'),
      assetUrl('media/sage-lifestyle-square.webp'),
      assetUrl('media/sage-macro.webp'),
    ],
  },
  {
    id: 'champagne',
    name: 'Тёплый шампань',
    shortName: 'Шампань',
    hex: '#E6DEC8',
    threeHex: 0xe3dac6,
    tone: 'light',
    description: 'Архитектурная слоновая кость с мягким песочным подтоном для солнечных пространств.',
    macroImage: assetUrl('media/champagne-macro.webp'),
    gallery: [
      assetUrl('media/champagne-room.webp'),
      assetUrl('media/champagne-chaise.webp'),
      assetUrl('media/champagne-macro.webp'),
    ],
  },
  {
    id: 'graphite',
    name: 'Антрацитовый графит',
    shortName: 'Графит',
    hex: '#36383A',
    threeHex: 0x3b3e42,
    tone: 'deep',
    description: 'Монолитный минеральный графит с минимальной маркостью и строгим силуэтом.',
    macroImage: assetUrl('media/graphite-macro.webp'),
    gallery: [
      assetUrl('media/graphite-chaise.webp'),
      assetUrl('media/graphite-studio.webp'),
      assetUrl('media/graphite-wide.webp'),
      assetUrl('media/graphite-macro.webp'),
    ],
  },
  {
    id: 'cognac',
    name: 'Терракотовый коньяк',
    shortName: 'Коньяк',
    hex: '#9E5231',
    threeHex: 0xa15534,
    tone: 'deep',
    description: 'Тёплый миланский акцент обожжённой глины и выдержанного коньяка.',
    macroImage: assetUrl('media/cognac-macro.webp'),
    gallery: [
      assetUrl('media/cognac-chaise.webp'),
      assetUrl('media/cognac-studio.webp'),
      assetUrl('media/cognac-macro.webp'),
    ],
  },
];

export const SWATCH_MAP: Record<SwatchId, AtelierSwatch> = ATELIER_SWATCHES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SwatchId, AtelierSwatch>
);

export const ENGINEERING_SPECS = {
  unfoldedDimensions: '266 × 266 × 86 см',
  unfoldedDimensionsImperial: '104.7" W × 104.7" D × 33.8" H',
  seatHeight: '42 см',
  seatHeightRange: '38–45 см',
  construction: '100% Frameless All-Foam (без дерева, металла и пружин)',
  foamDensity: '≥ 35 кг/м³',
  foamIld: 'ILD 35–40',
  foamFormula: 'Powder-Free High-Resilience Polyurethane',
  maxLoad: 'до 590 кг (1300 lbs) на секцию',
  box1: '109 × 37 × 37 см (43" × 14.5" × 14.5")',
  box2: '112 × 39 × 39 см (44" × 15.3" × 15.3")',
  maxBoxWidthCm: 39,
  compressionRatio: '60–70% сжатия объёма',
  recoveryPrimary: '5 минут — первичное раскрытие',
  recoveryFull: '24 часа — 100% геометрии (возврат >98%)',
  certifications: ['Oeko-Tex Standard 100', 'CertiPUR-US', 'ISO 9001', 'FSC', 'BS5852 / CA117'],
} as const;

export const FABRIC_PROFILES = {
  corduroy: {
    id: 'corduroy' as FabricCategory,
    title: 'Широкорубчатый вельвет Memory-Pile',
    subtitle: 'Глубокий архитектурный рельеф · Oeko-Tex Standard 100',
    description:
      'Плюшевое переплетение с широким фактурным рубчиком мягко переливается при дневном свете и моментально дарит ощущение тепла при прикосновении. Съёмный чехол на скрытой молнии допускает деликатную чистку.',
    metrics: [
      { label: 'Тактильная мягкость', value: 98 },
      { label: 'Износостойкость (Martindale)', value: 92 },
      { label: 'Простота ухода', value: 88 },
      { label: 'Воздухопроницаемость', value: 94 },
    ],
  },
  chenille: {
    id: 'chenille' as FabricCategory,
    title: 'Шенилл повышенной плотности Easy-Clean',
    subtitle: 'Защита от зацепок и пятен · Для семей с детьми и питомцами',
    description:
      'Многослойная кручёная шенилловая нить формирует плотную, бархатистую, но устойчивую к когтям и бытовым загрязнениям поверхность. Капли задерживаются на поверхности, позволяя легко промокнуть их салфеткой.',
    metrics: [
      { label: 'Тактильная мягкость', value: 93 },
      { label: 'Износостойкость (Martindale)', value: 99 },
      { label: 'Простота ухода (Easy-Clean)', value: 98 },
      { label: 'Воздухопроницаемость', value: 91 },
    ],
  },
} as const;

export const SOFA_PRODUCTS: SofaProduct[] = [
  {
    id: 'solace-01',
    edition: 'N°01',
    name: 'Forest Atelier',
    subtitle: 'Угловой модульный L-диван · Стандарт Oeko-Tex 100',
    defaultSwatchId: 'moss',
    defaultColorName: 'Лесной мох',
    defaultColorHex: '#2B3B2C',
    fabricLabel: 'Широкорубчатый вельвет',
    fabricCategory: 'corduroy',
    toneCategory: 'deep',
    images: [
      assetUrl('media/moss-room.webp'),
      assetUrl('media/moss-chaise.webp'),
      assetUrl('media/moss-macro.webp'),
    ],
    priceUsd: 162,
    tag: 'Бестселлер коллекции',
    accentNote:
      'Сертифицированный гипоаллергенный текстиль Oeko-Tex Standard 100 и монолитное ядро без единой деревянной детали.',
    seatHeightCm: 42,
    dimensionsLabel: '266 × 266 × 86 см',
  },
  {
    id: 'solace-02',
    edition: 'N°02',
    name: 'Nordic Sage',
    subtitle: 'Панорамный L-шезлонг из беспылевой HR-пены',
    defaultSwatchId: 'sage',
    defaultColorName: 'Изумрудный шалфей',
    defaultColorHex: '#354A39',
    fabricLabel: 'Широкорубчатый вельвет',
    fabricCategory: 'corduroy',
    toneCategory: 'deep',
    images: [
      assetUrl('media/sage-window.webp'),
      assetUrl('media/video-still-sitting.webp'),
      assetUrl('media/sage-chaise.webp'),
      assetUrl('media/sage-macro.webp'),
    ],
    priceUsd: 162,
    tag: 'Powder-Free HR',
    accentNote:
      'Чистая формула пены Powder-Free High-Resilience без меловой присадки — не крошится, не пылит и держит геометрию годами.',
    seatHeightCm: 42,
    dimensionsLabel: '266 × 266 × 86 см',
  },
  {
    id: 'solace-03',
    edition: 'N°03',
    name: 'Champagne Sabbia',
    subtitle: 'Светлый архитектурный L-диван для солнечных гостиных',
    defaultSwatchId: 'champagne',
    defaultColorName: 'Тёплый шампань',
    defaultColorHex: '#E6DEC8',
    fabricLabel: 'Фактурный вельвет',
    fabricCategory: 'corduroy',
    toneCategory: 'light',
    images: [
      assetUrl('media/champagne-room.webp'),
      assetUrl('media/champagne-chaise.webp'),
      assetUrl('media/champagne-macro.webp'),
    ],
    priceUsd: 162,
    tag: 'Выбор дизайнеров',
    accentNote:
      'Светлый архитектурный силуэт со съёмными чехлами на скрытой молнии и контролем геометрии швов ISO 9001.',
    seatHeightCm: 42,
    dimensionsLabel: '266 × 266 × 86 см',
  },
  {
    id: 'solace-04',
    edition: 'N°04',
    name: 'Graphite Monolith',
    subtitle: 'Модульный диван повышенного ресурса Easy-Clean',
    defaultSwatchId: 'graphite',
    defaultColorName: 'Антрацитовый графит',
    defaultColorHex: '#36383A',
    fabricLabel: 'Шенилл-вельвет Easy-Clean',
    fabricCategory: 'chenille',
    toneCategory: 'deep',
    images: [
      assetUrl('media/graphite-chaise.webp'),
      assetUrl('media/graphite-studio.webp'),
      assetUrl('media/graphite-wide.webp'),
      assetUrl('media/graphite-macro.webp'),
    ],
    priceUsd: 162,
    tag: 'Easy-Clean защита',
    accentNote:
      'Износостойкое переплетение нитей с лёгкой сухой и влажной чисткой — идеален для домов с детьми и питомцами.',
    seatHeightCm: 42,
    dimensionsLabel: '266 × 266 × 86 см',
  },
  {
    id: 'solace-05',
    edition: 'N°05',
    name: 'Cognac Terra',
    subtitle: 'Акцентный L-диван в эстетике миланского модернизма',
    defaultSwatchId: 'cognac',
    defaultColorName: 'Терракотовый коньяк',
    defaultColorHex: '#9E5231',
    fabricLabel: 'Бархатистый вельвет',
    fabricCategory: 'corduroy',
    toneCategory: 'deep',
    images: [
      assetUrl('media/cognac-chaise.webp'),
      assetUrl('media/cognac-studio.webp'),
      assetUrl('media/cognac-macro.webp'),
    ],
    priceUsd: 162,
    tag: 'Лимитированный тон',
    accentNote:
      'Глубокий коньячно-терракотовый пигмент и выверенная жёсткость ILD 35–40 с мягкими безопасными гранями без углов.',
    seatHeightCm: 42,
    dimensionsLabel: '266 × 266 × 86 см',
  },
  {
    id: 'solace-06',
    edition: 'N°06',
    name: 'Alabaster Comfort 42',
    subtitle: 'Салонная серия с анатомической высотой посадки 42 см',
    defaultSwatchId: 'champagne',
    defaultColorName: 'Тёплый шампань',
    defaultColorHex: '#E6DEC8',
    fabricLabel: 'Мягкий шенилл-велюр',
    fabricCategory: 'chenille',
    toneCategory: 'light',
    images: [
      assetUrl('media/champagne-chaise.webp'),
      assetUrl('media/champagne-macro.webp'),
      assetUrl('media/champagne-room.webp'),
    ],
    priceUsd: 162,
    tag: 'Посадка 42 см',
    accentNote:
      'Полноценная салонная высота посадки 42 см (диапазон серии 38–45 см) — комфортно садиться и легко вставать людям любого роста.',
    seatHeightCm: 42,
    dimensionsLabel: '266 × 266 × 86 см',
  },
  {
    id: 'solace-07',
    edition: 'N°07',
    name: 'Botanical Lounge Suite',
    subtitle: 'Клубная комплектация Sofa-in-a-Box с поясничными валиками',
    defaultSwatchId: 'sage',
    defaultColorName: 'Изумрудный шалфей',
    defaultColorHex: '#354A39',
    fabricLabel: 'Вельвет Memory-Pile',
    fabricCategory: 'corduroy',
    toneCategory: 'deep',
    images: [
      assetUrl('media/video-still-lounge.webp'),
      assetUrl('media/video-still-pillow.webp'),
      assetUrl('media/sage-lifestyle-square.webp'),
      assetUrl('media/sage-macro.webp'),
    ],
    priceUsd: 162,
    tag: 'Упругость 98%+',
    accentNote:
      'Гарантированный возврат >98% объёма в течение 24 часов после вскрытия вакуумной капсулы и комплект анатомических валиков.',
    seatHeightCm: 42,
    dimensionsLabel: '266 × 266 × 86 см',
  },
  {
    id: 'solace-08',
    edition: 'N°08',
    name: 'Grand Velours L-Suite',
    subtitle: 'Флагманский глубокий угловой комплекс 266 × 266 см',
    defaultSwatchId: 'moss',
    defaultColorName: 'Лесной мох',
    defaultColorHex: '#2B3B2C',
    fabricLabel: 'Плюшевый шенилл-вельвет',
    fabricCategory: 'chenille',
    toneCategory: 'deep',
    images: [
      assetUrl('media/moss-chaise.webp'),
      assetUrl('media/video-still-rib-macro.webp'),
      assetUrl('media/moss-macro.webp'),
      assetUrl('media/moss-room.webp'),
    ],
    priceUsd: 162,
    tag: 'Нагрузка до 590 кг',
    accentNote:
      'Максимальная несущая способность до 590 кг (1300 lbs) на каждую секцию при доставке всего в двух компактных коробках.',
    seatHeightCm: 42,
    dimensionsLabel: '266 × 266 × 86 см',
  },
];
