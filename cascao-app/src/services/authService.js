import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import { USE_MOCK } from '../constants/config';

const TOKEN_KEY = '@cascao:token';
const USER_KEY = '@cascao:user';
const MOCK_USERS_KEY = '@cascao:mock-users';

export const DEMO_ACCOUNTS = {
  tutor: { email: 'tutor@cascao.com', senha: '123456' },
  dogwalker: { email: 'dogwalker@cascao.com', senha: '123456' },
};

const DEMO_USERS = [
  { id: 't-1', nome: 'Ana Paula Ramos', email: 'tutor@cascao.com', senha: '123456', telefone: '(46) 99999-0001', tipo: 'tutor', cidade: 'Dois Vizinhos' },
  { id: '1', nome: 'Carlos Eduardo', email: 'dogwalker@cascao.com', senha: '123456', telefone: '(46) 99999-0002', tipo: 'dogwalker', cidade: 'Dois Vizinhos' },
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
  async register({ nome, email, senha, telefone, tipo, cidade, areaAtuacao, experiencia, precoBase }) {
    if (USE_MOCK) {
      const emailNorm = email.trim().toLowerCase();
      const users = await readAllMockUsers();
      if (users.some((u) => u.email === emailNorm)) throw new Error('Este e-mail já está cadastrado');
      const novo = {
        id: 'u-' + Date.now(), nome: nome.trim(), email: emailNorm, senha, telefone,
        tipo, cidade: cidade.trim(), areaAtuacao, experiencia, precoBase,
      };
      const extras = await readExtraUsers();
      await AsyncStorage.setItem(MOCK_USERS_KEY, JSON.stringify([...extras, novo]));
      const user = publicUser(novo);
      await saveSession(user, 'mock-token-' + novo.id);
      return user;
    }
    const data = await api.post('/auth/register', {
      nome: nome.trim(),
      email: email.trim().toLowerCase(),
      senha,
      telefone: telefone?.trim() || '',
      tipo,
      cidade: cidade.trim(),
      areaAtuacao: areaAtuacao?.trim() || cidade.trim(),
      experiencia: experiencia?.trim() || '',
      precoBase: Number(precoBase) || 30,
    });
    await saveSession(data.user, data.token);
    return data.user;
  },

  async login({ email, senha }) {
    if (USE_MOCK) {
      const emailNorm = email.trim().toLowerCase();
      const users = await readAllMockUsers();
      const found = users.find((u) => u.email === emailNorm && u.senha === senha);
      if (!found) throw new Error('E-mail ou senha incorretos');
      const user = publicUser(found);
      await saveSession(user, 'mock-token-' + found.id);
      return user;
    }
    const data = await api.post('/auth/login', { email: email.trim().toLowerCase(), senha });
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
    if (!token || token.startsWith('mock-token-')) {
      await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
      return null;
    }
    if (!raw) {
      await AsyncStorage.removeItem(TOKEN_KEY);
      return null;
    }
    try {
      return JSON.parse(raw);
    } catch {
      await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
      return null;
    }
  },
};
