import { useState, useEffect } from 'react';
import { Pressable, Modal } from 'react-native';
import { Box } from '@/components/ui/box';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Button, ButtonText } from '@/components/ui/button';
import { Input, InputField } from '@/components/ui/input';
import { Badge, BadgeText } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { Divider } from '@/components/ui/divider';
import { Feather } from '@expo/vector-icons';
import { Screen, EmptyState, ProgressBar, confirmAsync } from '@/components/layout';
import { createDataService } from '@/services/dollarServices';

export default function PoupancasScreen({ user, casal }) {
  const [loading, setLoading] = useState(true);
  const [poupancas, setPoupancas] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    objetivo: '',
    valor_alvo: '',
    saldo_atual: '',
    contribuicao_mensal: '',
    data_inicio: '',
  });

  useEffect(() => {
    loadData();
  }, [user, casal]);

  const loadData = async () => {
    setLoading(true);
    const service = createDataService('poupancas');
    const filters = casal? { casal_id: casal.id } : {};
    const data = await service.findMany({
      filters,
      orderBy: { column: 'created_at', ascending: false },
    });
    setPoupancas(data || []);
    setLoading(false);
  };

  const handleSubmit = async () => {
    const service = createDataService('poupancas');
    const payload = {
...formData,
      valor_alvo: parseFloat(formData.valor_alvo),
      saldo_atual: formData.saldo_atual? parseFloat(formData.saldo_atual) : 0,
      contribuicao_mensal: formData.contribuicao_mensal? parseFloat(formData.contribuicao_mensal) : null,
      user_id: user.id,
      casal_id: casal?.id || null,
    };
    if (editing) {
      await service.update(editing.id, payload);
    } else {
      await service.create(payload);
    }
    setModalOpen(false);
    setEditing(null);
    setFormData({
      nome: '',
      objetivo: '',
      valor_alvo: '',
      saldo_atual: '',
      contribuicao_mensal: '',
      data_inicio: '',
    });
    loadData();
  };

  const handleEdit = (poup) => {
    setEditing(poup);
    setFormData({
      nome: poup.nome,
      objetivo: poup.objetivo || '',
      valor_alvo: poup.valor_alvo.toString(),
      saldo_atual: poup.saldo_atual?.toString() || '0',
      contribuicao_mensal: poup.contribuicao_mensal?.toString() || '',
      data_inicio: poup.data_inicio,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    const ok = await confirmAsync({
      title: 'Excluir poupança',
      message: 'Deseja excluir esta poupança?',
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (!ok) return;
    await createDataService('poupancas').delete(id);
    loadData();
  };

  if (loading) {
    return (
      <Screen title="Poupanças">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" />
        </Box>
      </Screen>
    );
  }

  return (
    <Screen title="Poupanças" subtitle="Gerencie as reservas do casal" onRefresh={loadData}>
      <VStack space="lg">
        <Button onPress={() => setModalOpen(true)} className="rounded-full bg-brand border-brand">
          <HStack space="xs" className="items-center">
            <Feather name="plus" size={20} color="#0a0a0a" />
            <ButtonText className="text-typography-950">Nova Poupança</ButtonText>
          </HStack>
        </Button>

        {poupancas.length === 0? (
          <EmptyState
            icon="dollar-sign"
            title="Nenhuma poupança cadastrada"
            description="Crie uma poupança para guardar dinheiro com objetivos específicos"
            actionLabel="Criar poupança"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <VStack space="md">
            {poupancas.map((poup) => {
              const progresso =
                poup.saldo_atual && poup.valor_alvo
? (parseFloat(poup.saldo_atual) / parseFloat(poup.valor_alvo)) * 100
                  : 0;
              return (
                <Box
                  key={poup.id}
                  className="rounded-2xl border border-outline-200 bg-background-0 p-4 shadow-soft-1"
                >
                  <VStack space="md">
                    <HStack className="justify-between items-start">
                      <VStack space="xs" className="flex-1">
                        <Heading size="md" className="text-typography-900">
                          {poup.nome}
                        </Heading>
                        {poup.objetivo && (
                          <Text className="text-typography-500 text-sm">{poup.objetivo}</Text>
                        )}
                      </VStack>
                    </HStack>

                    <VStack space="sm">
                      <HStack className="justify-between">
                        <Text className="text-typography-500 text-sm">Saldo</Text>
                        <Text className="text-typography-900 font-semibold">
                          R$ {parseFloat(poup.saldo_atual || 0).toFixed(2)} / R${' '}
                          {parseFloat(poup.valor_alvo).toFixed(2)}
                        </Text>
                      </HStack>
                      <ProgressBar value={progresso} label="" valueLabel={`${progresso.toFixed(0)}%`} />
                    </VStack>

                    {poup.contribuicao_mensal && (
                      <HStack space="xs" className="items-center">
                        <Feather name="calendar" size={14} color="#737373" />
                        <Text className="text-typography-500 text-xs">
                          Contribuição mensal: R$ {parseFloat(poup.contribuicao_mensal).toFixed(2)}
                        </Text>
                      </HStack>
                    )}

                    <Divider />

                    <HStack space="sm">
                      <Button
                        onPress={() => handleEdit(poup)}
                        variant="outline"
                        className="rounded-full flex-1"
                      >
                        <HStack space="xs" className="items-center">
                          <Feather name="edit-2" size={16} color="#525252" />
                          <ButtonText>Editar</ButtonText>
                        </HStack>
                      </Button>
                      <Button
                        onPress={() => handleDelete(poup.id)}
                        variant="outline"
                        className="rounded-full flex-1"
                        action="negative"
                      >
                        <HStack space="xs" className="items-center">
                          <Feather name="trash-2" size={16} color="#dc2626" />
                          <ButtonText>Excluir</ButtonText>
                        </HStack>
                      </Button>
                    </HStack>
                  </VStack>
                </Box>
              );
            })}
          </VStack>
        )}
      </VStack>

      <Modal visible={modalOpen} animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <Box className="flex-1 bg-background-50">
          <Box className="bg-background-0 border-b border-outline-200 px-5 py-4">
            <HStack className="justify-between items-center">
              <Heading size="lg" className="text-typography-900">
                {editing? 'Editar Poupança' : 'Nova Poupança'}
              </Heading>
              <Pressable onPress={() => setModalOpen(false)} hitSlop={8}>
                <Feather name="x" size={24} color="#525252" />
              </Pressable>
            </HStack>
          </Box>

          <VStack space="md" className="px-5 py-6">
            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Nome</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.nome}
                  onChangeText={(v) => setFormData({...formData, nome: v })}
                  placeholder="Ex: Fundo de Emergência"
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Objetivo</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.objetivo}
                  onChangeText={(v) => setFormData({...formData, objetivo: v })}
                  placeholder="Descrição do objetivo"
                />
              </Input>
            </VStack>

            <HStack space="sm">
              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Valor Alvo (R$)</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.valor_alvo}
                    onChangeText={(v) => setFormData({...formData, valor_alvo: v })}
                    placeholder="20000"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>

              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Saldo Atual (R$)</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.saldo_atual}
                    onChangeText={(v) => setFormData({...formData, saldo_atual: v })}
                    placeholder="0"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>
            </HStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Contribuição Mensal (R$)</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.contribuicao_mensal}
                  onChangeText={(v) => setFormData({...formData, contribuicao_mensal: v })}
                  placeholder="500"
                  keyboardType="numeric"
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Data Início</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.data_inicio}
                  onChangeText={(v) => setFormData({...formData, data_inicio: v })}
                  placeholder="AAAA-MM-DD"
                />
              </Input>
            </VStack>

            <Button onPress={handleSubmit} className="rounded-full bg-brand border-brand mt-4">
              <ButtonText className="text-typography-950">{editing? 'Salvar' : 'Criar'}</ButtonText>
            </Button>
          </VStack>
        </Box>
      </Modal>
    </Screen>
  );
}
