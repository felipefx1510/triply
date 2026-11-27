export function mapSupabaseError(
  error: unknown,
  fallback = 'Ocorreu um erro inesperado. Tente novamente.',
): string {
  if (!error) {
    return fallback;
  }

  const rawMessage =
    typeof error === 'string'
      ? error
      : error instanceof Error
        ? error.message
        : typeof error === 'object' && 'message' in error
          ? String((error as { message?: unknown }).message ?? '')
          : '';

  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';

  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('invalid login credentials') ||
    lower.includes('invalid_credentials')
  ) {
    return 'E-mail ou senha incorretos.';
  }

  if (lower.includes('email not confirmed')) {
    return 'Confirme seu e-mail antes de fazer login.';
  }

  if (
    lower.includes('user already registered') ||
    lower.includes('already been registered') ||
    lower.includes('email_exists')
  ) {
    return 'Já existe uma conta cadastrada com este e-mail.';
  }

  if (lower.includes('password should be at least') || lower.includes('weak_password')) {
    return 'A senha deve ter pelo menos 6 caracteres.';
  }

  if (
    lower.includes('unable to validate email') ||
    lower.includes('invalid email') ||
    lower.includes('validation_failed')
  ) {
    return 'Informe um e-mail válido.';
  }

  if (
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    code === 'over_email_send_rate_limit'
  ) {
    return 'Muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.';
  }

  if (
    lower.includes('network request failed') ||
    lower.includes('failed to fetch') ||
    lower.includes('fetch failed') ||
    lower.includes('aborted')
  ) {
    return 'Sem conexão com o servidor. Verifique sua internet e tente novamente.';
  }

  if (code === '23505') {
    return 'Este registro já existe.';
  }

  if (code === '42501') {
    return 'Você não tem permissão para realizar esta operação.';
  }

  if (code === 'PGRST116') {
    return 'Registro não encontrado.';
  }

  return rawMessage.trim() || fallback;
}
