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

export default function ReceitasScreen({ user, casal }) {
  const [loading, setLoading] = useState(true);
  const [receitas, setReceitas] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    descricao: '',
    valor: '',
    fonte: '',
    data_receita: '',
    responsavel: '',
    recorrente: false,
    frequencia: '',
  });

  useEffect(() => {
    loadData();
  }, [user, casal]);

  const loadData = async () => {
    setLoading(true);
    const service = createDataService('receitas_compartilhadas');
    const filters = casal? { casal_id: casal.id } : {};
    const data = await service.findMany({
      filters,
      orderBy: { column: 'data_receita', ascending: false },
    });
    setReceitas(data || []);
    setLoading(false);
  };

  const handleSubmit = async () => {
    const service = createDataService('receitas_compartilhadas');
    const payload = {
...formData,
      valor: parseFloat(formData.valor),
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
      fonte: '',
      data_receita: '',
      responsavel: '',
      recorrente: false,
      frequencia: '',
    });
    loadData();
  };

  const handleEdit = (rec) => {
    setEditing(rec);
    setFormData({
      descricao: rec.descricao,
      valor: rec.valor.toString(),
      fonte: rec.fonte || '',
      data_receita: rec.data_receita,
      responsavel: rec.responsavel || '',
      recorrente: rec.recorrente || false,
      frequencia: rec.frequencia || '',
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    const ok = await confirmAsync({
      title: 'Excluir receita',
      message: 'Deseja excluir esta receita?',
      confirmLabel: 'Excluir',
      destructive: true,
    });
    if (!ok) return;
    await createDataService('receitas_compartilhadas').delete(id);
    loadData();
  };

  if (loading) {
    return (
      <Screen title="Receitas">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" />
        </Box>
      </Screen>
    );
  }

  return (
    <Screen title="Receitas Compartilhadas" subtitle="Acompanhe as entradas do casal" onRefresh={loadData}>
      <VStack space="lg">
        <Button onPress={() => setModalOpen(true)} className="rounded-full bg-brand border-brand">
          <HStack space="xs" className="items-center">
            <Feather name="plus" size={20} color="#0a0a0a" />
            <ButtonText className="text-typography-950">Nova Receita</ButtonText>
          </HStack>
        </Button>

        {receitas.length === 0? (
          <EmptyState
            icon="trending-up"
            title="Nenhuma receita cadastrada"
            description="Registre as receitas compartilhadas do casal"
            actionLabel="Adicionar receita"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <VStack space="md">
            {receitas.map((rec) => (
              <Box
                key={rec.id}
                className="rounded-2xl border border-outline-200 bg-background-0 p-4 shadow-soft-1"
              >
                <VStack space="md">
                  <HStack className="justify-between items-start">
                    <VStack space="xs" className="flex-1">
                      <Heading size="md" className="text-typography-900">
                        {rec.descricao}
                      </Heading>
                      <Text className="text-typography-500 text-sm">
                        {rec.fonte || 'Sem fonte'} • {new Date(rec.data_receita).toLocaleDateString('pt-BR')}
                      </Text>
                    </VStack>
                    <Badge action="success">
                      <BadgeText>R$ {parseFloat(rec.valor).toFixed(2)}</BadgeText>
                    </Badge>
                  </HStack>

                  <HStack space="md" className="flex-wrap">
                    {rec.responsavel && (
                      <HStack space="xs" className="items-center">
                        <Feather name="user" size={14} color="#737373" />
                        <Text className="text-typography-500 text-xs">{rec.responsavel}</Text>
                      </HStack>
                    )}
                    {rec.recorrente && (
                      <Badge action="info">
                        <BadgeText>Recorrente</BadgeText>
                      </Badge>
                    )}
                  </HStack>

                  <Divider />

                  <HStack space="sm">
                    <Button
                      onPress={() => handleEdit(rec)}
                      variant="outline"
                      className="rounded-full flex-1"
                    >
                      <HStack space="xs" className="items-center">
                        <Feather name="edit-2" size={16} color="#525252" />
                        <ButtonText>Editar</ButtonText>
                      </HStack>
                    </Button>
                    <Button
                      onPress={() => handleDelete(rec.id)}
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
                {editing? 'Editar Receita' : 'Nova Receita'}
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
                  placeholder="Ex: Salário"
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
                    placeholder="5000"
                    keyboardType="numeric"
                  />
                </Input>
              </VStack>

              <VStack space="xs" className="flex-1">
                <Text className="text-typography-700 font-medium">Fonte</Text>
                <Input variant="outline" className="rounded-xl">
                  <InputField
                    value={formData.fonte}
                    onChangeText={(v) => setFormData({...formData, fonte: v })}
                    placeholder="Empresa"
                  />
                </Input>
              </VStack>
            </HStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Data</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.data_receita}
                  onChangeText={(v) => setFormData({...formData, data_receita: v })}
                  placeholder="AAAA-MM-DD"
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Responsável</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={formData.responsavel}
                  onChangeText={(v) => setFormData({...formData, responsavel: v })}
                  placeholder="Nome"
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
