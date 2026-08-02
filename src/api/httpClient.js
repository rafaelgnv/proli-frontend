import axios from 'axios';

// Todas as chamadas passam por aqui. Em dev, o vite.config.js faz proxy
// de /api para o Spring Boot; em produção, VITE_API_BASE_URL aponta
// direto para a URL pública da API.
const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' }
});

// O access token fica em memória (não em localStorage) para reduzir
// exposição a XSS. Ele é perdido ao recarregar a página, mas o
// AuthContext tenta renovar via /auth/refresh (cookie httpOnly) no boot.
let accessToken = null;
export function setAccessToken(token) { accessToken = token; }
export function getAccessToken() { return accessToken; }

httpClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Fila simples para evitar múltiplos refresh simultâneos quando várias
// requisições tomam 401 ao mesmo tempo.
let isRefreshing = false;
let pendingQueue = [];

function resolveQueue(newToken) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (newToken) resolve(newToken); else reject(new Error('Falha ao renovar sessão'));
  });
  pendingQueue = [];
}

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then((newToken) => {
          original.headers.Authorization = `Bearer ${newToken}`;
          return httpClient(original);
        });
      }

      isRefreshing = true;
      try {
        // O refresh token vai em cookie httpOnly (withCredentials),
        // o backend devolve um novo access token no corpo.
        const { data } = await axios.post(
          `${httpClient.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        setAccessToken(data.accessToken);
        resolveQueue(data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return httpClient(original);
      } catch (refreshError) {
        resolveQueue(null);
        setAccessToken(null);
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export default httpClient;
