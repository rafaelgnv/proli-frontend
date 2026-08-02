import httpClient, { setAccessToken } from '../api/httpClient';

// ---- Fluxo de cadastro em 3 etapas ----

// 1) Usuário informa e-mail -> backend gera e envia o token de verificação.
export async function requestRegistrationCode(email) {
  const { data } = await httpClient.post('/auth/register/request-code', { email });
  return data; // { registrationId } — identifica essa tentativa de cadastro
}

// 2) Usuário informa o token recebido por e-mail -> backend valida e libera a etapa de senha.
export async function verifyRegistrationCode(registrationId, code) {
  const { data } = await httpClient.post('/auth/register/verify-code', {
    registrationId,
    code
  });
  return data; // { verified: true }
}

// 3) Usuário define a senha (já confirmada duas vezes no front) -> conta é criada.
export async function completeRegistration(registrationId, password) {
  const { data } = await httpClient.post('/auth/register/complete', {
    registrationId,
    password
  });
  return data; // { user, accessToken }
}

export async function login(email, password) {
  const { data } = await httpClient.post('/auth/login', { email, password }, { withCredentials: true });
  setAccessToken(data.accessToken);
  return data.user;
}

export async function logout() {
  try {
    await httpClient.post('/auth/logout', {}, { withCredentials: true });
  } finally {
    setAccessToken(null);
  }
}

export async function fetchCurrentUser() {
  const { data } = await httpClient.get('/users/me');
  return data;
}

// ---- Fluxo de "Esqueci a senha" (mesmo padrão de 3 etapas do cadastro) ----

// 1) Usuário informa o e-mail -> backend gera um código e envia por e-mail.
// Por segurança contra enumeração de contas, o backend deve responder com
// a mesma mensagem genérica independentemente de o e-mail existir ou não.
export async function requestPasswordReset(email) {
  const { data } = await httpClient.post('/auth/password/forgot', { email });
  return data; // { resetId }
}

// 2) Usuário informa o código recebido -> libera a etapa de nova senha.
export async function verifyPasswordResetCode(resetId, code) {
  const { data } = await httpClient.post('/auth/password/verify-code', { resetId, code });
  return data; // { verified: true }
}

// 3) Usuário define a nova senha (já confirmada duas vezes no front).
export async function resetPassword(resetId, password) {
  const { data } = await httpClient.post('/auth/password/reset', { resetId, password });
  return data; // { message }
}

export async function tryRestoreSession() {
  // Chamado no boot da aplicação: tenta trocar o cookie de refresh
  // por um novo access token sem exigir novo login.
  const { data } = await httpClient.post('/auth/refresh', {}, { withCredentials: true });
  setAccessToken(data.accessToken);
  return fetchCurrentUser();
}
