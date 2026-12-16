/**
 * Обитель · приложение. Один код для iOS, Android и Web (Expo / React Native).
 * Навигация — машина состояний игры (store.v.scr). Вкладки: Я · Инсайт · Профиль.
 */
import React, { useEffect } from 'react';
import { BackHandler, Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FONTS } from './src/assets';
import { CARDS } from './src/content/cards';
import { C } from './src/theme';
import { enterGift, get, go, isLoaded, load, resetAll, set, setAccount, skipOnboarding, useStore, handRefill, setNoLimit } from './src/state/store';
import { onAccount } from './src/state/auth';
import { ToastHost } from './src/ui/kit';
import { O1, O2, O3, O4, O5, O6, O7, O8, O9, T1, T2, T3, T31, T4s, T5 } from './src/screens/Onboarding';
import { CardPlay, Draw, Story, Table, Trace } from './src/screens/Game';
import { Book, InsightScreen, Shelf } from './src/screens/Insight';
import { Profile, Wallet } from './src/screens/Profile';
import { History } from './src/screens/History';
import { Room } from './src/screens/Room';
import { Emo } from './src/screens/Emo';
import { EFRAMES, freshAns } from './src/content/rooms/emo';
import { events } from './src/state/track';
import { DevMap } from './src/screens/DevMap';
import { Rubrika } from './src/gabil/Rubrika';
import { BackToGabil } from './src/gabil/Base42';
import { useInner, useView } from './src/gabil/view';
import { FRAMES } from './src/content/rooms/ktoya';

const SCREENS: Record<string, React.ComponentType> = {
  o1: O1, o2: O2, o3: O3, o4: O4, o5: O5, o6: O6, o7: O7, o8: O8, o9: O9,
  t1: T1, t2: T2, t3: T3, t31: T31, t4: T4s, t5: T5,
  table: Table, draw: Draw, card: CardPlay, trace: Trace, story: Story,
  shelf: Shelf, insight: InsightScreen, book: Book, prof: Profile, hist: History, wallet: Wallet, room: Room, emo: Emo, gabil: Rubrika,
};

/** Куда ведёт «назад» (кнопка Android и жест) */
function backTarget(): boolean {
  const v = get().v;
  const ob = ['o3', 'o4', 'o5', 'o6', 'o8', 'o9'];
  const prev: Record<string, string> = { o3: 'o2', o4: 'o3', o5: 'o4', o6: 'o5', o8: 'o6', o9: 'o8' };
  if (ob.includes(v.scr)) { go({ scr: prev[v.scr] }); return true; }
  if (v.scr === 'wallet') { const t = v.tab || 'ya'; go({ tab: t, scr: t === 'ya' ? 'table' : t === 'hist' ? 'hist' : t === 'ins' ? 'shelf' : 'prof' }); return true; }
  if (v.scr === 'room' || v.scr === 'emo') { go({ tab: 'hist', scr: 'hist' }); return true; }
  if (['card', 'draw', 'trace', 'story'].includes(v.scr)) { go({ tab: 'ya', scr: 'table' }); return true; }
  if (['insight', 'book'].includes(v.scr)) { go({ tab: 'ins', scr: 'shelf' }); return true; }
  if (v.tab && v.tab !== 'ya') { go({ tab: 'ya', scr: 'table' }); return true; }
  return false;
}

/** Для Обитель OS: перезапуск и быстрый переход в рамках-превью */
if (Platform.OS === 'web') {
  (globalThis as Record<string, unknown>).ObitelApp = {
    reset: () => { resetAll(); go({ scr: 'o1' }); }, skipOnboarding, state: get, events, handRefill, noLimit: setNoLimit,
    /** текущий шаг карты — для автопроверки всех экранов */
    step: () => { const c = get().g.cur; if (!c) return null; const st = CARDS[c.id].steps[c.i]; return JSON.parse(JSON.stringify({ ...st, q: undefined, items: undefined })); },
    /** открыть любую карту сразу — для проверки одной карты (npm run cards -- 01 02) */
    /** открыть комнату «Кто я?» на любом кадре (npm run room) */
    room: (at: string, patch?: Record<string, unknown>) => {
      if (!FRAMES.some((f) => at.startsWith(f.id))) return false;
      skipOnboarding();
      set((x) => { x.rooms.ktoya = { picks: {}, top3: [], runs: 1, ...(x.rooms.ktoya || {}), ...(patch || {}), at } as never; x.v = { tab: 'hist', scr: 'room' }; });
      return true;
    },
    /** открыть эпизод 2 «Духи чувств» на любом кадре */
    emo: (at: string, patch?: Record<string, unknown>) => {
      if (!EFRAMES.some((f) => at.startsWith(f.id))) return false;
      skipOnboarding();
      set((x) => { x.rooms.emo = { a: freshAns(), runs: 1, ...(x.rooms.emo || {}), ...(patch || {}), at } as never; x.v = { tab: 'hist', scr: 'emo' }; });
      return true;
    },
    play: (id: string) => { if (!CARDS[id]) return false; skipOnboarding(); set((x) => { x.g.cur = { id, i: 0, a: { _r: 4242 } }; x.v = { tab: 'ya', scr: 'draw' }; }); return true; },
  };
}

export default function App() {
  const [fontsReady] = useFonts(FONTS);
  const s = useStore();
  const gv = useView(); const ginner = useInner();
  /* сначала прогресс с устройства, потом вход Google (в вебе сессия приходит после возврата со страницы Google) */
  useEffect(() => { let off = () => {}; load().then(() => { if (Platform.OS === 'web' && !/#app/.test(String(globalThis.location?.hash))) { (globalThis as Record<string, unknown>).__appV = { ...get().v }; go({ scr: 'gabil' }); } off = onAccount(setAccount); openGift(); hideSplash(); }); return () => off(); }, []);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', backTarget);
    return () => sub.remove();
  }, []);
  if (!fontsReady || !isLoaded()) return <View style={{ flex: 1, backgroundColor: C.night }} />;
  const Scr = SCREENS[s.v.scr] || Table;
  const key = s.v.scr + (s.v.scr === 'card' ? '' : JSON.stringify([s.v.pi, s.v.h, s.v.n, s.v.ri, s.v.tab]));
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {/* в вебе игра идёт колонкой шириной в телефон, по центру окна */}
      <View style={{ flex: 1, backgroundColor: '#050505', alignItems: 'center' }}>
        <View style={{ flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? (s.v.scr === 'gabil' && gv.wide && !ginner ? 1240 : 440) : undefined, backgroundColor: C.night, overflow: 'hidden' }}>
          <Scr key={key} />
          <ToastHost />
          {Platform.OS === 'web' && s.v.scr !== 'gabil' ? <DevMap /> : null}
          {Platform.OS === 'web' && s.v.scr !== 'gabil' ? <BackToGabil /> : null}
        </View>
      </View>
    </SafeAreaProvider>
  );
}

/** Подаренный ключ (?gift=ktoya): друг сразу попадает в бар комнаты «Кто я?», без регистрации */
function openGift() {
  if (Platform.OS !== 'web' || typeof location === 'undefined') return;
  if (!/[?&]gift=ktoya\b/.test(location.search)) return;
  if (!get().onbDone) skipOnboarding();
  enterGift();
  try { history.replaceState(null, '', location.pathname); } catch { /* ок */ }
}

/** Веб-заставка с живым знаком (вставляется в страницу при сборке): держим, пока знак не дорисуется, затем плавно убираем */
function hideSplash() {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('obitel-splash');
  if (!el) return;
  const wait = Math.max(0, 3300 - (typeof performance !== 'undefined' ? performance.now() : 0));
  setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 500); }, wait);
}
