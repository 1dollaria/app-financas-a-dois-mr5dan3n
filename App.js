import './global.css';
import { useState, useRef, useEffect } from 'react';
import { Animated, ScrollView } from 'react-native';
import { Box } from '@/components/ui/box';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Heading } from '@/components/ui/heading';
import { Input, InputField } from '@/components/ui/input';
import { Button, ButtonText } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Badge, BadgeText } from '@/components/ui/badge';
import { Pressable } from 'react-native';
import {
  AppThemeProvider,
  Screen,
} from '@/components/layout';
import { supabase, verifyEmailRedirectTo } from '@/lib/supabaseClient';
import { createDataService } from '@/services/dollarServices';
import HomeScreen from './screens/Home';
import MetasScreen from './screens/Metas';
import DespesasScreen from './screens/Despesas';
import ReceitasScreen from './screens/Receitas';
import InvestimentosScreen from './screens/Investimentos';
import PoupancasScreen from './screens/Poupancas';
import OrcamentosScreen from './screens/Orcamentos';
import CalendarioScreen from './screens/Calendario';
import MaisScreen from './screens/Mais';
import NavigationFAB from './components/NavigationFAB';

const TABS = [
  { id: 'home', label: 'Início', icon: 'home' },
  { id: 'metas', label: 'Metas', icon: 'target' },
  { id: 'despesas', label: 'Despesas', icon: 'credit-card' },
  { id: 'receitas', label: 'Receitas', icon: 'trending-up' },
  { id: 'calendario', label: 'Calendário', icon: 'calendar' },
  { id: 'mais', label: 'Mais', icon: 'menu' },
];

const MOEDAS = [
  { id: 'BRL', label: 'Real (R$)', symbol: 'R$' },
  { id: 'USD', label: 'Dólar (US$)', symbol: 'US$' },
  { id: 'EUR', label: 'Euro (€)', symbol: '€' },
];

function OnboardingScreen({ user, onComplete }) {
  const [step, setStep] = useState(1);
  const [nomeCasal, setNomeCasal] = useState('');
  const [rendaMensal, setRendaMensal] = useState('');
  const [moeda, setMoeda] = useState('BRL');
  const [metas, setMetas] = useState([]);
  const [novaMeta, setNovaMeta] = useState({ titulo: '', valor: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const adicionarMeta = () => {
    if (novaMeta.titulo.trim() && novaMeta.valor.trim()) {
      setMetas([...metas, {...novaMeta, id: Date.now().toString() }]);
      setNovaMeta({ titulo: '', valor: '' });
    }
  };

  const removerMeta = (id) => {
    setMetas(metas.filter((m) => m.id!== id));
  };

  const finalizarOnboarding = async () => {
    setError('');
    if (!nomeCasal.trim()) {
      setError('Por favor, defina um nome para o casal');
      return;
    }

    setLoading(true);

    try {
      const casaisService = createDataService('casais');
      const novoCasal = await casaisService.create({
        user_id: user.id,
        nome_casal: nomeCasal.trim(),
        renda_mensal: parseFloat(rendaMensal || 0),
        moeda: moeda,
      });

      if (metas.length > 0 && novoCasal?.id) {
        const metasService = createDataService('metas_financeiras');
        await Promise.all(
          metas.map((meta) =>
            metasService.create({
              casal_id: novoCasal.id,
              titulo: meta.titulo,
              valor_alvo: parseFloat(meta.valor || 0),
              valor_atual: 0,
              status: 'em andamento',
            })
          )
        );
      }

      onComplete(novoCasal);
    } catch (err) {
      setError('Erro ao criar o perfil. Tente novamente.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="flex-1 bg-background-50">
      <ScrollView contentContainerClassName="px-5 py-10">
        <VStack space="lg" className="max-w-md w-full mx-auto">
          <VStack space="sm" className="items-center mb-4">
            <Heading size="2xl" className="text-typography-900 text-center">
              Bem-vindos!
            </Heading>
            <Text className="text-typography-500 text-center">
              Vamos configurar o perfil de vocês
            </Text>
          </VStack>

          {error? (
            <Box className="bg-red-50 border border-red-200 rounded-xl p-3">
              <Text className="text-red-700 text-sm">{error}</Text>
            </Box>
          ) : null}

          {step === 1 && (
            <VStack space="md">
              <Box className="rounded-2xl border border-outline-200 bg-background-0 p-6 shadow-soft-1">
                <VStack space="md">
                  <Heading size="md" className="text-typography-900">
                    Passo 1: Informações básicas
                  </Heading>

                  <VStack space="xs">
                    <Text className="text-typography-700 font-medium">Nome do casal</Text>
                    <Input variant="outline" className="rounded-xl">
                      <InputField
                        value={nomeCasal}
                        onChangeText={setNomeCasal}
                        placeholder="Ex: Maria & João"
                      />
                    </Input>
                  </VStack>

                  <VStack space="xs">
                    <Text className="text-typography-700 font-medium">Renda mensal (opcional)</Text>
                    <Input variant="outline" className="rounded-xl">
                      <InputField
                        value={rendaMensal}
                        onChangeText={setRendaMensal}
                        placeholder="0.00"
                        keyboardType="decimal-pad"
                      />
                    </Input>
                  </VStack>

                  <VStack space="xs">
                    <Text className="text-typography-700 font-medium">Moeda</Text>
                    <HStack space="sm" className="flex-wrap">
                      {MOEDAS.map((m) => (
                        <Pressable
                          key={m.id}
                          onPress={() => setMoeda(m.id)}
                          style={{ minWidth: 100 }}
                        >
                          <Box
                            className={
                              moeda === m.id
? 'rounded-full px-4 py-3 bg-brand border border-brand'
                                : 'rounded-full px-4 py-3 bg-background-0 border border-outline-200'
                            }
                          >
                            <Text
                              className={
                                moeda === m.id
? 'text-typography-950 font-medium text-center'
                                  : 'text-typography-700 text-center'
                              }
                            >
                              {m.label}
                            </Text>
                          </Box>
                        </Pressable>
                      ))}
                    </HStack>
                  </VStack>
                </VStack>
              </Box>

              <Button
                onPress={() => setStep(2)}
                className="rounded-full bg-brand border-brand"
              >
                <ButtonText className="text-typography-950">Continuar</ButtonText>
              </Button>
            </VStack>
          )}

          {step === 2 && (
            <VStack space="md">
              <Box className="rounded-2xl border border-outline-200 bg-background-0 p-6 shadow-soft-1">
                <VStack space="md">
                  <Heading size="md" className="text-typography-900">
                    Passo 2: Metas financeiras (opcional)
                  </Heading>

                  <Text className="text-typography-500 text-sm">
                    Adicione as primeiras metas financeiras de vocês
                  </Text>

                  <VStack space="xs">
                    <Text className="text-typography-700 font-medium">Título da meta</Text>
                    <Input variant="outline" className="rounded-xl">
                      <InputField
                        value={novaMeta.titulo}
                        onChangeText={(txt) => setNovaMeta({...novaMeta, titulo: txt })}
                        placeholder="Ex: Lua de mel"
                      />
                    </Input>
                  </VStack>

                  <VStack space="xs">
                    <Text className="text-typography-700 font-medium">Valor alvo</Text>
                    <Input variant="outline" className="rounded-xl">
                      <InputField
                        value={novaMeta.valor}
                        onChangeText={(txt) => setNovaMeta({...novaMeta, valor: txt })}
                        placeholder="0.00"
                        keyboardType="decimal-pad"
                      />
                    </Input>
                  </VStack>

                  <Button
                    onPress={adicionarMeta}
                    variant="outline"
                    className="rounded-full"
                  >
                    <ButtonText>Adicionar meta</ButtonText>
                  </Button>

                  {metas.length > 0 && (
                    <VStack space="sm" className="mt-2">
                      <Text className="text-typography-700 font-medium">Metas adicionadas:</Text>
                      {metas.map((meta) => (
                        <HStack
                          key={meta.id}
                          space="md"
                          className="items-center justify-between bg-background-50 p-3 rounded-xl"
                        >
                          <VStack space="xs" className="flex-1">
                            <Text className="text-typography-900 font-medium">{meta.titulo}</Text>
                            <Text className="text-typography-500 text-sm">
                              Valor alvo: {MOEDAS.find((m) => m.id === moeda)?.symbol || 'R$'} {parseFloat(meta.valor || 0).toFixed(2)}
                            </Text>
                          </VStack>
                          <Pressable onPress={() => removerMeta(meta.id)} hitSlop={8}>
                            <Text className="text-red-600 font-medium">Remover</Text>
                          </Pressable>
                        </HStack>
                      ))}
                    </VStack>
                  )}
                </VStack>
              </Box>

              <HStack space="md">
                <Button
                  onPress={() => setStep(1)}
                  variant="outline"
                  className="rounded-full flex-1"
                >
                  <ButtonText>Voltar</ButtonText>
                </Button>
                <Button
                  onPress={finalizarOnboarding}
                  disabled={loading}
                  className="rounded-full bg-brand border-brand flex-1"
                >
                  {loading? (
                    <Spinner color="white" />
                  ) : (
                    <ButtonText className="text-typography-950">Finalizar</ButtonText>
                  )}
                </Button>
              </HStack>
            </VStack>
          )}
        </VStack>
      </ScrollView>
    </Box>
  );
}

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    if (isRegister) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: verifyEmailRedirectTo },
      });
      setLoading(false);
      if (error) {
        setError(error.message);
      } else if (!data.session) {
        setNeedsConfirmation(true);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) {
        setError(
          error.message === 'Invalid login credentials'
? 'Email ou senha incorretos'
            : error.message
        );
      }
    }
  };

  if (needsConfirmation) {
    return (
      <Box className="flex-1 bg-background-50 justify-center items-center px-5">
        <VStack space="lg" className="max-w-md w-full">
          <Box className="rounded-2xl border border-outline-200 bg-background-0 p-6 shadow-soft-1">
            <VStack space="md" className="items-center">
              <Box className="w-16 h-16 bg-brand/10 rounded-full items-center justify-center mb-2">
                <Text className="text-3xl">✓</Text>
              </Box>
              <Heading size="xl" className="text-center text-typography-900">
                Verifique seu email
              </Heading>
              <Text className="text-center text-typography-500">
                Enviamos um link de confirmação para {email}. Clique no link para ativar sua conta.
              </Text>
              <Button
                onPress={() => {
                  setNeedsConfirmation(false);
                  setIsRegister(false);
                }}
                variant="outline"
                className="rounded-full mt-4"
              >
                <ButtonText>Voltar para login</ButtonText>
              </Button>
            </VStack>
          </Box>
        </VStack>
      </Box>
    );
  }

  return (
    <Box className="flex-1 bg-background-50 justify-center items-center px-5">
      <VStack space="lg" className="max-w-md w-full">
        <VStack space="sm" className="items-center mb-6">
          <Heading size="2xl" className="text-typography-900 text-center">
            Finanças a Dois
          </Heading>
          <Text className="text-typography-500 text-center">
            {isRegister? 'Crie sua conta e comece a planejar' : 'Acesse sua conta'}
          </Text>
        </VStack>

        <Box className="rounded-2xl border border-outline-200 bg-background-0 p-6 shadow-soft-1">
          <VStack space="md">
            {error? (
              <Box className="bg-red-50 border border-red-200 rounded-xl p-3">
                <Text className="text-red-700 text-sm">{error}</Text>
              </Box>
            ) : null}

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Email</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={email}
                  onChangeText={setEmail}
                  placeholder="seu@email.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <Text className="text-typography-700 font-medium">Senha</Text>
              <Input variant="outline" className="rounded-xl">
                <InputField
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  secureTextEntry
                />
              </Input>
              {isRegister && (
                <Text className="text-typography-400 text-xs">Mínimo de 6 caracteres</Text>
              )}
            </VStack>

            <Button
              onPress={handleSubmit}
              disabled={loading}
              className="rounded-full bg-brand border-brand mt-2"
            >
              {loading? (
                <Spinner color="white" />
              ) : (
                <ButtonText className="text-typography-950">
                  {isRegister? 'Criar conta' : 'Entrar'}
                </ButtonText>
              )}
            </Button>

            <HStack space="xs" className="justify-center items-center mt-2">
              <Text className="text-typography-500 text-sm">
                {isRegister? 'Já tem uma conta?' : 'Não tem uma conta?'}
              </Text>
              <Pressable onPress={() => setIsRegister(!isRegister)} hitSlop={8}>
                <Text className="text-brand font-medium text-sm">
                  {isRegister? 'Entrar' : 'Criar conta'}
                </Text>
              </Pressable>
            </HStack>
          </VStack>
        </Box>
      </VStack>
    </Box>
  );
}

function AppShell({ session }) {
  const [tab, setTab] = useState('home');
  const [casal, setCasal] = useState(null);
  const [loadingCasal, setLoadingCasal] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
  }, [tab]);

  useEffect(() => {
    if (session?.user?.id) {
      loadCasal();
    }
  }, [session?.user?.id]);

  const loadCasal = async () => {
    setLoadingCasal(true);
    const casaisService = createDataService('casais');
    const result = await casaisService.findMany({
      filters: { user_id: session.user.id },
      limit: 1,
    });
    if (result && result.length > 0) {
      setCasal(result[0]);
      setShowOnboarding(false);
    } else {
      setShowOnboarding(true);
    }
    setLoadingCasal(false);
  };

  if (loadingCasal) {
    return (
      <Box className="flex-1 bg-background-50 items-center justify-center">
        <Spinner size="large" />
      </Box>
    );
  }

  if (showOnboarding) {
    return (
      <OnboardingScreen
        user={session.user}
        onComplete={(novoCasal) => {
          setCasal(novoCasal);
          setShowOnboarding(false);
        }}
      />
    );
  }

  const screens = {
    home: <HomeScreen user={session.user} casal={casal} />,
    metas: <MetasScreen user={session.user} casal={casal} />,
    despesas: <DespesasScreen user={session.user} casal={casal} />,
    receitas: <ReceitasScreen user={session.user} casal={casal} />,
    investimentos: <InvestimentosScreen user={session.user} casal={casal} />,
    poupancas: <PoupancasScreen user={session.user} casal={casal} />,
    orcamentos: <OrcamentosScreen user={session.user} casal={casal} />,
    calendario: <CalendarioScreen user={session.user} casal={casal} />,
    mais: <MaisScreen user={session.user} casal={casal} onCasalUpdate={loadCasal} />,
  };

  return (
    <Box className="flex-1 bg-background-50">
      <Animated.View style={{ flex: 1, opacity: fade }}>{screens[tab]}</Animated.View>
      <NavigationFAB tabs={TABS} activeTab={tab} onTabChange={setTab} />
    </Box>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setBooting(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (booting) {
    return (
      <AppThemeProvider>
        <Box className="flex-1 bg-background-50 items-center justify-center">
          <Spinner size="large" />
        </Box>
      </AppThemeProvider>
    );
  }

  return (
    <AppThemeProvider>
      {session? <AppShell session={session} /> : <LoginScreen />}
    </AppThemeProvider>
  );
}
