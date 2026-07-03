// Cliente Supabase para o app nativo (React Native + Expo).
// As chaves vêm de variáveis EXPO_PUBLIC_* (injetadas no .env pelo 1dollar).
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl) {
  console.warn(
    '[supabase] EXPO_PUBLIC_SUPABASE_URL não definido — chamadas vão falhar até o .env ser injetado.',
  );
}

// CRÍTICO no React Native: sem `storage`, a sessão NÃO persiste (no web o
// localStorage faz isso sozinho). Sem isso, ao reabrir o app o usuário cai no
// login/onboarding de novo e queries com RLS voltam vazias. AsyncStorage resolve.
const authOptions = {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // não há URL de callback no app nativo
  },
};

// Guard: createClient lança se a URL for vazia; placeholder evita quebrar no mount.
export const supabase = supabaseUrl
  ? createClient(supabaseUrl, supabaseAnonKey, authOptions)
  : createClient('https://placeholder.supabase.co', 'placeholder-anon-key', authOptions);

// ===================== CONFIRMAÇÃO DE E-MAIL (deep link) =====================
// O scheme e o hub são injetados no .env pelo 1dollar (mesmos valores do app.json).
const APP_SCHEME = process.env.EXPO_PUBLIC_APP_SCHEME || '';
const VERIFY_HUB = process.env.EXPO_PUBLIC_1DOLLAR_VERIFY_URL || 'https://1dollar.ai/verify-email';

/**
 * Passe em supabase.auth.signUp({ email, password, options: { emailRedirectTo } }).
 * O link do e-mail abre o hub /verify-email da 1dollar (URL https que qualquer cliente
 * de e-mail abre), que então faz deep link de volta pra ESTE app (appxxxx://auth/callback)
 * com os tokens — onde o handler abaixo cria a sessão.
 */
export const verifyEmailRedirectTo = APP_SCHEME
  ? `${VERIFY_HUB}?platform=native&to=${encodeURIComponent(`${APP_SCHEME}://auth/callback`)}`
  : VERIFY_HUB;

/** Extrai access_token/refresh_token do fragmento (#...) ou da query (?...) da URL. */
function parseAuthTokens(url) {
  if (!url) return null;
  const tryParams = (str) => {
    if (!str) return null;
    const p = new URLSearchParams(str.replace(/^[#?]/, ''));
    const access_token = p.get('access_token');
    const refresh_token = p.get('refresh_token');
    return access_token && refresh_token ? { access_token, refresh_token } : null;
  };
  const hashIdx = url.indexOf('#');
  const queryIdx = url.indexOf('?');
  return (
    tryParams(hashIdx >= 0 ? url.slice(hashIdx) : '') ||
    tryParams(queryIdx >= 0 ? url.slice(queryIdx) : '')
  );
}

async function handleAuthDeepLink(url) {
  const tokens = parseAuthTokens(url);
  if (!tokens) return;
  try {
    await supabase.auth.setSession(tokens);
  } catch (err) {
    console.warn('[supabase] setSession a partir do deep link falhou:', err?.message || err);
  }
}

// Cold start (app aberto pelo link) + app já aberto (listener). O onAuthStateChange
// do app reage à sessão criada aqui, então não é preciso navegar manualmente.
Linking.getInitialURL().then((url) => handleAuthDeepLink(url)).catch(() => {});
Linking.addEventListener('url', ({ url }) => handleAuthDeepLink(url));
