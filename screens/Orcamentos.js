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

export default function OrcamentosScreen({ user, casal }) {
  const [loading, setLoading] = useState(true);
  const [orcamentos, setOrcamentos] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    mes: '',
    ano: '',
    categoria: '',
    valor_planejado: '',
    valor_gasto: '',
  });

  useEffect(() => {
    loadData();
  }, [user, casal]);

  const loadData = async () => {
    setLoading(true);
    const service = createDataService('orcamentos');
    const filters = casal? { casal_id: casal.id } : {};
    const data = await service.findMany({
      filters,
      orderBy: { column: 'created_at', ascending: false },
    });
    setOrcamentos(data || []);
    setLoading(false);
  };

  const handleSubmit = async () => {
    const service = createDataService('orcamentos');
    const payload = {
...formData,
      mes: parseInt(formData.mes),
      ano: parseInt(formData.ano),
      valor_planejado: parseFloat(formData.valor_planejado),
      valor_gasto: formData.valor_gasto? parseFloat(formData.valor_gasto) : 0,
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
      mes: '',
      ano: '',
      categoria: '',
      valor_planejado: '',
      valor_gasto: '',
    });
    loadData();
  };

  const handleEdit = (orc) => {
    setEditing(orc);
    setFormData({
      mes: orc.mes.toString(),
      ano: orc.ano.toString(),
      categoria: orc.categoria,
      valor_planejado: orc.valor_planejado.toString(),
      valor_gasto: orc.valor_gasto?.toString() || '0',
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    const ok = await confirmAsync({
      title: 'Excluir orçamento',
      message: 'Deseja excluir este orçamento?',
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (!ok) return;
    await createDataService('orcamentos').delete(id);
    loadData();
  };

  if (loading) {
    return (
      <Screen title="Orçamentos">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" />
        </Box>
      </Screen>
    );
  }

  return (
    <Screen title="Orçamentos" subtitle="Planeje os gastos mensais" onRefresh={loadData}>
      <VStack space="lg">
        <Button onPress={() => setModalOpen(true)} className="rounded-full bg-brand border-brand">
          <HStack space="xs" className="items-center">
            <Feather name="plus" size={20} color="#0a0a0a" />
            <ButtonText className="text-typography-950">Novo Orçamento</ButtonText>
          </HStack>
        </Button>

        {orcamentos.length === 0? (
          <EmptyState
            icon="pie-chart"
            title="Nenhum orçamento cadastrado"
            description="Crie orçamentos mensais por categoria para controlar os gastos"
            actionLabel="Criar orçamento"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <VStack space="md">
            {orcamentos.map((orc) => {
              const progresso =
                orc.valor_gasto && orc.valor_planejado
? (parseFloat(orc.valor_gasto) / parseFloat(orc.valor_planejado)) * 100
                  : 0;
              const excedeu = progresso > 100;
              return (
                <Box
                  key={orc.id}
                  className="rounded-2xl border border-outline-200 bg-background-0 p-4 shadow-soft-1"
                >
                  <VStack space="md">
                    <HStack className="justify-between items-start">
                      <VStack space="xs" className="flex-1">
                        <Heading size="md" className="text-typography-900">
                          {orc.categoria}
                        </Heading>
                        <Text className="text-typography-500 text-sm">
                          {orc.mes}/{orc.ano}
                        </Text>
                      </VStack>
                      <Badge action={excedeu? 'error' : 'success'}>
                        <BadgeText>{progresso.toFixed(0)}%</BadgeText>
                      </Badge>
                    </HStack>

                    <VStack space="sm">
                      <HStack className="justify-between">
                        <Text className="text-typography-500 text-sm">Gasto</Text>
                        <Text className="text-typography-900 font-semibold">
                          R$ {parseFloat(orc.valor_gasto || 0).toFixed(2)} / R${' '}
                          {parseFloat(orc.valor_planejado).toFixed(2)}
                        </Text>
                      </HStack>
                      <ProgressBar value={Math.min(progresso, 100)} label="" valueLabel="" />
                    </VStack>

                    <Divider />

                    <HStack space="sm">
                      <Button
                        onPress={() => handleEdit(orc)}
                        variant="outline"
                        className="rounded-full flex-1"
                      >
                        <HStack space="xs" className="items-center">
                          <Feather name="edit-2" size={16} color="#525252" />
                          <ButtonText>Editar</ButtonText>
                        </HStack>
                      </Button>
                      <Button
                        onPress={() => handleDelete(orc.id)}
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
                {editing? 'Editar Orçamento' : 'Novo Orçamento'}
              </Heading>
              <Pressable onPress={() => setModalOpen(false)} hitSlop={8}>
                <Feather name="x" size={24} color="#525252" />
              </Pressable>
            </HStack>
          </Box>

          <VStack space="md" className="px-5 py-6">
            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Categoria</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.categoria}
                  onChangeText={(v) => setFormData({...formData, categoria: v })}
                  placeholder="Ex: Alimentação"
                />
              </Input>
            </VStack>

            <HStack space="sm">
              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Mês</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.mes}
                    onChangeText={(v) => setFormData({...formData, mes: v })}
                    placeholder="1-12"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>

              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Ano</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.ano}
                    onChangeText={(v) => setFormData({...formData, ano: v })}
                    placeholder="2024"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>
            </HStack>

            <HStack space="sm">
              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Planejado (R$)</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.valor_planejado}
                    onChangeText={(v) => setFormData({...formData, valor_planejado: v })}
                    placeholder="1000"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>

              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Gasto (R$)</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.valor_gasto}
                    onChangeText={(v) => setFormData({...formData, valor_gasto: v })}
                    placeholder="0"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>
            </HStack>

            <Button onPress={handleSubmit} className="rounded-full bg-brand border-brand mt-4">
              <ButtonText className="text-typography-950">{editing? 'Salvar' : 'Criar'}</ButtonText>
            </Button>
          </VStack>
        </Box>
      </Modal>
    </Screen>
  );
}
