import httpClient from '../../api/httpClient';

export async function listFolders({ parentId } = {}) {
  const { data } = await httpClient.get('/folders', { params: { parentId: parentId ?? undefined } });
  return data;
}

export async function createFolder({ name, parentId }) {
  const { data } = await httpClient.post('/folders', { name, parentId });
  return data;
}

export async function renameFolder(folderId, name) {
  const { data } = await httpClient.patch(`/folders/${folderId}`, { name });
  return data;
}

export async function deleteFolder(folderId) {
  await httpClient.delete(`/folders/${folderId}`);
}
