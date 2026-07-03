import { useState, useEffect, useMemo } from 'react';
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
import { Screen, EmptyState, ChipRow } from '@/components/layout';
import { createDataService } from '@/services/dollarServices';

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

export default function CalendarioScreen({ user, casal }) {
  const [loading, setLoading] = useState(true);
  const [despesas, setDespesas] = useState([]);
  const [receitas, setReceitas] = useState([]);
  const [metas, setMetas] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [filterType, setFilterType] = useState('todos');

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  useEffect(() => {
    loadData();
  }, [user, casal]);

  const loadData = async () => {
    setLoading(true);
    const filters = casal? { casal_id: casal.id } : {};

    const [despesasData, receitasData, metasData] = await Promise.all([
      createDataService('despesas_compartilhadas').findMany({ filters }),
      createDataService('receitas_compartilhadas').findMany({ filters }),
      createDataService('metas_financeiras').findMany({ filters }),
    ]);

    setDespesas(despesasData || []);
    setReceitas(receitasData || []);
    setMetas(metasData || []);
    setLoading(false);
  };

  const eventsByDate = useMemo(() => {
    const map = {};

    despesas.forEach((d) => {
      if (d.data_despesa) {
        const key = d.data_despesa;
        if (!map[key]) map[key] = { despesas: [], receitas: [], metas: [] };
        map[key].despesas.push(d);
      }
    });

    receitas.forEach((r) => {
      if (r.data_receita) {
        const key = r.data_receita;
        if (!map[key]) map[key] = { despesas: [], receitas: [], metas: [] };
        map[key].receitas.push(r);
      }
    });

    metas.forEach((m) => {
      if (m.data_alvo) {
        const key = m.data_alvo;
        if (!map[key]) map[key] = { despesas: [], receitas: [], metas: [] };
        map[key].metas.push(m);
      }
    });

    return map;
  }, [despesas, receitas, metas]);

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const getDateKey = (day) => {
    const month = (currentMonth + 1).toString().padStart(2, '0');
    const dayStr = day.toString().padStart(2, '0');
    return `${currentYear}-${month}-${dayStr}`;
  };

  const getDayEvents = (day) => {
    const key = getDateKey(day);
    return eventsByDate[key] || { despesas: [], receitas: [], metas: [] };
  };

  const hasEvents = (day) => {
    const events = getDayEvents(day);
    return events.despesas.length > 0 || events.receitas.length > 0 || events.metas.length > 0;
  };

  const selectedDayEvents = useMemo(() => {
    if (!selectedDay) return { despesas: [], receitas: [], metas: [] };
    return getDayEvents(selectedDay);
  }, [selectedDay, eventsByDate]);

  const filteredEvents = useMemo(() => {
    if (filterType === 'todos') return selectedDayEvents;
    if (filterType === 'despesas') return {...selectedDayEvents, receitas: [], metas: [] };
    if (filterType === 'receitas') return {...selectedDayEvents, despesas: [], metas: [] };
    if (filterType === 'metas') return {...selectedDayEvents, despesas: [], receitas: [] };
    return selectedDayEvents;
  }, [selectedDayEvents, filterType]);

  if (loading) {
    return (
      <Screen title="Calendário">
        <Box className="flex-1 items-center justify-center">
          <Spinner size="large" />
        </Box>
      </Screen>
    );
  }

  return (
    <Screen title="Calendário Financeiro" subtitle="Visualize eventos por data" onRefresh={loadData}>
      <VStack space="lg">
        <Box className="rounded-2xl border border-outline-200 bg-background-0 p-4 shadow-soft-1">
          <VStack space="md">
            <HStack className="justify-between items-center">
              <Pressable onPress={goToPreviousMonth} hitSlop={8}>
                <Feather name="chevron-left" size={24} color="#525252" />
              </Pressable>
              <Heading size="md" className="text-typography-900">
                {MESES[currentMonth]} {currentYear}
              </Heading>
              <Pressable onPress={goToNextMonth} hitSlop={8}>
                <Feather name="chevron-right" size={24} color="#525252" />
              </Pressable>
            </HStack>

            <HStack className="justify-between">
              {DIAS_SEMANA.map((dia) => (
                <Box key={dia} className="w-[13%] items-center">
                  <Text className="text-typography-500 text-xs font-semibold">{dia}</Text>
                </Box>
              ))}
            </HStack>

            <VStack space="xs">
              {Array.from({ length: Math.ceil(calendarDays.length / 7) }).map((_, weekIndex) => (
                <HStack key={weekIndex} className="justify-between">
                  {calendarDays.slice(weekIndex * 7, weekIndex * 7 + 7).map((day, dayIndex) => {
                    const isToday =
                      day &&
                      day === new Date().getDate() &&
                      currentMonth === new Date().getMonth() &&
                      currentYear === new Date().getFullYear();
                    const isSelected = day === selectedDay;
                    const dayHasEvents = day && hasEvents(day);

                    return (
                      <Pressable
                        key={dayIndex}
                        onPress={() => day && setSelectedDay(day)}
                        disabled={!day}
                        className="w-[13%] aspect-square items-center justify-center"
                      >
                        <Box
                          className={`w-full h-full items-center justify-center rounded-lg ${
                            isSelected
? 'bg-brand'
                              : isToday
? 'bg-brand/10 border border-brand/30'
                              : ''
                          }`}
                        >
                          {day? (
                            <VStack space="xs" className="items-center">
                              <Text
                                className={`text-sm ${
                                  isSelected
? 'text-typography-950 font-bold'
                                    : isToday
? 'text-brand font-semibold'
                                    : 'text-typography-900'
                                }`}
                              >
                                {day}
                              </Text>
                              {dayHasEvents &&!isSelected && (
                                <Box className="w-1 h-1 rounded-full bg-brand" />
                              )}
                            </VStack>
                          ) : null}
                        </Box>
                      </Pressable>
                    );
                  })}
                </HStack>
              ))}
            </VStack>
          </VStack>
        </Box>

        {selectedDay && (
          <VStack space="md">
            <HStack className="justify-between items-center">
              <Heading size="md" className="text-typography-900">
                {selectedDay} de {MESES[currentMonth]}
              </Heading>
              <Pressable onPress={() => setSelectedDay(null)} hitSlop={8}>
                <Feather name="x" size={20} color="#525252" />
              </Pressable>
            </HStack>

            <ChipRow
              items={[
                { id: 'todos', label: 'Todos' },
                { id: 'despesas', label: 'Despesas' },
                { id: 'receitas', label: 'Receitas' },
                { id: 'metas', label: 'Metas' },
              ]}
              active={filterType}
              onChange={setFilterType}
            />

            {filteredEvents.despesas.length === 0 &&
            filteredEvents.receitas.length === 0 &&
            filteredEvents.metas.length === 0? (
              <EmptyState
                icon="calendar"
                title="Nenhum evento neste dia"
                description="Não há despesas, receitas ou metas para esta data"
              />
            ) : (
              <VStack space="md">
                {filteredEvents.despesas.length > 0 && (
                  <VStack space="sm">
                    <Text className="text-typography-700 font-semibold">Despesas</Text>
                    {filteredEvents.despesas.map((desp) => (
                      <Box
                        key={desp.id}
                        className="rounded-xl border border-outline-200 bg-background-0 p-3 shadow-soft-1"
                      >
                        <HStack className="justify-between items-center">
                          <VStack space="xs" className="flex-1">
                            <Text className="text-typography-900 font-medium">{desp.descricao}</Text>
                            <Text className="text-typography-500 text-xs">
                              {desp.categoria || 'Sem categoria'}
                            </Text>
                          </VStack>
                          <Badge action="error">
                            <BadgeText>R$ {parseFloat(desp.valor).toFixed(2)}</BadgeText>
                          </Badge>
                        </HStack>
                      </Box>
                    ))}
                  </VStack>
                )}

                {filteredEvents.receitas.length > 0 && (
                  <VStack space="sm">
                    <Text className="text-typography-700 font-semibold">Receitas</Text>
                    {filteredEvents.receitas.map((rec) => (
                      <Box
                        key={rec.id}
                        className="rounded-xl border border-outline-200 bg-background-0 p-3 shadow-soft-1"
                      >
                        <HStack className="justify-between items-center">
                          <VStack space="xs" className="flex-1">
                            <Text className="text-typography-900 font-medium">{rec.descricao}</Text>
                            <Text className="text-typography-500 text-xs">
                              {rec.fonte || 'Sem fonte'}
                            </Text>
                          </VStack>
                          <Badge action="success">
                            <BadgeText>R$ {parseFloat(rec.valor).toFixed(2)}</BadgeText>
                          </Badge>
                        </HStack>
                      </Box>
                    ))}
                  </VStack>
                )}

                {filteredEvents.metas.length > 0 && (
                  <VStack space="sm">
                    <Text className="text-typography-700 font-semibold">Metas</Text>
                    {filteredEvents.metas.map((meta) => (
                      <Box
                        key={meta.id}
                        className="rounded-xl border border-outline-200 bg-background-0 p-3 shadow-soft-1"
                      >
                        <HStack className="justify-between items-center">
                          <VStack space="xs" className="flex-1">
                            <Text className="text-typography-900 font-medium">{meta.titulo}</Text>
                            <Text className="text-typography-500 text-xs">
                              {meta.categoria || 'Sem categoria'}
                            </Text>
                          </VStack>
                          <Badge action="info">
                            <BadgeText>R$ {parseFloat(meta.valor_alvo).toFixed(2)}</BadgeText>
                          </Badge>
                        </HStack>
                      </Box>
                    ))}
                  </VStack>
                )}
              </VStack>
            )}
          </VStack>
        )}
      </VStack>
    </Screen>
  );
}
