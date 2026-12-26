import type { AuthError } from '@supabase/supabase-js'

const messages: Record<string, string> = {
  invalid_credentials: 'El correo o la contraseña no coinciden.',
  email_not_confirmed: 'Falta confirmar tu correo. Abre el enlace que te enviamos.',
  user_already_exists: 'Ese correo ya tiene una cuenta. Inicia sesión.',
  email_exists: 'Ese correo ya tiene una cuenta. Inicia sesión.',
  email_address_invalid: 'Revisa el correo: no parece válido.',
  weak_password: 'Usa una contraseña más larga o más difícil de adivinar.',
  over_email_send_rate_limit: 'Se enviaron muchos correos. Espera un rato y vuelve a intentar.',
  over_request_rate_limit: 'Hubo muchos intentos. Espera un momento y vuelve a intentar.',
}

export function authErrorMessage(error: AuthError) {
  return messages[error.code ?? ''] ?? 'No pudimos conectarnos. Revisa tu internet y vuelve a intentar.'
}
