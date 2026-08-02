import httpClient from '../../api/httpClient';

// Tags de sistema (pré-carregadas, iguais para todos os usuários) continuam
// vindo do backend para permitir manutenção central; tags criadas livremente
// pelo usuário também são persistidas lá, associadas ao usuário dono do link.

export async function listTagCategories() {
  const { data } = await httpClient.get('/tags/categories');
  return data; // { "Tecnologia": ["ia", "python", ...], ... }
}

export async function listUserTags() {
  const { data } = await httpClient.get('/tags');
  return data;
}
