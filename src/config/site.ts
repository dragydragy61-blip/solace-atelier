/**
 * Единая конфигурация витрины SÓLACE ATELIER.
 * Измените ссылку на Telegram, название бренда или параметры расчёта цен здесь —
 * изменения автоматически применятся во всех карточках, шорт-листе и формах.
 */
export const SITE_CONFIG = {
  brandName: 'SÓLACE',
  brandSubname: 'ATELIER',
  tagline: 'Архитектура тихого уюта',
  // ВСТАВЬТЕ СВОЮ ССЫЛКУ НА TELEGRAM ЗДЕСЬ (например: 'https://t.me/your_username')
  telegramUrl: 'https://t.me/solace_atelier',
  phoneDisplay: '+7 (495) 120-42-00',
  locationNote: 'Шоурум-консьерж · Доставка в вакуумных капсулах по всей России',
  pricing: {
    usdToRubRate: 85,   // Базовый курс: цена поставщика в USD * 85
    retailMarkup: 1,    // Множитель розничной наценки (1 = строго USD * 85)
  },
} as const;

/**
 * Формирует универсальный путь к статическому ассету с учётом Vite BASE_URL
 * (работает на localhost, GitHub Pages /solace-atelier/ и кастомном домене).
 */
export function assetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}

/**
 * Рассчитывает итоговую цену в рублях по формуле:
 * Math.round(priceUsd * usdToRubRate * retailMarkup)
 */
export function calculatePriceRub(priceUsd: number): number {
  return Math.round(
    priceUsd * SITE_CONFIG.pricing.usdToRubRate * SITE_CONFIG.pricing.retailMarkup
  );
}

/**
 * Форматирует сумму в рублях с неразрывными пробелами, например: 13 770 ₽
 */
export function formatPriceRub(amountRub: number): string {
  const formatted = amountRub
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return `${formatted}\u00A0₽`;
}

/**
 * Удобный хелпер для форматирования цены напрямую из USD
 */
export function getFormattedPrice(priceUsd: number): string {
  return formatPriceRub(calculatePriceRub(priceUsd));
}

/**
 * Формирует ссылку перехода в Telegram с предзаполненным сообщением.
 */
export function buildTelegramLink(messageText: string): string {
  const base = SITE_CONFIG.telegramUrl.trim();
  const separator = base.includes('?') ? '&' : '?';
  return `${base}${separator}text=${encodeURIComponent(messageText)}`;
}

/**
 * Копирует текст обращения в буфер обмена (для удобства, если Telegram-клиент
 * не подставит ?text= автоматически) и открывает Telegram.
 */
export async function copyMessageForTelegram(messageText: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(messageText);
      return true;
    }
    const textarea = document.createElement('textarea');
    textarea.value = messageText;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
