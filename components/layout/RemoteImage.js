import { useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { Box } from '@/components/ui/box';

/**
 * Imagem remota com fallback automático. Se a URL falhar (ou for vazia), mostra
 * um bloco com tint da marca — NUNCA um ícone de imagem quebrada. Dê a altura/
 * largura via `className` (ex.: "h-44 w-full") ou `style`.
 *   <RemoteImage uri={photo} className="h-28 w-full rounded-2xl" />
 */
export function RemoteImage({ uri, className = '', style, resizeMode = 'cover' }) {
  const [failed, setFailed] = useState(false);

  return (
    <Box className={`overflow-hidden bg-brand/10 ${className}`} style={style}>
      {uri && !failed ? (
        <Image
          source={{ uri }}
          onError={() => setFailed(true)}
          resizeMode={resizeMode}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
    </Box>
  );
}
