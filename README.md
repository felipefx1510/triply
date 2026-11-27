# Triply — Travel Planner (Etapa 3)

> **Explore. Plan. Experience.**

Aplicativo mobile completo de planejamento e organização de viagens desenvolvido com **React Native**, **Expo (SDK 58)**, **TypeScript (`strict: true`)** e **Back-end em nuvem com Supabase** (**Auth + PostgreSQL com RLS + Storage**), reunindo **22 telas**, **3 tipos de navegação + modais**, **listagens otimizadas**, **recursos nativos reais** e **adequação à LGPD** (Termos de Uso e Privacidade + exclusão definitiva da conta).

---

## Integração com Back-end (Supabase)

Todo o sistema é integrado ao **Supabase** (sem dados mockados locais ou fallback offline):

- **Autenticação (`Supabase Auth`):** cadastro com senha protegida por hash, login com JWT, persistência de sessão no `AsyncStorage`, atualização automática de token (`autoRefreshToken` + `AppState`), recuperação de senha por e-mail e `onAuthStateChange` como fonte única da verdade.
- **Banco de dados relacional (`PostgreSQL` + `RLS`):** 7 tabelas (`profiles`, `trips`, `itinerary_days`, `activities`, `expenses`, `checklist_items`, `trip_photos`) com chaves estrangeiras `ON DELETE CASCADE` e políticas **Row Level Security** garantindo que cada usuário acesse apenas os próprios dados (`auth.uid()`).
- **Armazenamento de mídia (`Supabase Storage`):** buckets privados `avatars` e `trip-photos` isolados por pasta `{user_id}/...`, com exibição via URLs assinadas temporárias.
- **Bônus LGPD:**
  - **Termos de Uso e Política de Privacidade (`v1.0`):** informa quais dados são coletados, onde ficam salvos (Supabase — PostgreSQL e Storage em nuvem AWS), base legal e direitos do titular.
  - **Aceite obrigatório:** checkbox validado com Zod no cadastro, gravando `terms_accepted_at` e `terms_version` em `profiles` (além de gate automático em `RootNavigator` caso o usuário ainda não tenha aceitado a versão vigente).
  - **Exclusão definitiva da conta:** disponível em *Configurações → Zona de perigo → Excluir minha conta* (confirmação digitando `EXCLUIR`). Remove todos os arquivos do usuário no Storage, executa a função SQL `public.delete_user()` (`security definer`, removendo de `auth.users` com `CASCADE` em todas as tabelas), cancela lembretes locais e encerra a sessão.

---

## Telas e fluxos (22 telas)

### 1. Autenticação — Native Stack (`AuthStack`)
- **Login:** autenticação real no Supabase Auth validada com Zod, visualização de senha, erro contextual em PT-BR e atalho de preenchimento para conta demonstração.
- **Cadastro:** criação de conta com validação de nome, e-mail, senha, confirmação e **checkbox obrigatório dos Termos e Privacidade (LGPD)**.
- **Recuperar senha:** envio de e-mail de redefinição via `resetPasswordForEmail` com tratamento de erros.
- **Termos e Privacidade (modal / gate LGPD):** leitura dos termos com transparência sobre o armazenamento no Supabase.

### 2. Navegação principal — Bottom Tabs (`MainTabs`)
- **Início:** saudação dinâmica, avatar sincronizado, busca, card da próxima viagem com contagem regressiva, estados de carregamento e erro com botão "Tentar novamente", carrossel de viagens e destinos populares.
- **Explorar:** busca em tempo real em 20 destinos, filtros por categoria, ordenação **"Perto de você"** via GPS e atalho para o mapa.
- **Minhas viagens:** **Material Top Tabs** (**Próximas / Passadas**) com contador dinâmico, pull-to-refresh e estados de carregamento/erro.
- **Perfil:** avatar do Supabase Storage, estatísticas calculadas do banco, atalhos para Editar perfil e Configurações e logout com confirmação.

### 3. Destinos e Mapa — Native Stack (`AppStack`)
- **Detalhes do destino:** capa, nota, categoria, melhor época, custo médio diário, distância via GPS, destaques, mini-mapa e botão para planejar viagem pré-preenchida.
- **Mapa de destinos:** mapa nativo interativo (`react-native-maps`) com marcadores e botão **"Onde estou"** (GPS).

### 4. Gestão da viagem — Native Stack + Material Top Tabs (`TripHub`)
- **Detalhes da viagem:** capa com contagem regressiva, edição, barra de atalhos (Roteiro, Gastos, Bagagem, Fotos), métricas, notas, prévia do roteiro e exclusão em cascata com confirmação.
- **Hub da viagem (`TripTopTabs`):**
  - **Roteiro:** `SectionList` por dia com cabeçalhos fixos e modal validado para adicionar/remover atividades no PostgreSQL.
  - **Gastos:** barra de progresso do orçamento, filtros por categoria e **CRUD completo** (criar, listar, editar e remover despesas).
  - **Checklist de bagagem:** barra de progresso, adição individual, sugestões inteligentes em lote (sem duplicatas), toggle e remoção sincronizados no banco.
  - **Diário de fotos:** grade de 3 colunas com captura pela câmera nativa ou galeria, upload para o **Supabase Storage**, geotag GPS, visualizador em tela cheia e exclusão no banco + Storage.

### 5. Modais, Configurações e LGPD
- **Criar viagem (`modal`)** e **Editar viagem (`modal`)**: preservam atividades do roteiro ao alterar datas.
- **Adicionar / Editar gasto (`modal`)**: formulário Zod reutilizável para criação e edição.
- **Editar perfil (`modal`)**: atualização de nome, e-mail e upload de avatar no bucket `avatars`.
- **Câmera (`fullScreenModal`)**: captura em tela cheia com `expo-camera`, flash, troca de câmera, legenda e geotag GPS.
- **Configurações (`stack`)**: status em tempo real do **Back-end em nuvem (Supabase)** com teste de conexão/sincronização, diagnóstico de **Rede/Wi-Fi**, **GPS**, **Notificações locais**, **Privacidade e LGPD** e **Zona de perigo**.
- **Excluir conta (`modal`)**: confirmação explícita (`EXCLUIR`) com eliminação total dos dados e arquivos no Supabase.

---

## Configuração do Supabase

1. Crie um projeto no [Supabase](https://supabase.com).
2. No **SQL Editor**, execute o script [supabase/schema.sql](supabase/schema.sql) para criar as tabelas, índices, RLS, trigger de perfil, função `delete_user()` e buckets privados.
3. Em **Authentication → Providers → Email**, desmarque **Confirm email** para permitir login imediato após o cadastro.
4. Copie [.env.example](.env.example) para `.env` e preencha com os dados de **Project Settings → API**:

```env
EXPO_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_OU_PUBLISHABLE_AQUI
```

5. *(Opcional)* Crie o usuário `demo@triply.com` (senha `123456`) pelo próprio app ou painel e execute [supabase/seed.sql](supabase/seed.sql) no SQL Editor para popular a viagem *"Férias em Noronha"*.

---

## Como executar localmente

```bash
cd triply
npm install
npx expo start
```

Escaneie o QR Code no **Expo Go** (Android ou iOS).

---

## Roteiro de verificação (Etapa 3)

1. **Cadastro + LGPD:** tentar cadastrar sem marcar o termo (bloqueado); abrir os Termos, marcar o aceite e concluir → conferir o usuário em *Authentication → Users* e `terms_accepted_at` em `profiles`.
2. **Sessão persistida:** fechar e reabrir o app → continua logado; sair e entrar novamente.
3. **CRUD de viagens:** criar, editar (alterando datas) e excluir uma viagem → conferir no *Table Editor* (`trips` e `itinerary_days`).
4. **CRUD de sub-recursos:** adicionar/remover atividade no roteiro, criar/editar/remover gasto, marcar/adicionar itens no checklist e tirar/enviar foto (conferir no bucket `trip-photos`).
5. **Isolamento por usuário (RLS):** criar uma segunda conta → não vê as viagens da primeira.
6. **Sincronização entre dispositivos:** entrar com a mesma conta em outro aparelho/web → mesmos dados e fotos.
7. **Exclusão de conta (LGPD):** em *Configurações → Excluir minha conta*, digitar `EXCLUIR` → usuário e dados desaparecem do Supabase e o app volta para o Login.

---

## Validação técnica

```bash
npm run typecheck
npx expo-doctor
```
