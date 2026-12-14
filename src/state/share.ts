/**
 * Поделиться сторис-кадром. Пока кадр не сохраняется картинкой, делимся фразой кадра и ссылкой на игру
 * (без ответов игрока). Telegram — окно «переслать»; «Поделиться» — системное меню; Instagram берёт
 * в сторис только картинку, поэтому копируем ссылку для стикера «Ссылка» и подсказываем, что делать.
 */
import { Linking, Platform, Share } from 'react-native';

export const APP_URL = 'https://myceliummmm-sketch.github.io/obitel/app/';
const clean = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\s+/g, ' ').trim();

export function shareText(phrase: string, card: string) {
  return `${clean(phrase)} — карта «${card}» в Обители. Сыграй и ответь сам:`;
}

async function copy(text: string) {
  try {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) { await navigator.clipboard.writeText(text); return true; }
  } catch {}
  return false;
}

/** системное меню «Поделиться»; в браузере без него — копируем текст со ссылкой */
export async function shareAny(text: string): Promise<'shared' | 'copied' | 'fail'> {
  const full = `${text} ${APP_URL}`;
  try {
    if (Platform.OS === 'web') {
      const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { share?: (d: object) => Promise<void> }) : undefined;
      if (nav?.share) { await nav.share({ title: 'Обитель', text, url: APP_URL }); return 'shared'; }
      return (await copy(full)) ? 'copied' : 'fail';
    }
    await Share.share({ message: full });
    return 'shared';
  } catch { return 'fail'; }
}

export async function shareTelegram(text: string) {
  const url = `https://t.me/share/url?url=${encodeURIComponent(APP_URL)}&text=${encodeURIComponent(text)}`;
  try { await Linking.openURL(url); return true; } catch { return false; }
}

/** Instagram: ссылка в буфер для стикера «Ссылка», затем открываем Instagram (в приложении — камеру сторис) */
export async function shareInstagram(): Promise<boolean> {
  const ok = await copy(APP_URL);
  try { await Linking.openURL(Platform.OS === 'web' ? 'https://www.instagram.com/' : 'instagram://story-camera'); } catch {}
  return ok;
}

/* ---------- кадр сторис картинкой ---------- */
/** Веб: снимает кадр (вид SW×SH без масштаба) в PNG 1080×1920. Делается заранее, пока кадр на экране,
 *  чтобы меню «Поделиться» открылось сразу по нажатию (браузер разрешает его только в момент жеста). */
export async function captureFrameWeb(node: unknown, size: { w: number; h: number }, name: string): Promise<{ file: File; url: string } | null> {
  if (Platform.OS !== 'web' || !node) return null;
  try {
    const { toBlob } = await import('html-to-image');
    const blob = await toBlob(node as HTMLElement, { width: size.w, height: size.h, pixelRatio: 1080 / size.w, style: { transform: 'none', margin: '0', borderRadius: '0', borderWidth: '0' }, cacheBust: false });
    if (!blob) return null;
    return { file: new File([blob], name + '.png', { type: 'image/png' }), url: URL.createObjectURL(blob) };
  } catch { return null; }
}

/** Веб: можно ли отдать файл в системное меню */
export function canShareFile(file: File) {
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { canShare?: (d: object) => boolean; share?: unknown }) : undefined;
  try { return !!(nav?.share && nav.canShare && nav.canShare({ files: [file] })); } catch { return false; }
}
/** Веб: системное меню с картинкой — вызывать прямо из обработчика нажатия, без await перед ним */
export function shareFileWeb(file: File, text: string): Promise<'shared' | 'fail'> {
  const nav = navigator as Navigator & { share: (d: object) => Promise<void> };
  return nav.share({ files: [file], text: `${text} ${APP_URL}` }).then(() => 'shared' as const, (e) => ((e as Error)?.name === 'AbortError' ? 'shared' as const : 'fail' as const));
}
/** Веб: скачать картинку (на компьютере) */
export function downloadWeb(url: string, name: string) {
  try { const a = document.createElement('a'); a.href = url; a.download = name + '.png'; document.body.appendChild(a); a.click(); a.remove(); return true; } catch { return false; }
}

/** Телефон (приложение): снять кадр и открыть системное меню с картинкой */
export async function shareFrameNative(node: unknown, text: string): Promise<'shared' | 'fail'> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { captureRef } = require('react-native-view-shot');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Sharing = require('expo-sharing');
    const uri: string = await captureRef(node, { format: 'png', quality: 1, width: 1080, height: 1920 });
    if (await Sharing.isAvailableAsync()) { await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Поделиться кадром', UTI: 'public.png' }); return 'shared'; }
    return 'fail';
  } catch { return 'fail'; }
}

/** Веб: несколько картинок одним системным меню (серия сторис). Вызывать прямо из обработчика нажатия */
export function canShareFiles(files: File[]) {
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { canShare?: (d: object) => boolean; share?: unknown }) : undefined;
  try { return !!(files.length && nav?.share && nav.canShare && nav.canShare({ files })); } catch { return false; }
}
export function shareFilesWeb(files: File[], text: string): Promise<'shared' | 'fail'> {
  const nav = navigator as Navigator & { share: (d: object) => Promise<void> };
  return nav.share({ files, text }).then(() => 'shared' as const, (e) => ((e as Error)?.name === 'AbortError' ? 'shared' as const : 'fail' as const));
}
/** Ссылка на комнату для подаренного ключа: друг попадает сразу в бар */
export const GIFT_URL = APP_URL + '?gift=ktoya';
