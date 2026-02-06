import { useAuth } from './useAuth';
import { apiGet, apiPost } from '../utils/api';

export function useApi() {
  const { token } = useAuth();

  return {
    get: (action, params) => apiGet(action, params, token),
    post: (action, body) => apiPost(action, body, token),
  };
}
