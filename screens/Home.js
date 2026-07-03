import { useState, useEffect, useMemo } from 'react';
import { ScrollView } from 'react-native';
import { Box } from '@/components/ui/box';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Divider } from '@/components/ui/divider';
import { Spinner } from '@/components/ui/spinner';
import { Badge, BadgeText } from '@/components/ui/badge';
import {
  Screen,
  HeroBanner,
  SectionHeader,
  StatCard,
  ListRow,
  BarChart,
  ProgressBar,
  EmptyState,
} from '@/components/layout';
import { createDataService } from '@/services/dollarServices';

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function HomeScreen({ user, casal }) {
  const [loading, setLoading] = useState(true);
  const [metas, setMetas] = useState([]);
  const [despesas, setDespesas] = useState([]);
  const [receitas, setReceitas] = useState([]);
  const [investimentos, setInvestimentos] = useState([]);
  const [notificacoes, setNotificacoes] = useState([]);

  useEffect(() => {
    loadData();
  }, [user, casal]);

  const loadData = async () => {
    setLoading(true);
    const filters = casal? { casal_id: casal.id } : {};

    const [metasData, despesasData, receitasData, investData, notifData] = await Promise.all([
      createDataService('metas_financeiras').findMany({
        filters,
        orderBy: { column: 'created_at', ascending: false },
        limit: 5,
      }),
      createDataService('despesas_compartilhadas').findMany({
        filters,
        orderBy: { column: 'data_despesa', ascending: false },
        limit: 10,
      }),
      createDataService('receitas_compartilhadas').findMany({
        filters,
        orderBy: { column: 'data_receita', ascending: false },
        limit: 10,
      }),
      createDataService('investimentos').findMany({
        filters,
        orderBy: { column: 'created_at', ascending: false },
        limit: 5,
      }),
      createDataService('notificacoes').findMany({
        filters: { user_id: user.id, lida: false },
        orderBy: { column: 'created_at', ascending: false },
        limit: 3,
      }),
    ]);

    setMetas(metasData || []);
    setDespesas(despesasData || []);
    setReceitas(receitasData || []);
    setInvestimentos(investData || []);
    setNotificacoes(notifData || []);
    setLoading(false);
  };

  const totalDespesas = useMemo(
    () => despesas.reduce((sum, d) => sum + parseFloat(d.valor || 0), 0),
    [despesas]
  );

  const totalReceitas = useMemo(
    () => receitas.reduce((sum, r) => sum + parseFloat(r.valor || 0), 0),
    [receitas]
  );

  const totalInvestido = useMemo(
    () => investimentos.reduce((sum, i) => sum + parseFloat(i.valor_investido || 0), 0),
    [investimentos]
  );

  const metasAtivas = useMemo(
    () => metas.filter((m) => m.status!== 'concluida').length,
    [metas]
  );

  const despesasChartData = useMemo(() => {
    const grouped = {};
    despesas.forEach((d) => {
      const cat = d.categoria || 'Outros';
      grouped[cat] = (grouped[cat] || 0) + parseFloat(d.valor || 0);
    });
    return Object.entries(grouped)
.map(([label, value]) => ({ label, value }))
.sort((a, b) => b.value - a.value)
.slice(0, 5);
  }, [despesas]);

  if (loading) {
    return (
      <Screen title="Carregando...">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" />
        </Box>
      </Screen>
    );
  }

  return (
    <Screen
      title={casal?.nome_casal || 'Olá!'}
      subtitle="Bem-vindo de volta ao Finanças a Dois"
      onRefresh={loadData}
    >
      <VStack space="lg">
        <HeroBanner
          image="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80&auto=format"
          subtitle="Planeje juntos"
          title="Construam o futuro financeiro de vocês"
          actionLabel="Ver metas"
          onAction={() => {}}
        />

        <VStack space="md">
          <SectionHeader title="Resumo Financeiro" />
          <HStack space="md" className="flex-wrap">
            <StatCard
              label="Receitas (mês)"
              value={`R$ ${formatCurrency(totalReceitas)}`}
              icon="trending-up"
              accent="success"
            />
            <StatCard
              label="Despesas (mês)"
              value={`R$ ${formatCurrency(totalDespesas)}`}
              icon="credit-card"
              accent="error"
            />
            <StatCard
              label="Investido"
              value={`R$ ${formatCurrency(totalInvestido)}`}
              icon="pie-chart"
            />
            <StatCard label="Metas Ativas" value={metasAtivas.toString()} icon="target" />
          </HStack>
        </VStack>

        {despesasChartData.length > 0 && (
          <VStack space="md">
            <SectionHeader title="Despesas por Categoria" />
            <BarChart title="Top 5 Categorias" data={despesasChartData} height={200} />
          </VStack>
        )}

        {metas.length > 0 && (
          <VStack space="md">
            <SectionHeader title="Metas em Andamento" actionLabel="Ver todas" onAction={() => {}} />
            <VStack space="sm">
              {metas.slice(0, 3).map((meta) => {
                const progresso = meta.valor_atual && meta.valor_alvo
? (parseFloat(meta.valor_atual) / parseFloat(meta.valor_alvo)) * 100
                  : 0;
                return (
                  <Box
                    key={meta.id}
                    className="rounded-2xl border border-outline-200 bg-background-0 p-4 shadow-soft-1"
                  >
                    <VStack space="sm">
                      <HStack className="justify-between items-start">
                        <VStack space="xs" className="flex-1">
                          <Text className="text-typography-900 font-semibold">{meta.titulo}</Text>
                          <Text className="text-typography-500 text-sm">
                            R$ {formatCurrency(parseFloat(meta.valor_atual || 0))} / R${' '}
                            {formatCurrency(parseFloat(meta.valor_alvo))}
                          </Text>
                        </VStack>
                        <Badge action="info">
                          <BadgeText>{meta.status || 'em andamento'}</BadgeText>
                        </Badge>
                      </HStack>
                      <ProgressBar
                        value={progresso}
                        label=""
                        valueLabel={`${progresso.toFixed(0)}%`}
                      />
                    </VStack>
                  </Box>
                );
              })}
            </VStack>
          </VStack>
        )}

        {notificacoes.length > 0 && (
          <VStack space="md">
            <SectionHeader title="Notificações" actionLabel="Ver todas" onAction={() => {}} />
            <Box className="rounded-2xl border border-outline-200 bg-background-0 px-4 shadow-soft-1">
              {notificacoes.map((notif, i) => (
                <Box key={notif.id}>
                  <ListRow
                    icon="bell"
                    title={notif.titulo}
                    subtitle={notif.mensagem}
                    badge="Nova"
                    badgeAction="warning"
                    onPress={() => {}}
                  />
                  {i < notificacoes.length - 1 && <Divider />}
                </Box>
              ))}
            </Box>
          </VStack>
        )}

        {despesas.length > 0 && (
          <VStack space="md">
            <SectionHeader title="Despesas Recentes" actionLabel="Ver todas" onAction={() => {}} />
            <Box className="rounded-2xl border border-outline-200 bg-background-0 px-4 shadow-soft-1">
              {despesas.slice(0, 5).map((desp, i) => (
                <Box key={desp.id}>
                  <ListRow
                    icon="credit-card"
                    title={desp.descricao}
                    subtitle={`${desp.categoria || 'Sem categoria'} • ${new Date(
                      desp.data_despesa
                    ).toLocaleDateString('pt-BR')}`}
                    badge={`R$ ${formatCurrency(parseFloat(desp.valor))}`}
                    badgeAction="error"
                    onPress={() => {}}
                  />
                  {i < Math.min(despesas.length, 5) - 1 && <Divider />}
                </Box>
              ))}
            </Box>
          </VStack>
        )}
      </VStack>
    </Screen>
  );
}
