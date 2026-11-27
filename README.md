# Triply — Travel Planner

> **Explore. Plan. Experience.**

Aplicativo mobile de planejamento e organização de viagens desenvolvido com **React Native**, **Expo** e **TypeScript**, focado em identidade visual consistente, experiência intuitiva, navegação estruturada e formulários com validação real.

---

## Funcionalidades e telas (10 telas)

### Autenticação (Stack)
- **Login:** autenticação validada com visualização de senha, erro contextual, atalho de conta demonstração e links para cadastro e recuperação de senha.
- **Cadastro:** criação de conta com validação de nome, e-mail único, senha mínima e confirmação correspondente.
- **Recuperar senha:** validação de e-mail e confirmação visual simulada.

### Navegação principal (Bottom Tabs)
- **Início:** saudação dinâmica por horário, avatar clicável, barra de busca, card de destaque da próxima viagem com contagem regressiva, atalho para nova viagem, carrossel de viagens planejadas e destinos populares.
- **Explorar:** busca em tempo real, filtros por categoria (`Todos`, `Praia`, `Montanha`, `Cidade`, `Cultura`, `Internacional`) e cards detalhados que já pré-preenchem a criação de viagem.
- **Minhas viagens:** filtro segmentado **Próximas / Passadas** com resumo de datas, viajantes, duração, orçamento e atividades.
- **Perfil:** informações da conta, estatísticas calculadas (viagens, dias planejados e destinos únicos), atalhos rápidos e logout com confirmação.

### Fluxo de viagens (Stack interno)
- **Criar viagem:** formulário completo com seletor visual de destino, datas de partida e retorno, duração calculada ao vivo, *stepper* de viajantes, sugestão de orçamento médio e persistência local.
- **Detalhes da viagem:** capa fotográfica com contagem regressiva, grade de métricas (período, duração, viajantes e orçamento total + por pessoa/dia), notas, destaques do destino, prévia do roteiro e exclusão com confirmação.
- **Roteiro:** dias gerados automaticamente a partir do período da viagem, linha do tempo por horário e modal validado para adicionar ou remover atividades.

---

## Identidade visual

| Token | Cor | Uso |
|---|---|---|
| Verde petróleo | `#102B35` | Destaque, botões primários, navegação e gradientes |
| Verde suave | `#D6E9DF` | Badges, indicadores ativos e superfícies de apoio |
| Fundo principal | `#F7F8F5` | Fundo das telas |
| Branco | `#FFFFFF` | Cards e inputs |
| Texto principal | `#202A29` | Títulos e conteúdos |
| Texto secundário | `#788580` | Subtítulos e metadados |

- **Tipografia:** Inter (`@expo-google-fonts/inter`).
- **Imagens:** 100% locais em `assets/images/` (funciona offline na apresentação).

---

## Tecnologias e bibliotecas

- **React Native** + **Expo (SDK 58)** + **TypeScript (`strict: true`)**
- **React Navigation:** `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`
- **Formulários e validação:** `react-hook-form`, `zod`, `@hookform/resolvers`
- **Persistência local:** `@react-native-async-storage/async-storage`
- **UI e mídia:** `expo-image`, `expo-linear-gradient`, `@expo/vector-icons`, `@react-native-community/datetimepicker`, `@expo-google-fonts/inter`, `expo-splash-screen`, `react-native-safe-area-context`
- **Publicação OTA:** `expo-updates` + EAS Update (`eas.json`)

---

## Estrutura do projeto

```
triply/
├── assets/
│   ├── images/
│   │   ├── destinations/     # Fotografias locais dos 7 destinos
│   │   └── login-hero.jpg    # Capa da tela de login
│   ├── icon.png              # Ícone oficial do Triply
│   └── splash-icon.png       # Splash screen
├── src/
│   ├── components/
│   │   ├── ui/               # Button, TextField, SearchBar, Chip, Avatar, Card, EmptyState, ScreenContainer, SectionHeader
│   │   ├── form/             # FormTextField, FormDateField, FormSelectField
│   │   ├── destination/      # DestinationCard, DestinationListItem
│   │   └── trip/             # NextTripCard, TripCard, TripInfoItem, ActivityItem, DaySection
│   ├── contexts/             # AuthContext, TripsContext
│   ├── data/                 # Destinos, categorias e viagens iniciais
│   ├── hooks/                # useAuth, useTrips
│   ├── navigation/           # RootNavigator, AuthStack, AppStack, MainTabs, types
│   ├── schemas/              # Schemas Zod (authSchemas, tripSchema, activitySchema)
│   ├── screens/
│   │   ├── auth/             # Login, Cadastro, Recuperar senha
│   │   ├── home/             # Início
│   │   ├── explore/          # Explorar destinos
│   │   ├── trips/            # Minhas viagens, Criar viagem, Detalhes, Roteiro
│   │   └── profile/          # Perfil
│   ├── services/             # storage, authService, tripService
│   ├── theme/                # colors, typography, spacing, shadows
│   ├── types/                # Tipagens TypeScript
│   └── utils/                # Datas, moeda BRL, saudações e IDs
├── App.tsx
├── app.json
├── eas.json
├── package.json
└── tsconfig.json
```

---

## Como executar localmente

### Pré-requisitos
- Node.js LTS
- App **Expo Go** instalado no celular (Android ou iOS)

### Passos
```bash
git clone <URL_DO_REPOSITORIO>
cd triply
npm install
npx expo start
```

Escaneie o QR Code no **Expo Go** (Android) ou na câmera do iOS.

### Conta demonstração
Para facilitar os testes e a apresentação, o app já inclui uma conta pronta com viagens e roteiros preenchidos:
- **E-mail:** `demo@triply.com`
- **Senha:** `123456`

*(Também é possível criar novas contas na tela de Cadastro — os dados ficam salvos localmente no dispositivo.)*

---

## Publicação no Expo com EAS Update

O projeto já está configurado com `expo-updates`, `runtimeVersion` em `app.json` e perfis/canais em `eas.json`. Para publicar na sua conta Expo:

```bash
npm install -g eas-cli
eas login
eas init
eas update:configure
eas update --branch preview --message "Etapa 1 - Triply"
```

---

## Validação de tipos

```bash
npx tsc --noEmit
```
