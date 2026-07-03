import { Pressable } from 'react-native';
import { HStack } from '@/components/ui/hstack';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';

/** Título de seção com ação opcional ("Ver todos", etc.). */
export function SectionHeader({ title, actionLabel, onAction }) {
  return (
    <HStack className="mb-1 items-center justify-between">
      <Heading size="md" className="text-typography-900">
        {title}
      </Heading>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text size="sm" className="font-medium text-brand">
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </HStack>
  );
}
