import { Pressable } from 'react-native';
import { Box } from '@/components/ui/box';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { Badge, BadgeText } from '@/components/ui/badge';
import { RemoteImage } from './RemoteImage';

/**
 * Card com foto no topo + título/subtítulo/badge. Ideal para carrosséis
 * horizontais (catálogo, lugares, produtos, cursos). Largura fixa via `width`
 * para caber numa ScrollView horizontal.
 *   <MediaCard image={url} title="Praia" subtitle="Florianópolis" badge="Novo" badgeAction="info" onPress={...} />
 */
export function MediaCard({
  image,
  title,
  subtitle,
  badge,
  badgeAction = 'muted',
  footer,
  onPress,
  width = 200,
}) {
  const inner = (
    <Box
      className="overflow-hidden rounded-2xl border border-outline-200 bg-background-0 shadow-soft-1"
      style={{ width }}
    >
      <RemoteImage uri={image} className="h-28 w-full" />
      <VStack space="xs" className="p-3">
        <HStack className="items-start justify-between gap-2">
          <Heading size="sm" className="flex-1 text-typography-900" numberOfLines={1}>
            {title}
          </Heading>
          {badge ? (
            <Badge action={badgeAction}>
              <BadgeText>{badge}</BadgeText>
            </Badge>
          ) : null}
        </HStack>
        {subtitle ? (
          <Text size="sm" className="text-typography-500" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
        {footer ? <Box className="pt-1">{footer}</Box> : null}
      </VStack>
    </Box>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} className="active:opacity-80" accessibilityRole="button">
        {inner}
      </Pressable>
    );
  }
  return inner;
}
