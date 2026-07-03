// FIX dos ícones no APK release.
//
// O @expo/vector-icons@14 define o Feather com fontFamily MINÚSCULO ('feather'):
//   createIconSet(glyphMap, 'feather', font)
// mas a fonte é embutida no APK com o nome interno "Feather" (MAIÚSCULO).
// Num build release do Android o `fontFamily` resolve pela fonte NATIVA embutida
// ("Feather"); o registro em runtime de "feather" feito pelo expo-font NÃO é
// aplicado → todo <Feather/> vira tofu/quadrado. (No preview web/Metro funciona
// porque lá a fonte vira um FontFace "feather", por isso só quebra no APK.)
//
// Aqui reconstruímos o Feather usando a família "Feather" (maiúscula) — que casa
// com a fonte embutida → os ícones aparecem no APK. O babel.config.js redireciona
// `@expo/vector-icons` (import exato) para este arquivo, então o código da IA não
// precisa mudar. Os demais ícones continuam vindo do pacote real (export *).
//
// O path '@expo/vector-icons/build/...' NÃO é aliasado (o alias é regex exata
// `^@expo/vector-icons$`), então não há import circular.

// build/Icons = versão NÃO-lazy (o main 'build/IconsLazy.js' usa proxies que o
// babel-preset-expo pode manglar no release — #15970). Aqui pegamos os sets direto.
export * from '@expo/vector-icons/build/Icons';

import createIconSet from '@expo/vector-icons/build/createIconSet';
import glyphMap from '@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Feather.json';
import featherFont from '@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Feather.ttf';

// fontName "Feather" (maiúsculo) = casa com a fonte embutida nativamente no APK.
export const Feather = createIconSet(glyphMap, 'Feather', featherFont);
