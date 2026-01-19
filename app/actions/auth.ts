'use server';

import { query } from '@/lib/db';
import { hashPassword, verifyPassword, createToken, setSession, clearSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import type { RowDataPacket } from 'mysql2';

interface UserRow extends RowDataPacket {
  id: number;
  email: string;
  name: string;
  password: string;
}

export async function register(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!name || !email || !password) {
    return { error: 'All fields are required' };
  }

  const existingUsers = await query<UserRow[]>(
    'SELECT id FROM users WHERE email = ?',
    [email]
  );

  if (existingUsers.length > 0) {
    return { error: 'Email already registered' };
  }

  const hashedPassword = await hashPassword(password);

  const result = await query<{ insertId: number }>(
    'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
    [name, email, hashedPassword]
  );

  const token = await createToken({
    userId: result.insertId,
    email,
    name,
  });

  await setSession(token);
  redirect('/dashboard');
}

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'All fields are required' };
  }

  const users = await query<UserRow[]>(
    'SELECT id, email, name, password FROM users WHERE email = ?',
    [email]
  );

  if (users.length === 0) {
    return { error: 'Invalid credentials' };
  }

  const user = users[0];
  const isValid = await verifyPassword(password, user.password);

  if (!isValid) {
    return { error: 'Invalid credentials' };
  }

  const token = await createToken({
    userId: user.id,
    email: user.email,
    name: user.name,
  });

  await setSession(token);
  redirect('/dashboard');
}

export async function logout() {
  await clearSession();
  redirect('/login');
}
