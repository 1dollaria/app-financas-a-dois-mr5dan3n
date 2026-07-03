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
import { Screen, EmptyState, confirmAsync } from '@/components/layout';
import { createDataService } from '@/services/dollarServices';

export default function DespesasScreen({ user, casal }) {
  const [loading, setLoading] = useState(true);
  const [despesas, setDespesas] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    descricao: '',
    valor: '',
    categoria: '',
    data_despesa: '',
    responsavel_pagamento: '',
    divisao_percentual: '50',
    recorrente: false,
    frequencia: '',
  });

  useEffect(() => {
    loadData();
  }, [user, casal]);

  const loadData = async () => {
    setLoading(true);
    const service = createDataService('despesas_compartilhadas');
    const filters = casal? { casal_id: casal.id } : {};
    const data = await service.findMany({
      filters,
      orderBy: { column: 'data_despesa', ascending: false },
    });
    setDespesas(data || []);
    setLoading(false);
  };

  const handleSubmit = async () => {
    const service = createDataService('despesas_compartilhadas');
    const payload = {
...formData,
      valor: parseFloat(formData.valor),
      divisao_percentual: parseFloat(formData.divisao_percentual),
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
      descricao: '',
      valor: '',
      categoria: '',
      data_despesa: '',
      responsavel_pagamento: '',
      divisao_percentual: '50',
      recorrente: false,
      frequencia: '',
    });
    loadData();
  };

  const handleEdit = (desp) => {
    setEditing(desp);
    setFormData({
      descricao: desp.descricao,
      valor: desp.valor.toString(),
      categoria: desp.categoria || '',
      data_despesa: desp.data_despesa,
      responsavel_pagamento: desp.responsavel_pagamento || '',
      divisao_percentual: desp.divisao_percentual?.toString() || '50',
      recorrente: desp.recorrente || false,
      frequencia: desp.frequencia || '',
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    const ok = await confirmAsync({
      title: 'Excluir despesa',
      message: 'Deseja excluir esta despesa?',
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (!ok) return;
    await createDataService('despesas_compartilhadas').delete(id);
    loadData();
  };

  if (loading) {
    return (
      <Screen title="Despesas">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" />
        </Box>
      </Screen>
    );
  }

  return (
    <Screen title="Despesas Compartilhadas" subtitle="Gerencie os gastos do casal" onRefresh={loadData}>
      <VStack space="lg">
        <Button onPress={() => setModalOpen(true)} className="rounded-full bg-brand border-brand">
          <HStack space="xs" className="items-center">
            <Feather name="plus" size={20} color="#0a0a0a" />
            <ButtonText className="text-typography-950">Nova Despesa</ButtonText>
          </HStack>
        </Button>

        {despesas.length === 0? (
          <EmptyState
            icon="credit-card"
            title="Nenhuma despesa cadastrada"
            description="Registre as despesas compartilhadas do casal"
            actionLabel="Adicionar despesa"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <VStack space="md">
            {despesas.map((desp) => (
              <Box
                key={desp.id}
                className="rounded-2xl border border-outline-200 bg-background-0 p-4 shadow-soft-1"
              >
                <VStack space="md">
                  <HStack className="justify-between items-start">
                    <VStack space="xs" className="flex-1">
                      <Heading size="md" className="text-typography-900">
                        {desp.descricao}
                      </Heading>
                      <Text className="text-typography-500 text-sm">
                        {desp.categoria || 'Sem categoria'} •{' '}
                        {new Date(desp.data_despesa).toLocaleDateString('pt-BR')}
                      </Text>
                    </VStack>
                    <Badge action="error">
                      <BadgeText>R$ {parseFloat(desp.valor).toFixed(2)}</BadgeText>
                    </Badge>
                  </HStack>

                  <HStack space="md" className="flex-wrap">
                    {desp.responsavel_pagamento && (
                      <HStack space="xs" className="items-center">
                        <Feather name="user" size={14} color="#737373" />
                        <Text className="text-typography-500 text-xs">{desp.responsavel_pagamento}</Text>
                      </HStack>
                    )}
                    <HStack space="xs" className="items-center">
                      <Feather name="percent" size={14} color="#737373" />
                      <Text className="text-typography-500 text-xs">
                        Divisão: {parseFloat(desp.divisao_percentual || 50).toFixed(0)}%
                      </Text>
                    </HStack>
                    {desp.recorrente && (
                      <Badge action="info">
                        <BadgeText>Recorrente</BadgeText>
                      </Badge>
                    )}
                  </HStack>

                  <Divider />

                  <HStack space="sm">
                    <Button
                      onPress={() => handleEdit(desp)}
                      variant="outline"
                      className="rounded-full flex-1"
                    >
                      <HStack space="xs" className="items-center">
                        <Feather name="edit-2" size={16} color="#525252" />
                        <ButtonText>Editar</ButtonText>
                      </HStack>
                    </Button>
                    <Button
                      onPress={() => handleDelete(desp.id)}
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
            ))}
          </VStack>
        )}
      </VStack>

      <Modal visible={modalOpen} animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <Box className="flex-1 bg-background-50">
          <Box className="bg-background-0 border-b border-outline-200 px-5 py-4">
            <HStack className="justify-between items-center">
              <Heading size="lg" className="text-typography-900">
                {editing? 'Editar Despesa' : 'Nova Despesa'}
              </Heading>
              <Pressable onPress={() => setModalOpen(false)} hitSlop={8}>
                <Feather name="x" size={24} color="#525252" />
              </Pressable>
            </HStack>
          </Box>

          <VStack space="md" className="px-5 py-6">
            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Descrição</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.descricao}
                  onChangeText={(v) => setFormData({...formData, descricao: v })}
                  placeholder="Ex: Aluguel"
                />
              </Input>
            </VStack>

            <HStack space="sm">
              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Valor (R$)</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.valor}
                    onChangeText={(v) => setFormData({...formData, valor: v })}
                    placeholder="1500"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>

              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Categoria</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.categoria}
                    onChangeText={(v) => setFormData({...formData, categoria: v })}
                    placeholder="Moradia"
                  />
                </Input>
              </VStack>
            </HStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Data</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.data_despesa}
                  onChangeText={(v) => setFormData({...formData, data_despesa: v })}
                  placeholder="AAAA-MM-DD"
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Responsável Pagamento</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.responsavel_pagamento}
                  onChangeText={(v) => setFormData({...formData, responsavel_pagamento: v })}
                  placeholder="Nome"
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Divisão (%)</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.divisao_percentual}
                  onChangeText={(v) => setFormData({...formData, divisao_percentual: v })}
                  placeholder="50"
                  keyboardType="numeric"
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
