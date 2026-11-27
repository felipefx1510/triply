import { DEMO_USER } from '@/data';
import {
  AuthUser,
  LoginCredentials,
  RegisterData,
  UpdateProfileInput,
  User,
} from '@/types';
import { generateId } from '@/utils';

import { apiClient } from './apiClient';
import { storage, STORAGE_KEYS } from './storage';

function toAuthUser(user: User): AuthUser {
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isHttpBusinessError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof (error as { status?: number }).status === 'number'
  );
}

async function getStoredUsers(): Promise<User[]> {
  const users = await storage.getItem<User[]>(STORAGE_KEYS.USERS);
  if (users && users.length > 0) {
    return users;
  }

  const initialUsers = [DEMO_USER];
  await storage.setItem(STORAGE_KEYS.USERS, initialUsers);
  return initialUsers;
}

export const authService = {
  async initialize(): Promise<void> {
    await getStoredUsers();
  },

  async getSession(): Promise<AuthUser | null> {
    return storage.getItem<AuthUser>(STORAGE_KEYS.SESSION);
  },

  async login(credentials: LoginCredentials): Promise<AuthUser> {
    const normalizedEmail = normalizeEmail(credentials.email);

    try {
      const remote = await apiClient.request<{ user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: normalizedEmail,
          password: credentials.password,
        }),
      });
      if (remote?.user) {
        await storage.setItem(STORAGE_KEYS.SESSION, remote.user);
        return remote.user;
      }
    } catch (error) {
      if (isHttpBusinessError(error)) {
        throw error;
      }
      // Fallback automático para autenticação offline caso servidor esteja indisponível
    }

    const users = await getStoredUsers();
    const found = users.find(
      (user) =>
        normalizeEmail(user.email) === normalizedEmail &&
        user.password === credentials.password,
    );

    if (!found) {
      throw new Error('E-mail ou senha incorretos.');
    }

    const authUser = toAuthUser(found);
    await storage.setItem(STORAGE_KEYS.SESSION, authUser);
    return authUser;
  },

  async register(data: RegisterData): Promise<AuthUser> {
    const normalizedEmail = normalizeEmail(data.email);

    try {
      const remote = await apiClient.request<{ user: AuthUser }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: data.name.trim(),
          email: normalizedEmail,
          password: data.password,
        }),
      });
      if (remote?.user) {
        await storage.setItem(STORAGE_KEYS.SESSION, remote.user);
        return remote.user;
      }
    } catch (error) {
      if (isHttpBusinessError(error)) {
        throw error;
      }
      // Fallback offline
    }

    return storage.runExclusive(async () => {
      const users = await getStoredUsers();

      const emailAlreadyExists = users.some(
        (user) => normalizeEmail(user.email) === normalizedEmail,
      );

      if (emailAlreadyExists) {
        throw new Error('Já existe uma conta cadastrada com este e-mail.');
      }

      const newUser: User = {
        id: generateId('user'),
        name: data.name.trim(),
        email: normalizedEmail,
        password: data.password,
        createdAt: new Date().toISOString(),
      };

      const updatedUsers = [...users, newUser];
      await storage.setItem(STORAGE_KEYS.USERS, updatedUsers);

      const authUser = toAuthUser(newUser);
      await storage.setItem(STORAGE_KEYS.SESSION, authUser);
      return authUser;
    });
  },

  updateProfile(userId: string, input: UpdateProfileInput): Promise<AuthUser> {
    return storage.runExclusive(async () => {
      const normalizedEmail = normalizeEmail(input.email);

      try {
        const remote = await apiClient.request<{ user: AuthUser }>(
          `/users/${encodeURIComponent(userId)}`,
          {
            method: 'PUT',
            body: JSON.stringify({
              name: input.name.trim(),
              email: normalizedEmail,
              avatarUrl: input.avatarUrl,
            }),
          },
        );
        if (remote?.user) {
          await storage.setItem(STORAGE_KEYS.SESSION, remote.user);
          return remote.user;
        }
      } catch (error) {
        if (isHttpBusinessError(error)) {
          throw error;
        }
        // Fallback offline
      }

      const users = await getStoredUsers();

      const emailTaken = users.some(
        (user) =>
          user.id !== userId && normalizeEmail(user.email) === normalizedEmail,
      );

      if (emailTaken) {
        throw new Error('Este e-mail já está em uso por outra conta.');
      }

      let updatedUser: User | null = null;
      const updatedUsers = users.map((user) => {
        if (user.id !== userId) {
          return user;
        }
        updatedUser = {
          ...user,
          name: input.name.trim(),
          email: normalizedEmail,
          avatarUrl: input.avatarUrl !== undefined ? input.avatarUrl : user.avatarUrl,
        };
        return updatedUser;
      });

      if (!updatedUser) {
        throw new Error('Usuário não encontrado.');
      }

      await storage.setItem(STORAGE_KEYS.USERS, updatedUsers);
      const authUser = toAuthUser(updatedUser);
      await storage.setItem(STORAGE_KEYS.SESSION, authUser);
      return authUser;
    });
  },

  async recoverPassword(email: string): Promise<void> {
    await getStoredUsers();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) {
      throw new Error('Informe um e-mail válido.');
    }
  },

  async logout(): Promise<void> {
    await storage.removeItem(STORAGE_KEYS.SESSION);
  },
};
