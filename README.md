# InvestAI (Expo)

Este repositório contém um app criado com Expo (gerado por `create-expo-app`). Aqui estão instruções rápidas para começar a desenvolver localmente no Windows (PowerShell) e um resumo útil do projeto.

## Pré-requisitos

- Node.js (versão LTS recomendada)
- npm (vem com Node)
- Expo CLI não é estritamente necessário (usamos `npx expo`), mas você pode instalar globalmente: `npm install -g expo-cli` (opcional)

## Instalar dependências

Abra um terminal na raiz do projeto e rode:

```powershell
npm install
```

Se precisar adicionar uma dependência: `npm install <pacote>`.

## Iniciar o app (desenvolvimento)

No PowerShell, execute:

```powershell
npx expo start
```

O servidor de desenvolvimento do Expo abrirá um painel com opções para executar o app em:

- Development build (build de desenvolvimento)
- Emulador Android (Android Studio)
- Simulador iOS (macOS)
- Expo Go (aplicativo móvel)

> Observação: em Windows, a opção iOS só está disponível se você usar um macOS remoto ou CI que ofereça simulação iOS.

## Comandos úteis

- Reiniciar o app para o estado inicial:

```powershell
npm run reset-project
```

- Iniciar o Metro/Expo sem abrir o navegador:

```powershell
npx expo start --no-dev --minify
```

## Estrutura do projeto (resumo)

Principais pastas e arquivos:

- `app/` - Código do aplicativo (file-based routing do Expo)
- `src/` - Código fonte (componentes, telas, hooks, api, store)
  - `src/api/` - chamadas de API e clientes
  - `src/components/` - componentes reutilizáveis
  - `src/screens/` - telas principais
  - `src/store/` - redux slices / store
- `assets/` - imagens e recursos estáticos
- `package.json` - scripts e dependências

Você pode começar editando arquivos dentro de `app/` e `src/`.

## Dicas rápidas

- Ao adicionar novas dependências nativas (expo prebuild / config plugins), siga a documentação do Expo.
- Use a árvore de navegação em `app/` para ver as rotas já configuradas.

## Recursos

- Expo: https://expo.dev
- Documentação do Router do Expo: https://docs.expo.dev/router/introduction/
