import { useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

const SIZES = { sm: 32, md: 44, lg: 56, xl: 72 };

/**
 * Avatar redondo: foto (uri) com fallback para iniciais sobre tint da marca.
 * Para pessoas use uma URL estável tipo `https://i.pravatar.cc/120?u=<id>`.
 *   <Avatar uri={user.photo} name={user.name} size="md" />
 */
export function Avatar({ uri, name = '', size = 'md' }) {
  const [failed, setFailed] = useState(false);
  const dim = SIZES[size] ?? SIZES.md;
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => (w[0] ? w[0].toUpperCase() : ''))
    .join('');

  return (
    <Box
      className="items-center justify-center overflow-hidden rounded-full bg-brand/15"
      style={{ width: dim, height: dim }}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          onError={() => setFailed(true)}
          resizeMode="cover"
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <Text className="font-semibold text-brand" style={{ fontSize: Math.round(dim * 0.38) }}>
          {initials || '?'}
        </Text>
      )}
    </Box>
  );
}
