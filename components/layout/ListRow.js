import { Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { Badge, BadgeText } from '@/components/ui/badge';
import { Avatar } from './Avatar';
import { RemoteImage } from './RemoteImage';
import { useThemeColors } from './themeColors';

/**
 * Linha de lista premium: título, subtítulo, badge de status, chevron.
 * Visual à esquerda (escolha UM): `avatar={{ uri, name }}` p/ pessoas,
 * `image` (URL) p/ produtos/lugares, ou `icon` (Feather) p/ itens abstratos.
 */
export function ListRow({
  title,
  subtitle,
  badge,
  badgeAction = 'muted',
  icon,
  image,
  avatar,
  onPress,
  showChevron = true,
}) {
  const colors = useThemeColors();

  const leading = avatar ? (
    <Avatar uri={avatar.uri} name={avatar.name} size="md" />
  ) : image ? (
    <RemoteImage uri={image} className="h-11 w-11 rounded-xl" />
  ) : icon ? (
    <Box className="rounded-xl bg-background-100 p-2.5">
      <Feather name={icon} size={18} color={colors.icon} />
    </Box>
  ) : null;

  const inner = (
    <HStack className="items-center gap-3 py-3">
      {leading}
      <VStack className="min-w-0 flex-1" space="xs">
        <Text className="font-semibold text-typography-900" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text size="sm" className="text-typography-500" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </VStack>
      {badge ? (
        <Badge action={badgeAction}>
          <BadgeText>{badge}</BadgeText>
        </Badge>
      ) : null}
      {showChevron && onPress ? (
        <Feather name="chevron-right" size={18} color={colors.iconMuted} />
      ) : null}
    </HStack>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        className="active:opacity-70"
        accessibilityRole="button"
      >
        {inner}
      </Pressable>
    );
  }

  return inner;
}
