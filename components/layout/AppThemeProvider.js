import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Feather } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';

const ThemeContext = createContext({
  mode: 'light',
  setMode: () => {},
  toggleTheme: () => {},
});

export function useAppTheme() {
  return useContext(ThemeContext);
}

/**
 * Gerencia light/dark e sincroniza com GluestackUIProvider + NativeWind.
 * O App.js deve envolver o shell neste provider.
 */
export function AppThemeProvider({ children, initialMode = 'light' }) {
  const [mode, setMode] = useState(initialMode);

  // Pré-carrega a fonte de ÍCONES (Feather). Os ícones do @expo/vector-icons são
  // glifos dentro de Feather.ttf; sem a fonte carregada eles aparecem como quadrado
  // (tofu) — foi o que acontecia no preview da sandbox (Expo/Metro). Carregando aqui,
  // na raiz, garantimos a fonte pronta antes de qualquer <Feather/> renderizar.
  // (Cobre APK E preview — o plugin expo-font do app.json sozinho NÃO bastou no APK,
  // pois o vector-icons decide pelo registro JS do Expo; este preload é o que resolve.)
  const [fontsLoaded, fontError] = useFonts(Feather.font);

  const toggleTheme = useCallback(() => {
    setMode((m) => (m === 'light' ? 'dark' : 'light'));
  }, []);

  const value = useMemo(
    () => ({ mode, setMode, toggleTheme }),
    [mode, toggleTheme],
  );

  // Espera a fonte carregar para evitar o flash de ícones-quadrado; se falhar
  // (fontError), renderiza mesmo assim para nunca travar o app numa tela vazia.
  const ready = fontsLoaded || Boolean(fontError);

  // SafeAreaProvider na RAIZ: sem ele o SafeAreaView do safe-area-context (usado no
  // Screen) não conhece os insets no Android e o conteúdo cola na barra de status.
  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={value}>
        <GluestackUIProvider mode={mode}>
          <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
          {ready ? children : null}
        </GluestackUIProvider>
      </ThemeContext.Provider>
    </SafeAreaProvider>
  );
}
