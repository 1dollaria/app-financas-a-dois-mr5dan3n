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

export default function MetasScreen({ user, casal }) {
  const [loading, setLoading] = useState(true);
  const [metas, setMetas] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    valor_alvo: '',
    valor_atual: '',
    data_inicio: '',
    data_alvo: '',
    categoria: '',
    prioridade: '1',
  });

  useEffect(() => {
    loadData();
  }, [user, casal]);

  const loadData = async () => {
    if (!casal?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const service = createDataService('metas_financeiras');
    const filters = { casal_id: casal.id };
    const data = await service.findMany({
      filters,
      orderBy: { column: 'created_at', ascending: false },
    });
    setMetas(data || []);
    setLoading(false);
  };

  const handleSubmit = async () => {
    const service = createDataService('metas_financeiras');
    const payload = {
...formData,
      valor_alvo: parseFloat(formData.valor_alvo),
      valor_atual: formData.valor_atual? parseFloat(formData.valor_atual) : 0,
      prioridade: parseInt(formData.prioridade),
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
      titulo: '',
      descricao: '',
      valor_alvo: '',
      valor_atual: '',
      data_inicio: '',
      data_alvo: '',
      categoria: '',
      prioridade: '1',
    });
    loadData();
  };

  const handleEdit = (meta) => {
    setEditing(meta);
    setFormData({
      titulo: meta.titulo,
      descricao: meta.descricao || '',
      valor_alvo: meta.valor_alvo.toString(),
      valor_atual: meta.valor_atual?.toString() || '0',
      data_inicio: meta.data_inicio,
      data_alvo: meta.data_alvo || '',
      categoria: meta.categoria || '',
      prioridade: meta.prioridade?.toString() || '1',
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    const ok = await confirmAsync({
      title: 'Excluir meta',
      message: 'Deseja excluir esta meta?',
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (!ok) return;
    await createDataService('metas_financeiras').delete(id);
    loadData();
  };

  if (loading) {
    return (
      <Screen title="Metas Financeiras">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" />
        </Box>
      </Screen>
    );
  }

  return (
    <Screen title="Metas Financeiras" subtitle="Planeje e acompanhe seus objetivos" onRefresh={loadData}>
      <VStack space="lg">
        <Button onPress={() => setModalOpen(true)} className="rounded-full bg-brand border-brand">
          <HStack space="xs" className="items-center">
            <Feather name="plus" size={20} color="#0a0a0a" />
            <ButtonText className="text-typography-950">Nova Meta</ButtonText>
          </HStack>
        </Button>

        {metas.length === 0? (
          <EmptyState
            icon="target"
            title="Nenhuma meta cadastrada"
            description="Crie sua primeira meta financeira e comece a planejar o futuro!"
            actionLabel="Criar meta"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <VStack space="md">
            {metas.map((meta) => {
              const progresso =
                meta.valor_atual && meta.valor_alvo
? (parseFloat(meta.valor_atual) / parseFloat(meta.valor_alvo)) * 100
                  : 0;
              return (
                <Box
                  key={meta.id}
                  className="rounded-2xl border border-outline-200 bg-background-0 p-4 shadow-soft-1"
                >
                  <VStack space="md">
                    <HStack className="justify-between items-start">
                      <VStack space="xs" className="flex-1">
                        <Heading size="md" className="text-typography-900">
                          {meta.titulo}
                        </Heading>
                        {meta.descricao && (
                          <Text className="text-typography-500 text-sm">{meta.descricao}</Text>
                        )}
                      </VStack>
                      <Badge action="info">
                        <BadgeText>{meta.status || 'em andamento'}</BadgeText>
                      </Badge>
                    </HStack>

                    <VStack space="sm">
                      <HStack className="justify-between">
                        <Text className="text-typography-500 text-sm">Progresso</Text>
                        <Text className="text-typography-900 font-semibold">
                          R$ {parseFloat(meta.valor_atual || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / R${' '}
                          {parseFloat(meta.valor_alvo).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </Text>
                      </HStack>
                      <ProgressBar value={progresso} label="" valueLabel={`${progresso.toFixed(0)}%`} />
                    </VStack>

                    <HStack space="md" className="flex-wrap">
                      {meta.categoria && (
                        <HStack space="xs" className="items-center">
                          <Feather name="tag" size={14} color="#737373" />
                          <Text className="text-typography-500 text-xs">{meta.categoria}</Text>
                        </HStack>
                      )}
                      {meta.data_alvo && (
                        <HStack space="xs" className="items-center">
                          <Feather name="calendar" size={14} color="#737373" />
                          <Text className="text-typography-500 text-xs">
                            {new Date(meta.data_alvo).toLocaleDateString('pt-BR')}
                          </Text>
                        </HStack>
                      )}
                    </HStack>

                    <Divider />

                    <HStack space="sm">
                      <Button
                        onPress={() => handleEdit(meta)}
                        variant="outline"
                        className="rounded-full flex-1"
                      >
                        <HStack space="xs" className="items-center">
                          <Feather name="edit-2" size={16} color="#525252" />
                          <ButtonText>Editar</ButtonText>
                        </HStack>
                      </Button>
                      <Button
                        onPress={() => handleDelete(meta.id)}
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
                {editing? 'Editar Meta' : 'Nova Meta'}
              </Heading>
              <Pressable onPress={() => setModalOpen(false)} hitSlop={8}>
                <Feather name="x" size={24} color="#525252" />
              </Pressable>
            </HStack>
          </Box>

          <VStack space="md" className="px-5 py-6">
            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Título</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.titulo}
                  onChangeText={(v) => setFormData({...formData, titulo: v })}
                  placeholder="Ex: Casamento dos Sonhos"
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Descrição</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.descricao}
                  onChangeText={(v) => setFormData({...formData, descricao: v })}
                  placeholder="Detalhes da meta"
                  multiline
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
                    placeholder="35000"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>

              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Valor Atual (R$)</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.valor_atual}
                    onChangeText={(v) => setFormData({...formData, valor_atual: v })}
                    placeholder="0"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>
            </HStack>

            <HStack space="sm">
              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Data Início</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.data_inicio}
                    onChangeText={(v) => setFormData({...formData, data_inicio: v })}
                    placeholder="AAAA-MM-DD"
                  />
                </Input>
              </VStack>

              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Data Alvo</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.data_alvo}
                    onChangeText={(v) => setFormData({...formData, data_alvo: v })}
                    placeholder="AAAA-MM-DD"
                  />
                </Input>
              </VStack>
            </HStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Categoria</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.categoria}
                  onChangeText={(v) => setFormData({...formData, categoria: v })}
                  placeholder="Ex: Casamento, Casa, Viagem"
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Prioridade (1-5)</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.prioridade}
                  onChangeText={(v) => setFormData({...formData, prioridade: v })}
                  placeholder="1"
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
