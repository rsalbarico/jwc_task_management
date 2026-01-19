'use server';

import { query } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import type { Category } from '@/lib/types';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

interface CategoryRow extends RowDataPacket, Category {}

export async function getCategories() {
  const categories = await query<CategoryRow[]>('SELECT * FROM categories ORDER BY name ASC');
  return categories;
}

export async function getCategory(id: number) {
  const categories = await query<CategoryRow[]>('SELECT * FROM categories WHERE id = ?', [id]);
  return categories[0] || null;
}

export async function createCategory(formData: FormData) {
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const color = formData.get('color') as string || '#3b82f6';

  if (!name) {
    return { error: 'Name is required' };
  }

  const result = await query<ResultSetHeader>(
    'INSERT INTO categories (name, description, color) VALUES (?, ?, ?)',
    [name, description || null, color]
  );

  revalidatePath('/dashboard/categories', 'max');
  return { success: true, id: result.insertId };
}

export async function updateCategory(id: number, formData: FormData) {
  const name = formData.get('name') as string;
  const description = formData.get('description') as string;
  const color = formData.get('color') as string || '#3b82f6';

  if (!name) {
    return { error: 'Name is required' };
  }

  await query('UPDATE categories SET name = ?, description = ?, color = ? WHERE id = ?', [name, description || null, color, id]);

  revalidatePath('/dashboard/categories', 'max');
  return { success: true };
}

export async function deleteCategory(id: number) {
  await query('DELETE FROM categories WHERE id = ?', [id]);
  revalidatePath('/dashboard/categories', 'max');
  return { success: true };
}
