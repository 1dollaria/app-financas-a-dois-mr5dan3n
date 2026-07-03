import { useState } from 'react';
import { Pressable, Linking, Modal } from 'react-native';
import { Box } from '@/components/ui/box';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Divider } from '@/components/ui/divider';
import { Input, InputField } from '@/components/ui/input';
import { Button, ButtonText } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Screen, ListRow, ThemeToggleRow, confirmAsync } from '@/components/layout';
import { supabase } from '@/lib/supabaseClient';
import { createDataService } from '@/services/dollarServices';

export default function MaisScreen({ user, casal, onCasalUpdate }) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [nomeCasal, setNomeCasal] = useState('');
  const [saving, setSaving] = useState(false);

  const handleLogout = async () => {
    const ok = await confirmAsync({
      title: 'Sair',
      message: 'Deseja sair da sua conta?',
      confirmLabel: 'Sair',
      destructive: true,
    });
    if (!ok) return;
    await supabase.auth.signOut();
  };

  const handleEditCasal = () => {
    setNomeCasal(casal?.nome_casal || '');
    setShowEditModal(true);
  };

  const handleSaveCasal = async () => {
    if (!nomeCasal.trim() || !casal) return;
    setSaving(true);
    const casaisService = createDataService('casais');
    await casaisService.update(casal.id, { nome_casal: nomeCasal.trim() });
    setSaving(false);
    setShowEditModal(false);
    if (onCasalUpdate) {
      onCasalUpdate();
    }
  };

  return (
    <>
      <Screen title="Mais" subtitle="Configurações e informações">
        <VStack space="lg">
          <Box className="rounded-2xl border border-outline-200 bg-background-0 px-4 shadow-soft-1">
            <ListRow
              icon="user"
              title="Perfil"
              subtitle={user?.email || ''}
              onPress={() => {}}
            />
            <Divider />
            {casal && (
              <>
                <ListRow
                  icon="heart"
                  title="Casal"
                  subtitle={casal.nome_casal || 'Meu Casal'}
                  onPress={handleEditCasal}
                />
                <Divider />
              </>
            )}
            <ThemeToggleRow />
          </Box>

        <Box className="rounded-2xl border border-outline-200 bg-background-0 px-4 shadow-soft-1">
          <ListRow
            icon="image"
            title="Galeria de Fotos"
            subtitle="Momentos especiais do casal"
            onPress={() => {}}
          />
          <Divider />
          <ListRow
            icon="help-circle"
            title="Ajuda e Suporte"
            subtitle="Tire suas dúvidas"
            onPress={() => {}}
          />
          <Divider />
          <ListRow
            icon="info"
            title="Sobre o App"
            subtitle="Versão 1.0.0"
            onPress={() => {}}
          />
          <Divider />
          <ListRow
            icon="file-text"
            title="Termos de Uso"
            subtitle="Leia os termos"
            onPress={() => Linking.openURL('https://1dollar.tech/terms')}
          />
          <Divider />
          <ListRow
            icon="shield"
            title="Política de Privacidade"
            subtitle="Como protegemos seus dados"
            onPress={() => Linking.openURL('https://1dollar.tech/privacy')}
          />
        </Box>

        <Box className="rounded-2xl border border-outline-200 bg-background-0 px-4 shadow-soft-1">
          <ListRow
            icon="log-out"
            title="Sair"
            subtitle="Encerrar sessão"
            onPress={handleLogout}
          />
        </Box>

        <Box className="items-center py-4">
          <Text className="text-typography-400 text-xs text-center">
            Finanças a Dois
          </Text>
          <Text className="text-typography-400 text-xs text-center mt-1">
            Construam o futuro financeiro de vocês, juntos
          </Text>
        </Box>
      </VStack>
    </Screen>

    <Modal
      visible={showEditModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowEditModal(false)}
    >
      <Pressable
        className="flex-1 bg-black/50 justify-end"
        onPress={() => setShowEditModal(false)}
      >
        <Pressable onPress={(e) => e.stopPropagation()}>
          <Box className="bg-background-0 rounded-t-3xl px-5 pt-6 pb-8">
            <VStack space="lg">
              <VStack space="xs">
                <Heading size="xl" className="text-typography-900">
                  Editar Nome do Casal
                </Heading>
                <Text className="text-typography-500">
                  Escolha um nome especial para vocês
                </Text>
              </VStack>

              <VStack space="xs">
                <Text className="text-typography-700 font-medium">Nome do Casal</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={nomeCasal}
                    onChangeText={setNomeCasal}
                    placeholder="Ex: Maria & João"
                    autoCapitalize="words"
                  />
                </Input>
              </VStack>

              <HStack space="md">
                <Button
                  onPress={() => setShowEditModal(false)}
                  variant="outline"
                  className="flex-1 rounded-full"
                >
                  <ButtonText>Cancelar</ButtonText>
                </Button>
                <Button
                  onPress={handleSaveCasal}
                  disabled={saving || !nomeCasal.trim()}
                  className="flex-1 rounded-full bg-brand border-brand"
                >
                  {saving ? (
                    <Spinner color="white" />
                  ) : (
                    <ButtonText className="text-typography-950">Salvar</ButtonText>
                  )}
                </Button>
              </HStack>
            </VStack>
          </Box>
        </Pressable>
      </Pressable>
    </Modal>
    </>
  );
}
