import { Feather } from '@expo/vector-icons';
import { Box } from '@/components/ui/box';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Badge, BadgeText } from '@/components/ui/badge';
import { useThemeColors } from './themeColors';

/**
 * Card de métrica para dashboards (KPI, contagem, receita, etc.).
 */
export function StatCard({
  label,
  value,
  trend,
  trendLabel,
  icon = 'activity',
  accent = false,
}) {
  const colors = useThemeColors();
  const trendUp = typeof trend === 'number' && trend >= 0;

  return (
    <Box
      className={
        accent
          ? 'flex-1 min-w-[46%] rounded-2xl border border-brand/30 bg-brand/10 p-4 shadow-soft-1'
          : 'flex-1 min-w-[46%] rounded-2xl border border-outline-200 bg-background-0 p-4 shadow-soft-1'
      }
    >
      <VStack space="sm">
        <HStack className="items-center justify-between">
          <Box
            className={
              accent
                ? 'rounded-xl bg-brand/25 p-2'
                : 'rounded-xl bg-background-100 p-2'
            }
          >
            <Feather
              name={icon}
              size={16}
              color={accent ? colors.iconOnBrand : colors.icon}
            />
          </Box>
          {trend != null ? (
            <Badge action={trendUp ? 'success' : 'error'}>
              <BadgeText>
                {trendUp ? '+' : ''}
                {trend}%
              </BadgeText>
            </Badge>
          ) : null}
        </HStack>
        <VStack space="xs">
          <Text size="sm" className="text-typography-500">
            {label}
          </Text>
          <Text className="text-2xl font-bold text-typography-900">
            {value}
          </Text>
          {trendLabel ? (
            <Text size="xs" className="text-typography-400">
              {trendLabel}
            </Text>
          ) : null}
        </VStack>
      </VStack>
    </Box>
  );
}
