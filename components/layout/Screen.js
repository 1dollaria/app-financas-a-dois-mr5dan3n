import { ScrollView, RefreshControl } from 'react-native';
// SafeAreaView do react-native-safe-area-context (NÃO do 'react-native'): o do RN
// é no-op no TOPO do Android, fazendo o conteúdo colar na barra de status (hora/bateria).
// Este respeita o inset do topo no Android e iOS. Requer SafeAreaProvider na raiz
// (ver AppThemeProvider).
import { SafeAreaView } from 'react-native-safe-area-context';
import { Box } from '@/components/ui/box';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';

/**
 * Tela padrão: SafeArea + header opcional + conteúdo com padding consistente.
 * Use em toda tela para manter o mesmo ritmo visual (px-5, pb-24 p/ tab bar).
 */
export function Screen({
  title,
  subtitle,
  children,
  scroll = true,
  onRefresh,
  refreshing = false,
  headerRight,
  noPadding = false,
}) {
  const header = (title || subtitle || headerRight) ? (
    <VStack space="xs" className="px-5 pt-3 pb-2">
      <HStack className="items-start justify-between">
        <VStack space="xs" className="flex-1 pr-3">
          {title ? (
            <Heading size="2xl" className="text-typography-900">
              {title}
            </Heading>
          ) : null}
          {subtitle ? (
            <Text className="text-typography-500">{subtitle}</Text>
          ) : null}
        </VStack>
        {headerRight ?? null}
      </HStack>
    </VStack>
  ) : null;

  const body = (
    <Box className={noPadding ? 'flex-1' : 'flex-1 px-5'}>
      {children}
    </Box>
  );

  const inner = (
    <VStack space="md" className="flex-1">
      {header}
      {body}
    </VStack>
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }} className="bg-background-50">
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerClassName="pb-28 grow"
          refreshControl={
            onRefresh ? (
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            ) : undefined
          }
        >
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}
