module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }]],
    plugins: [
      // Ícones no APK release: redireciona o import EXATO '@expo/vector-icons' para
      // ./lib/iconFix.js, que reconstrói o <Feather/> com a família "Feather"
      // (maiúscula) — casando com a fonte embutida nativamente. Sem isto, o Feather
      // do @expo/vector-icons usa fontFamily "feather" (minúsculo), que só existe via
      // registro runtime do expo-font e NÃO é aplicado no release → tofu/quadrado.
      // O alias é regex EXATA (^...$): subpaths '@expo/vector-icons/build/...' não são
      // redirecionados, então o shim consegue importar o pacote real sem loop.
      ['module-resolver', { root: ['./'], alias: { '@': './', 'tailwind.config': './tailwind.config.js', '^@expo/vector-icons$': './lib/iconFix.js' } }],
    ],
  };
};
