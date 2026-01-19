'use server';

import { query } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth';
import type { Task } from '@/lib/types';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

interface TaskRow extends RowDataPacket, Task {
  business_name?: string;
  person_name?: string;
  assignee_name?: string;
}

export async function getTasks() {
  const tasks = await query<TaskRow[]>(`
    SELECT 
      t.*,
      b.name as business_name,
      CONCAT(p.first_name, ' ', p.last_name) as person_name,
      u.name as assignee_name
    FROM tasks t
    LEFT JOIN businesses b ON t.business_id = b.id
    LEFT JOIN people p ON t.person_id = p.id
    LEFT JOIN users u ON t.assigned_by = u.id
    ORDER BY 
      CASE t.priority 
        WHEN 'urgent' THEN 1 
        WHEN 'high' THEN 2 
        WHEN 'medium' THEN 3 
        WHEN 'low' THEN 4 
      END,
      t.due_date ASC,
      t.created_at DESC
  `);
  return tasks;
}

export async function getTask(id: number) {
  const tasks = await query<TaskRow[]>(`
    SELECT 
      t.*,
      b.name as business_name,
      CONCAT(p.first_name, ' ', p.last_name) as person_name,
      u.name as assignee_name
    FROM tasks t
    LEFT JOIN businesses b ON t.business_id = b.id
    LEFT JOIN people p ON t.person_id = p.id
    LEFT JOIN users u ON t.assigned_by = u.id
    WHERE t.id = ?
  `, [id]);
  return tasks[0] || null;
}

export async function getTasksByBusiness(businessId: number) {
  const tasks = await query<TaskRow[]>(`
    SELECT t.*, CONCAT(p.first_name, ' ', p.last_name) as person_name
    FROM tasks t
    LEFT JOIN people p ON t.person_id = p.id
    WHERE t.business_id = ?
    ORDER BY t.created_at DESC
  `, [businessId]);
  return tasks;
}

export async function getTasksByPerson(personId: number) {
  const tasks = await query<TaskRow[]>(`
    SELECT t.*, b.name as business_name
    FROM tasks t
    LEFT JOIN businesses b ON t.business_id = b.id
    WHERE t.person_id = ?
    ORDER BY t.created_at DESC
  `, [personId]);
  return tasks;
}

export async function createTask(formData: FormData) {
  const session = await getSession();
  
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const status = formData.get('status') as string || 'pending';
  const priority = formData.get('priority') as string || 'medium';
  const due_date = formData.get('due_date') as string;
  const business_id = formData.get('business_id') as string;
  const person_id = formData.get('person_id') as string;

  if (!title) {
    return { error: 'Title is required' };
  }

  const result = await query<ResultSetHeader>(
    `INSERT INTO tasks (title, description, status, priority, due_date, business_id, person_id, assigned_by) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title, 
      description || null, 
      status, 
      priority, 
      due_date || null, 
      business_id || null, 
      person_id || null,
      session?.userId || null
    ]
  );

  revalidatePath('/dashboard/tasks', 'max');
  revalidatePath('/dashboard', 'max');
  return { success: true, id: result.insertId };
}

export async function updateTask(id: number, formData: FormData) {
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const status = formData.get('status') as string || 'pending';
  const priority = formData.get('priority') as string || 'medium';
  const due_date = formData.get('due_date') as string;
  const business_id = formData.get('business_id') as string;
  const person_id = formData.get('person_id') as string;

  if (!title) {
    return { error: 'Title is required' };
  }

  await query(
    `UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, business_id = ?, person_id = ? WHERE id = ?`,
    [title, description || null, status, priority, due_date || null, business_id || null, person_id || null, id]
  );

  revalidatePath('/dashboard/tasks', 'max');
  revalidatePath(`/dashboard/tasks/${id}`, 'max');
  revalidatePath('/dashboard', 'max');
  return { success: true };
}

export async function updateTaskStatus(id: number, status: string) {
  await query('UPDATE tasks SET status = ? WHERE id = ?', [status, id]);
  revalidatePath('/dashboard/tasks', 'max');
  revalidatePath('/dashboard', 'max');
  return { success: true };
}

export async function deleteTask(id: number) {
  await query('DELETE FROM tasks WHERE id = ?', [id]);
  revalidatePath('/dashboard/tasks', 'max');
  revalidatePath('/dashboard', 'max');
  return { success: true };
}
