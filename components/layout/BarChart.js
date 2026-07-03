import { Box } from '@/components/ui/box';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';

/**
 * Gráfico de barras simples feito SÓ com Views (sem nenhuma dependência de
 * gráfico, que não está disponível no app nativo). Passe `data` derivado de
 * dados reais. Use para tendências (por dia/semana) ou categorias.
 *   <BarChart title="Vendas por dia" data={[{ label: 'Seg', value: 12 }, ...]} />
 */
export function BarChart({ data = [], height = 140, title }) {
  const values = data.map((d) => Number(d.value) || 0);
  const max = Math.max(1, ...values);
  const barArea = Math.max(24, height - 24);

  return (
    <VStack space="sm">
      {title ? (
        <Text size="sm" className="font-semibold text-typography-700">
          {title}
        </Text>
      ) : null}
      <HStack space="sm" className="items-end" style={{ height }}>
        {data.map((d, i) => {
          const h = Math.max(4, ((Number(d.value) || 0) / max) * barArea);
          return (
            <VStack key={i} space="xs" className="flex-1 items-center justify-end">
              <Box className="w-full rounded-t-lg bg-brand" style={{ height: h }} />
              <Text size="xs" className="text-typography-400" numberOfLines={1}>
                {d.label}
              </Text>
            </VStack>
          );
        })}
      </HStack>
    </VStack>
  );
}
