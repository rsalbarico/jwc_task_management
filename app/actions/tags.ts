'use server';

import { query } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import type { Tag } from '@/lib/types';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

interface TagRow extends RowDataPacket, Tag {}

export async function getTags() {
  const tags = await query<TagRow[]>('SELECT * FROM tags ORDER BY name ASC');
  return tags;
}

export async function getTag(id: number) {
  const tags = await query<TagRow[]>('SELECT * FROM tags WHERE id = ?', [id]);
  return tags[0] || null;
}

export async function createTag(formData: FormData) {
  const name = formData.get('name') as string;
  const color = formData.get('color') as string || '#6b7280';

  if (!name) {
    return { error: 'Name is required' };
  }

  const result = await query<ResultSetHeader>(
    'INSERT INTO tags (name, color) VALUES (?, ?)',
    [name, color]
  );

  revalidatePath('/dashboard/tags', 'max');
  return { success: true, id: result.insertId };
}

export async function updateTag(id: number, formData: FormData) {
  const name = formData.get('name') as string;
  const color = formData.get('color') as string || '#6b7280';

  if (!name) {
    return { error: 'Name is required' };
  }

  await query('UPDATE tags SET name = ?, color = ? WHERE id = ?', [name, color, id]);

  revalidatePath('/dashboard/tags', 'max');
  return { success: true };
}

export async function deleteTag(id: number) {
  await query('DELETE FROM tags WHERE id = ?', [id]);
  revalidatePath('/dashboard/tags', 'max');
  return { success: true };
}
