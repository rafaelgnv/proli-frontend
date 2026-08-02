import httpClient from '../../api/httpClient';

// Nenhuma chamada aqui filtra por usuário manualmente: o backend identifica
// o usuário dono dos dados a partir do JWT (SecurityContext), então cada
// pessoa só recebe os próprios links.

export async function listLinks({ folderId, tagIds } = {}) {
  const { data } = await httpClient.get('/links', {
    params: { folderId: folderId ?? undefined, tagIds: tagIds?.join(',') || undefined }
  });
  return data;
}

export async function createLink({ url, thumbUrl, title, author, folderId, tagIds }) {
  // Atualizado para enviar title e author
  const { data } = await httpClient.post('/links', { url, thumbUrl, title, author, folderId, tagIds });
  return data;
}

export async function deleteLink(linkId) {
  await httpClient.delete(`/links/${linkId}`);
}

export async function moveLink(linkId, folderId) {
  const { data } = await httpClient.patch(`/links/${linkId}/move`, { folderId });
  return data;
}

export async function updateLinkTitle(linkId, title) {
  const { data } = await httpClient.patch(`/links/${linkId}/title`, { title });
  return data;
}

// Aciona no backend a busca de metadados (oEmbed/OG tags) do link informado,
// evitando problemas de CORS que existiam ao chamar isso direto do navegador.
export async function fetchLinkPreview(url) {
  const { data } = await httpClient.post('/links/preview', { url });
  return data; // { title, author, thumbUrl, embedHtml }
}