import { useState } from 'react';
import { ImageBackground } from 'react-native';
import { Box } from '@/components/ui/box';
import { VStack } from '@/components/ui/vstack';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { Button, ButtonText } from '@/components/ui/button';

/**
 * Banner de boas-vindas / promoção para o topo da tela inicial — foto de fundo
 * + scrim escuro + título/subtítulo/CTA por cima (estilo "Get 20% off" de apps
 * premium). Se a foto falhar, vira uma faixa sólida da marca (texto continua
 * legível). É o componente que mais deixa o app com cara de app de verdade.
 *   <HeroBanner image={unsplashUrl} subtitle="Bem-vindo de volta" title="Sofia" actionLabel="Explorar" onAction={...} />
 */
export function HeroBanner({ image, title, subtitle, actionLabel, onAction, height = 176 }) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(image) && !failed;

  // Sobre foto: texto branco + scrim. Sobre faixa da marca: texto escuro fixo.
  const onPhoto = showImage;
  const content = (
    <Box
      className="flex-1 justify-end p-5"
      style={{ backgroundColor: onPhoto ? 'rgba(0,0,0,0.40)' : 'transparent' }}
    >
      <VStack space="xs">
        {subtitle ? (
          <Text
            className={onPhoto ? 'font-medium' : 'font-medium text-typography-950'}
            style={onPhoto ? { color: '#FFFFFF', opacity: 0.85 } : { opacity: 0.7 }}
          >
            {subtitle}
          </Text>
        ) : null}
        {title ? (
          <Heading
            size="xl"
            className={onPhoto ? '' : 'text-typography-950'}
            style={onPhoto ? { color: '#FFFFFF' } : undefined}
          >
            {title}
          </Heading>
        ) : null}
        {actionLabel && onAction ? (
          <Button onPress={onAction} className="mt-3 self-start rounded-full bg-background-0 px-5">
            <ButtonText className="text-typography-950">{actionLabel}</ButtonText>
          </Button>
        ) : null}
      </VStack>
    </Box>
  );

  if (showImage) {
    return (
      <Box className="overflow-hidden rounded-2xl bg-brand/25 shadow-soft-1" style={{ height }}>
        <ImageBackground
          source={{ uri: image }}
          onError={() => setFailed(true)}
          resizeMode="cover"
          style={{ flex: 1 }}
        >
          {content}
        </ImageBackground>
      </Box>
    );
  }

  return (
    <Box className="overflow-hidden rounded-2xl bg-brand shadow-soft-1" style={{ height }}>
      {content}
    </Box>
  );
}
