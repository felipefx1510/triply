# Triply — Travel Planner

> **Explore. Plan. Experience.**

Aplicativo mobile completo de planejamento e organização de viagens desenvolvido com **React Native**, **Expo (SDK 58)** e **TypeScript (`strict: true`)**, reunindo **20 telas**, **3 tipos de navegação + modais**, **listagens otimizadas com `FlatList` e `SectionList`** e **recursos nativos reais** (Câmera, GPS, Mapa, Rede/Wi-Fi, Vibração e Notificações locais).

---

## Telas e fluxos (20 telas)

### 1. Autenticação — Native Stack (`AuthStack`)
- **Login:** autenticação validada com Zod, visualização de senha, erro contextual, atalho de conta demonstração e links para cadastro/recuperação.
- **Cadastro:** criação de conta com validação de nome, e-mail único, senha mínima e confirmação.
- **Recuperar senha:** validação de e-mail e confirmação visual.

### 2. Navegação principal — Bottom Tabs (`MainTabs`)
- **Início:** saudação dinâmica por horário, avatar clicável, barra de busca, card da próxima viagem com contagem regressiva, atalho de criação, carrossel horizontal de viagens e destinos populares.
- **Explorar:** busca em tempo real em **20 destinos**, filtro por categorias, botão **"Perto de você"** com ordenação por distância GPS, pull-to-refresh e atalho para o mapa.
- **Minhas viagens:** abas superiores deslizáveis (**Material Top Tabs**) **Próximas / Passadas** com contador dinâmico e pull-to-refresh.
- **Perfil:** avatar clicável para edição, estatísticas calculadas (viagens, dias planejados, destinos únicos), atalhos para Editar perfil e Configurações e logout com confirmação.

### 3. Destinos e Mapa — Native Stack (`AppStack`)
- **Detalhes do destino:** capa fotográfica, nota, categoria, melhor época, custo médio diário, distância em tempo real via GPS, destaques, mini-mapa embutido e botão para planejar viagem já pré-preenchida.
- **Mapa de destinos:** mapa nativo interativo (`react-native-maps`) com marcadores dos 20 destinos, botão **"Onde estou"** (GPS) e card flutuante do destino selecionado.

### 4. Gestão da viagem — Native Stack + Material Top Tabs (`TripHub`)
- **Detalhes da viagem:** capa com contagem regressiva, botão de edição, barra de atalhos (Roteiro, Gastos, Bagagem, Fotos), métricas (período, duração, viajantes, orçamento vs total gasto), notas, prévia do roteiro e exclusão com confirmação.
- **Hub da viagem (Material Top Tabs):** abas deslizáveis com cabeçalho compartilhado:
  - **Roteiro:** `SectionList` virtualizada por dia com cabeçalhos fixos (`stickySectionHeadersEnabled`), linha do tempo por horário e modal validado para adicionar/remover atividades.
  - **Gastos:** barra de progresso do orçamento (alerta acima de 80%, vermelho acima de 100%), filtros por categoria e `FlatList` otimizada de despesas.
  - **Checklist de bagagem:** barra de progresso, adição rápida validada com Zod, botão de sugestões inteligentes por perfil do destino (sem duplicatas) e `FlatList` otimizada com feedback háptico.
  - **Diário de fotos:** grade `FlatList` de 3 colunas com captura pela câmera nativa, importação da galeria, geotag GPS, visualizador em tela cheia e exclusão persistente.

### 5. Modais e Configurações
- **Criar viagem (`modal`):** formulário reutilizável (`TripForm`) com validação Zod, seletor visual de destino, cálculo ao vivo de duração, orçamento sugerido e agendamento de lembrete local.
- **Editar viagem (`modal`):** reaproveita `TripForm` preservando atividades do roteiro ao alterar datas e atualizando o lembrete.
- **Adicionar gasto (`modal`):** formulário validado com Zod, grade visual de categorias e seletor de data.
- **Editar perfil (`modal`):** alteração de nome, e-mail e foto de perfil via câmera ou galeria.
- **Câmera (`fullScreenModal`):** captura em tela cheia com `expo-camera`, troca de câmera frontal/traseira, flash (`Off` / `On` / `Auto`), prévia com legenda opcional e anexo automático de coordenadas GPS.
- **Configurações (`stack`):** diagnóstico em tempo real de **Rede/Wi-Fi** (status online/offline, tipo de rede, IP, modo avião), status do GPS, ativação/teste de notificações locais e restauração dos dados de demonstração.

---

## Sistema de navegação (3 tipos + modais)

1. **Native Stack** (`@react-navigation/native-stack`): `AuthStack` e `AppStack`, incluindo grupos `presentation: 'modal'` e `presentation: 'fullScreenModal'`.
2. **Bottom Tabs** (`@react-navigation/bottom-tabs`): barra inferior personalizada do Triply (`MainTabs`).
3. **Material Top Tabs** (`@react-navigation/material-top-tabs` + `react-native-pager-view`): `MyTripsTopTabs` (Próximas / Passadas) e `TripTopTabs` (Roteiro / Gastos / Checklist / Fotos).

---

## Recursos nativos utilizados

| Recurso | Biblioteca | Uso no Triply |
|---|---|---|
| **Câmera** | `expo-camera` + `expo-image-picker` | Tela cheia no Diário de fotos e foto de perfil (câmera ou galeria) |
| **GPS / Localização** | `expo-location` | Ordenação "Perto de você" no Explorar, distância em Detalhes, geotag nas fotos e botão "Onde estou" |
| **Mapa nativo** | `react-native-maps` | Mapa interativo com os 20 destinos e mini-mapa em Detalhes do destino |
| **Rede / Wi-Fi** | `expo-network` | Banner global offline (`OfflineBanner`) e diagnóstico completo (tipo, IP, modo avião) em Configurações |
| **Armazenamento de mídia** | `expo-file-system` | Cópia persistente das fotos fora do cache temporário (`File`/`Directory`/`Paths`) |
| **Vibração** | `expo-haptics` | Feedback tátil ao salvar, excluir, capturar foto e marcar itens do checklist |
| **Notificações locais** | `expo-notifications` | Lembrete automático 1 dia antes da viagem + botão de teste em Configurações |

---

## Listagens otimizadas (`FlatList` e `SectionList`)

- Componentes de item memoizados com `React.memo`: `TripCard`, `DestinationCard`, `DestinationListItem`, `ActivityItem`, `ExpenseItem`, `ChecklistItemRow`, `PhotoThumb` e linhas do `FormSelectField`.
- `renderItem`, `keyExtractor` e `ItemSeparatorComponent` estáveis (sem recriação a cada render).
- `getItemLayout` em listas de altura/largura fixa (carrosséis da Home, Gastos, Checklist, grade de Fotos e seletor de destinos).
- Tuning aplicado: `initialNumToRender`, `maxToRenderPerBatch`, `windowSize` e `removeClippedSubviews` no Android.
- `SectionList` com cabeçalhos fixos no Roteiro e pull-to-refresh em Explorar e Minhas viagens.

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

---

## Estrutura do projeto

```text
triply/
├── assets/
│   ├── images/destinations/    # Imagens locais dos destinos (funciona 100% offline)
│   └── icon.png / splash-icon.png
├── src/
│   ├── components/
│   │   ├── checklist/          # ChecklistItemRow
│   │   ├── destination/        # DestinationCard, DestinationListItem
│   │   ├── expense/            # BudgetProgress, ExpenseItem
│   │   ├── form/               # FormTextField, FormDateField, FormSelectField
│   │   ├── photo/              # PhotoThumb, PhotoViewerModal
│   │   ├── trip/               # NextTripCard, TripCard, TripForm, TripInfoItem, ActivityItem
│   │   └── ui/                 # Avatar, Button, Card, Chip, EmptyState, OfflineBanner, PermissionState, ProgressBar, ScreenContainer, SearchBar, SectionHeader, TextField
│   ├── contexts/               # AuthContext, TripsContext
│   ├── data/                   # destinations (20 com GPS), categories, checklistTemplates, seedTrips
│   ├── hooks/                  # useAuth, useTrips, useLocation, useNetworkStatus, useTripReminder
│   ├── navigation/             # RootNavigator, AuthStack, AppStack, MainTabs, MyTripsTopTabs, TripTopTabs, types
│   ├── schemas/                # authSchemas, tripSchema, activitySchema, expenseSchema, checklistSchema, profileSchema
│   ├── screens/
│   │   ├── auth/               # Login, Register, ForgotPassword
│   │   ├── destination/        # DestinationDetails, DestinationsMap
│   │   ├── explore/            # Explore
│   │   ├── home/               # Home
│   │   ├── profile/            # Profile, EditProfile, Settings
│   │   └── trips/              # MyTrips, CreateTrip, EditTrip, TripDetails, TripHub, Itinerary, TripExpenses, AddExpense, TripChecklist, TripPhotos, Camera
│   ├── services/               # storage, authService, tripService, settingsService, fileService, notificationService
│   ├── theme/                  # colors, typography, spacing, shadows
│   ├── types/                  # destination, trip, user, settings
│   └── utils/                  # currency, date, geo (Haversine), greeting, id
├── App.tsx
├── app.json
├── eas.json
└── package.json
```

---

## Como executar localmente

```bash
cd triply
npm install
npx expo start
```

Escaneie o QR Code no **Expo Go** (Android ou iOS).

### Conta demonstração
- **E-mail:** `demo@triply.com`
- **Senha:** `123456`

### Roteiro sugerido para demonstração
1. **Login** com a conta demonstração (`demo@triply.com` / `123456`).
2. **Explorar + GPS + Mapa:** rolar a lista de 20 destinos, ativar **"Perto de você"**, abrir **Detalhes do destino** (distância + mini-mapa) e o **Mapa interativo** ("Onde estou").
3. **Minhas viagens (Material Top Tabs):** deslizar entre **Próximas** e **Passadas**.
4. **Detalhes + Hub da viagem (Material Top Tabs):** abrir "Férias em Noronha", navegar entre **Roteiro (`SectionList`)**, **Gastos** (adicionar um gasto via modal), **Checklist** (marcar itens + sugestões) e **Fotos** (tirar foto pela câmera nativa com GPS).
5. **Perfil + Configurações + Rede/Wi-Fi:** alterar foto de perfil, abrir **Configurações**, testar notificação local e ativar o **Modo avião** para mostrar o **Banner offline** global em tempo real.

---

## Bônus 1 — Integração com Back-end REST (+0,5 ponto)

O projeto inclui uma API REST em Node.js sem dependências externas ([backend/server.js](backend/server.js)) com persistência em arquivo JSON (`backend/db.json`), integrada ao app via `src/services/apiClient.ts` com **fallback automático para AsyncStorage** quando estiver offline.

### Como iniciar o servidor
```bash
npm run backend
# Servidor rodando em http://localhost:3333
# Rotas: GET /health, POST /auth/login, POST /auth/register, PUT /users/:id, GET/POST/PUT/DELETE /trips
```

No celular (mesma rede Wi-Fi), abra **Perfil → Configurações → Servidor Back-end (REST)**, informe `http://<IP_DO_SEU_PC>:3333` (ou defina `EXPO_PUBLIC_API_URL`) e toque em **Salvar e testar conexão**.

---

## Bônus 2 — Publicação no Expo com EAS Update (+0,5 ponto)

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest update:configure
npm run eas:update
```

---

## Validação técnica

```bash
npx tsc --noEmit
npx expo-doctor
```
