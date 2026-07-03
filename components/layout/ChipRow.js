import { ScrollView, Pressable } from 'react-native';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';

/**
 * Linha de chips/filtros horizontal e rolável. O item ativo vira uma pílula da
 * marca; os demais ficam neutros. Padrão de apps premium (categorias no topo).
 *   const [cat, setCat] = useState('all');
 *   <ChipRow items={[{ id: 'all', label: 'Tudo' }, ...]} active={cat} onChange={setCat} />
 */
export function ChipRow({ items = [], active, onChange }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="px-0.5 py-0.5"
    >
      <HStack space="sm">
        {items.map((item) => {
          const isActive = active === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => onChange && onChange(item.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
            >
              <Text
                className={
                  isActive
                    ? 'rounded-full bg-brand px-4 py-2 text-sm font-semibold text-typography-950'
                    : 'rounded-full border border-outline-200 bg-background-0 px-4 py-2 text-sm font-medium text-typography-600'
                }
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </HStack>
    </ScrollView>
  );
}
