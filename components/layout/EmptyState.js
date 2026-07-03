import { Feather } from '@expo/vector-icons';
import { Box } from '@/components/ui/box';
import { VStack } from '@/components/ui/vstack';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { Button, ButtonText } from '@/components/ui/button';
import { useThemeColors } from './themeColors';

/** Estado vazio reutilizável (listas sem itens, busca sem resultado). */
export function EmptyState({
  icon = 'inbox',
  title = 'Nada por aqui',
  description,
  actionLabel,
  onAction,
}) {
  const colors = useThemeColors();

  return (
    <Box className="items-center rounded-2xl border border-dashed border-outline-200 bg-background-0 px-6 py-10">
      <VStack space="md" className="items-center">
        <Box className="rounded-full bg-background-100 p-4">
          <Feather name={icon} size={28} color={colors.iconMuted} />
        </Box>
        <VStack space="xs" className="items-center">
          <Heading size="sm" className="text-center text-typography-900">
            {title}
          </Heading>
          {description ? (
            <Text className="max-w-[260px] text-center text-typography-500">
              {description}
            </Text>
          ) : null}
        </VStack>
        {actionLabel && onAction ? (
          <Button onPress={onAction} className="mt-1">
            <ButtonText>{actionLabel}</ButtonText>
          </Button>
        ) : null}
      </VStack>
    </Box>
  );
}
