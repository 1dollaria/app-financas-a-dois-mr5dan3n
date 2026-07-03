import { Switch } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { useAppTheme } from './AppThemeProvider';
import { useThemeColors } from './themeColors';

/** Linha de configurações para alternar tema claro/escuro. */
export function ThemeToggleRow() {
  const { mode, toggleTheme } = useAppTheme();
  const colors = useThemeColors();
  const isDark = mode === 'dark';

  return (
    <HStack className="items-center gap-3 py-3">
      <Box className="rounded-xl bg-background-100 p-2.5">
        <Feather name={isDark ? 'moon' : 'sun'} size={18} color={colors.icon} />
      </Box>
      <VStack className="min-w-0 flex-1" space="xs">
        <Text className="font-semibold text-typography-900">Aparência</Text>
        <Text size="sm" className="text-typography-500">
          {isDark ? 'Tema escuro' : 'Tema claro'}
        </Text>
      </VStack>
      <Switch
        value={isDark}
        onValueChange={toggleTheme}
        trackColor={{ false: '#D4D4D4', true: '#01FFB2' }}
        thumbColor={isDark ? '#0b0b0f' : '#FFFFFF'}
        accessibilityLabel="Alternar tema claro ou escuro"
      />
    </HStack>
  );
}
