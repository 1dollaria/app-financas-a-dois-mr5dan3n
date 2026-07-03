import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';

/**
 * Barra de progresso (0–100). Útil para metas, conclusão, uso de plano, etc.
 *   <ProgressBar value={72} label="Meta do mês" valueLabel="72%" />
 */
export function ProgressBar({ value = 0, label, valueLabel, className = '' }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <VStack space="xs" className={className}>
      {label || valueLabel ? (
        <HStack className="items-center justify-between">
          {label ? (
            <Text size="sm" className="text-typography-600">
              {label}
            </Text>
          ) : (
            <Box />
          )}
          {valueLabel ? (
            <Text size="sm" className="font-semibold text-typography-900">
              {valueLabel}
            </Text>
          ) : null}
        </HStack>
      ) : null}
      <Box className="h-2.5 w-full overflow-hidden rounded-full bg-background-100">
        <Box className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
      </Box>
    </VStack>
  );
}
