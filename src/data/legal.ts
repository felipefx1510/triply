export const TERMS_VERSION = '1.0';
export const TERMS_UPDATED_AT = 'Novembro de 2026';

export interface TermsSection {
  title: string;
  body: string;
}

export const TERMS_SECTIONS: TermsSection[] = [
  {
    title: '1. Dados pessoais coletados',
    body: 'Para oferecer o planejamento de viagens, o Triply coleta seu nome, endereço de e-mail, foto de perfil (opcional), viagens cadastradas, roteiros, despesas, itens de checklist, fotos do diário de viagem e, quando autorizado por você, coordenadas de localização (GPS) para ordenar destinos próximos e marcar o local das fotos.',
  },
  {
    title: '2. Onde seus dados ficam salvos',
    body: 'Todos os seus dados cadastrais e de viagens são armazenados na plataforma Supabase, utilizando banco de dados PostgreSQL e armazenamento de arquivos privados (Supabase Storage — buckets "avatars" e "trip-photos"), hospedados em infraestrutura em nuvem (AWS). O acesso às tabelas é protegido por autenticação (Supabase Auth) e Row Level Security (RLS), garantindo que apenas a sua conta acesse os seus registros. No seu aparelho, ficam salvos apenas o token de sessão e a preferência local de lembretes.',
  },
  {
    title: '3. Finalidade e base legal (LGPD)',
    body: 'Em conformidade com a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD), seus dados são tratados exclusivamente para autenticar sua conta, sincronizar suas viagens entre dispositivos e exibir recursos solicitados por você, com base legal no seu consentimento expresso (Art. 7º, inciso I). Não vendemos nem compartilhamos seus dados com terceiros para fins publicitários.',
  },
  {
    title: '4. Segurança e retenção',
    body: 'Sua senha é armazenada de forma criptografada (hash) pelo Supabase Auth e toda a comunicação com o servidor ocorre por conexões criptografadas (HTTPS/TLS). Os dados permanecem armazenados enquanto sua conta estiver ativa.',
  },
  {
    title: '5. Seus direitos como titular (Art. 18 da LGPD)',
    body: 'Você pode, a qualquer momento: (a) acessar e corrigir seus dados em Perfil → Editar perfil; (b) revogar permissões de câmera, localização ou notificações nas configurações do aparelho; e (c) solicitar a eliminação definitiva da sua conta e de todos os dados associados em Configurações → Excluir conta. A exclusão apaga imediatamente seu usuário, perfil, viagens, roteiros, gastos, checklists e arquivos no Storage.',
  },
  {
    title: '6. Contato sobre privacidade',
    body: 'Em caso de dúvidas sobre o tratamento dos seus dados pessoais no Triply, entre em contato pelo canal de privacidade do projeto: privacidade@triply.app.',
  },
];
