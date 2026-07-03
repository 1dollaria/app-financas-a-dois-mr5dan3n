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

export default function InvestimentosScreen({ user, casal }) {
  const [loading, setLoading] = useState(true);
  const [investimentos, setInvestimentos] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    tipo: '',
    instituicao: '',
    valor_investido: '',
    valor_atual: '',
    rentabilidade_percentual: '',
    data_aplicacao: '',
    data_vencimento: '',
    observacoes: '',
  });

  useEffect(() => {
    loadData();
  }, [user, casal]);

  const loadData = async () => {
    setLoading(true);
    const service = createDataService('investimentos');
    const filters = casal? { casal_id: casal.id } : {};
    const data = await service.findMany({
      filters,
      orderBy: { column: 'created_at', ascending: false },
    });
    setInvestimentos(data || []);
    setLoading(false);
  };

  const handleSubmit = async () => {
    const service = createDataService('investimentos');
    const payload = {
...formData,
      valor_investido: parseFloat(formData.valor_investido),
      valor_atual: formData.valor_atual? parseFloat(formData.valor_atual) : null,
      rentabilidade_percentual: formData.rentabilidade_percentual
? parseFloat(formData.rentabilidade_percentual)
        : null,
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
      tipo: '',
      instituicao: '',
      valor_investido: '',
      valor_atual: '',
      rentabilidade_percentual: '',
      data_aplicacao: '',
      data_vencimento: '',
      observacoes: '',
    });
    loadData();
  };

  const handleEdit = (inv) => {
    setEditing(inv);
    setFormData({
      nome: inv.nome,
      tipo: inv.tipo,
      instituicao: inv.instituicao || '',
      valor_investido: inv.valor_investido.toString(),
      valor_atual: inv.valor_atual?.toString() || '',
      rentabilidade_percentual: inv.rentabilidade_percentual?.toString() || '',
      data_aplicacao: inv.data_aplicacao,
      data_vencimento: inv.data_vencimento || '',
      observacoes: inv.observacoes || '',
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    const ok = await confirmAsync({
      title: 'Excluir investimento',
      message: 'Deseja excluir este investimento?',
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (!ok) return;
    await createDataService('investimentos').delete(id);
    loadData();
  };

  if (loading) {
    return (
      <Screen title="Investimentos">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" />
        </Box>
      </Screen>
    );
  }

  return (
    <Screen title="Investimentos" subtitle="Acompanhe o patrimônio do casal" onRefresh={loadData}>
      <VStack space="lg">
        <Button onPress={() => setModalOpen(true)} className="rounded-full bg-brand border-brand">
          <HStack space="xs" className="items-center">
            <Feather name="plus" size={20} color="#0a0a0a" />
            <ButtonText className="text-typography-950">Novo Investimento</ButtonText>
          </HStack>
        </Button>

        {investimentos.length === 0? (
          <EmptyState
            icon="trending-up"
            title="Nenhum investimento cadastrado"
            description="Registre os investimentos do casal e acompanhe a rentabilidade"
            actionLabel="Adicionar investimento"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <VStack space="md">
            {investimentos.map((inv) => {
              const rentabilidade = inv.rentabilidade_percentual
? parseFloat(inv.rentabilidade_percentual)
                : 0;
              return (
                <Box
                  key={inv.id}
                  className="rounded-2xl border border-outline-200 bg-background-0 p-4 shadow-soft-1"
                >
                  <VStack space="md">
                    <HStack className="justify-between items-start">
                      <VStack space="xs" className="flex-1">
                        <Heading size="md" className="text-typography-900">
                          {inv.nome}
                        </Heading>
                        <Text className="text-typography-500 text-sm">
                          {inv.tipo} {inv.instituicao && `• ${inv.instituicao}`}
                        </Text>
                      </VStack>
                      <Badge action={rentabilidade >= 0? 'success' : 'error'}>
                        <BadgeText>{rentabilidade.toFixed(2)}%</BadgeText>
                      </Badge>
                    </HStack>

                    <HStack space="md" className="flex-wrap">
                      <VStack space="xs">
                        <Text className="text-typography-500 text-xs">Investido</Text>
                        <Text className="text-typography-900 font-semibold">
                          R$ {parseFloat(inv.valor_investido).toFixed(2)}
                        </Text>
                      </VStack>
                      <VStack space="xs">
                        <Text className="text-typography-500 text-xs">Atual</Text>
                        <Text className="text-typography-900 font-semibold">
                          R$ {parseFloat(inv.valor_atual || inv.valor_investido).toFixed(2)}
                        </Text>
                      </VStack>
                      <VStack space="xs">
                        <Text className="text-typography-500 text-xs">Aplicação</Text>
                        <Text className="text-typography-900 font-semibold">
                          {new Date(inv.data_aplicacao).toLocaleDateString('pt-BR')}
                        </Text>
                      </VStack>
                    </HStack>

                    <Divider />

                    <HStack space="sm">
                      <Button
                        onPress={() => handleEdit(inv)}
                        variant="outline"
                        className="rounded-full flex-1"
                      >
                        <HStack space="xs" className="items-center">
                          <Feather name="edit-2" size={16} color="#525252" />
                          <ButtonText>Editar</ButtonText>
                        </HStack>
                      </Button>
                      <Button
                        onPress={() => handleDelete(inv.id)}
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
                {editing? 'Editar Investimento' : 'Novo Investimento'}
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
                  placeholder="Ex: Tesouro Direto"
                />
              </Input>
            </VStack>

            <HStack space="sm">
              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Tipo</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.tipo}
                    onChangeText={(v) => setFormData({...formData, tipo: v })}
                    placeholder="Renda Fixa"
                  />
                </Input>
              </VStack>

              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Instituição</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.instituicao}
                    onChangeText={(v) => setFormData({...formData, instituicao: v })}
                    placeholder="Banco"
                  />
                </Input>
              </VStack>
            </HStack>

            <HStack space="sm">
              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Investido (R$)</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.valor_investido}
                    onChangeText={(v) => setFormData({...formData, valor_investido: v })}
                    placeholder="10000"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>

              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Atual (R$)</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.valor_atual}
                    onChangeText={(v) => setFormData({...formData, valor_atual: v })}
                    placeholder="10500"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>
            </HStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Rentabilidade (%)</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.rentabilidade_percentual}
                  onChangeText={(v) => setFormData({...formData, rentabilidade_percentual: v })}
                  placeholder="5.0"
                  keyboardType="numeric"
                />
              </Input>
            </VStack>

            <HStack space="sm">
              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Data Aplicação</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.data_aplicacao}
                    onChangeText={(v) => setFormData({...formData, data_aplicacao: v })}
                    placeholder="AAAA-MM-DD"
                  />
                </Input>
              </VStack>

              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Vencimento</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.data_vencimento}
                    onChangeText={(v) => setFormData({...formData, data_vencimento: v })}
                    placeholder="AAAA-MM-DD"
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
