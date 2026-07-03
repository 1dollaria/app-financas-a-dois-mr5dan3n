import { Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { useThemeColors } from './themeColors';

/**
 * Barra de abas inferior. Navegação por estado no App.js:
 *   const [tab, setTab] = useState('home');
 *   <TabBar tabs={TABS} active={tab} onChange={setTab} />
 */
export function TabBar({ tabs, active, onChange }) {
  const colors = useThemeColors();

  return (
    <Box className="absolute bottom-0 left-0 right-0 border-t border-outline-200 bg-background-0/95 px-1 pb-7 pt-2">
      <HStack className="justify-around">
        {tabs.map((tab) => {
          const isActive = active === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => onChange(tab.id)}
              className="min-w-[72px] items-center py-1"
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <Box
                className={
                  isActive
                    ? 'mb-1 rounded-2xl bg-brand/15 px-4 py-1.5'
                    : 'mb-1 px-4 py-1.5'
                }
              >
                <Feather
                  name={tab.icon}
                  size={20}
                  color={isActive ? colors.tabActive : colors.tabInactive}
                />
              </Box>
              <Text
                size="xs"
                className={
                  isActive
                    ? 'font-semibold text-typography-900'
                    : 'text-typography-400'
                }
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </HStack>
    </Box>
  );
}
