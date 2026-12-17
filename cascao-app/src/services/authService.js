import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import { USE_MOCK } from '../constants/config';

const TOKEN_KEY = '@cascao:token';
const USER_KEY = '@cascao:user';
const MOCK_USERS_KEY = '@cascao:mock-users';

// Contas de demonstração (modo USE_MOCK). O id do DogWalker demo coincide
// com o DogWalker "Carlos Eduardo" do DataContext.
export const DEMO_ACCOUNTS = {
  tutor: { email: 'tutor@cascao.com', senha: '123456' },
  dogwalker: { email: 'dogwalker@cascao.com', senha: '123456' },
};

const DEMO_USERS = [
  { id: 't-1', nome: 'Ana Paula Ramos', email: 'tutor@cascao.com', senha: '123456', telefone: '(46) 99999-0001', tipo: 'tutor' },
  { id: '1', nome: 'Carlos Eduardo', email: 'dogwalker@cascao.com', senha: '123456', telefone: '(46) 99999-0002', tipo: 'dogwalker' },
];

async function readExtraUsers() {
  const raw = await AsyncStorage.getItem(MOCK_USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}

async function readAllMockUsers() {
  return [...DEMO_USERS, ...(await readExtraUsers())];
}

function publicUser({ senha, ...rest }) {
  return rest;
}

async function saveSession(user, token) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export const authService = {
  // RF01 / RF02 — cadastro de Tutor ou DogWalker
  async register({ nome, email, senha, telefone, tipo }) {
    if (USE_MOCK) {
      const emailNorm = email.trim().toLowerCase();
      const users = await readAllMockUsers();
      if (users.some((u) => u.email === emailNorm)) {
        throw new Error('Este e-mail já está cadastrado');
      }
      const novo = { id: `u-${Date.now()}`, nome: nome.trim(), email: emailNorm, senha, telefone, tipo };
      const extras = await readExtraUsers();
      await AsyncStorage.setItem(MOCK_USERS_KEY, JSON.stringify([...extras, novo]));
      const user = publicUser(novo);
      await saveSession(user, `mock-token-${novo.id}`);
      return user;
    }
    const data = await api.post('/auth/register', { nome, email, senha, telefone, tipo });
    await saveSession(data.user, data.token);
    return data.user;
  },

  // RF03 — autenticação
  async login({ email, senha }) {
    if (USE_MOCK) {
      const emailNorm = email.trim().toLowerCase();
      const users = await readAllMockUsers();
      const found = users.find((u) => u.email === emailNorm && u.senha === senha);
      if (!found) throw new Error('E-mail ou senha incorretos');
      const user = publicUser(found);
      await saveSession(user, `mock-token-${found.id}`);
      return user;
    }
    const data = await api.post('/auth/login', { email, senha });
    await saveSession(data.user, data.token);
    return data.user;
  },

  async logout() {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  },

  async getToken() {
    return AsyncStorage.getItem(TOKEN_KEY);
  },

  async getStoredUser() {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    const raw = await AsyncStorage.getItem(USER_KEY);
    // Sessões da antiga demonstração não são tokens JWT válidos da API.
    if (!token || token.startsWith('mock-token-')) {
      await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
      return null;
    }
    return raw ? JSON.parse(raw) : null;
  },
};
