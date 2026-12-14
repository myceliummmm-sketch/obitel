/**
 * Вход через Google (Supabase Auth).
 * Ключи — в .env: EXPO_PUBLIC_SUPABASE_URL и EXPO_PUBLIC_SUPABASE_ANON_KEY (публичные, не секрет).
 * Нет ключей — вход выключен, путь хранится на устройстве как раньше.
 *
 * Телефон: системное окно входа (ASWebAuthenticationSession / Custom Tabs) → возврат по obitel://auth → код меняем на сессию (PKCE).
 * Веб: переход на страницу Google и обратно на этот же адрес.
 */
import 'react-native-url-polyfill/auto';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';

const URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const web = Platform.OS === 'web';

if (web) WebBrowser.maybeCompleteAuthSession();

export const sb: SupabaseClient | null = URL && KEY ? createClient(URL, KEY, {
  auth: {
    storage: web ? undefined : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: web,
    flowType: 'pkce',
  },
}) : null;

export const authReady = () => !!sb;

export type Account = { id: string; email: string; name: string; photo?: string };

export function toAccount(s: Session | null): Account | null {
  const u = s?.user;
  if (!u) return null;
  const m = u.user_metadata || {};
  return { id: u.id, email: u.email || '', name: (m.full_name || m.name || '').split(' ')[0], photo: m.avatar_url || m.picture };
}

export async function currentAccount(): Promise<Account | null> {
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return toAccount(data.session);
}

/** Следить за входом/выходом (в вебе сессия приходит после возврата со страницы Google) */
export function onAccount(cb: (a: Account | null) => void) {
  if (!sb) return () => {};
  const { data } = sb.auth.onAuthStateChange((_e, s) => cb(toAccount(s)));
  return () => data.subscription.unsubscribe();
}

/** 'ok' — вошли; 'cancel' — закрыл окно; 'off' — ключи не заданы; 'redirect' — веб ушёл на страницу Google */
export async function signInGoogle(): Promise<'ok' | 'cancel' | 'off' | 'redirect'> {
  if (!sb) return 'off';
  if (web) {
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.href.split('#')[0].split('?')[0] } });
    if (error) throw error;
    return 'redirect';
  }
  const redirectTo = makeRedirectUri({ scheme: 'obitel', path: 'auth' });
  const { data, error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } } });
  if (error || !data?.url) throw error || new Error('нет адреса входа');
  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (res.type !== 'success') return 'cancel';
  const code = new globalThis.URL(res.url).searchParams.get('code');
  if (!code) throw new Error('Google не вернул код');
  const ex = await sb.auth.exchangeCodeForSession(code);
  if (ex.error) throw ex.error;
  return 'ok';
}

export async function signOut() {
  await sb?.auth.signOut();
}
