import { useAppTheme } from './AppThemeProvider';

/** Cores de ícones Feather que não aceitam className — adaptam ao tema ativo. */
export function useThemeColors() {
  const { mode } = useAppTheme();
  const isDark = mode === 'dark';

  return {
    isDark,
    icon: isDark ? '#E5E5E5' : '#525252',
    iconMuted: isDark ? '#737373' : '#A3A3A3',
    iconOnBrand: '#0b0b0f',
    tabActive: isDark ? '#01FFB2' : '#0b0b0f',
    tabInactive: isDark ? '#737373' : '#A3A3A3',
  };
}
