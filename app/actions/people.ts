'use server';

import { query } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import type { Person, Business, Tag } from '@/lib/types';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

interface PersonRow extends RowDataPacket, Person {}
interface BusinessRow extends RowDataPacket, Business {}
interface TagRow extends RowDataPacket, Tag {}

export async function getPeople() {
  const people = await query<PersonRow[]>(`
    SELECT p.*, b.name as business_name 
    FROM people p 
    LEFT JOIN businesses b ON p.business_id = b.id 
    ORDER BY p.first_name, p.last_name ASC
  `);
  
  // Get tags for each person
  for (const person of people) {
    const tags = await query<TagRow[]>(
      `SELECT t.* FROM tags t 
       JOIN people_tags pt ON t.id = pt.tag_id 
       WHERE pt.person_id = ?`,
      [person.id]
    );
    person.tags = tags;
  }
  
  return people;
}

export async function getPerson(id: number) {
  const people = await query<PersonRow[]>(`
    SELECT p.*, b.name as business_name 
    FROM people p 
    LEFT JOIN businesses b ON p.business_id = b.id 
    WHERE p.id = ?
  `, [id]);
  
  if (people.length === 0) return null;
  
  const person = people[0];
  
  if (person.business_id) {
    const businesses = await query<BusinessRow[]>('SELECT * FROM businesses WHERE id = ?', [person.business_id]);
    person.business = businesses[0];
  }
  
  const tags = await query<TagRow[]>(
    `SELECT t.* FROM tags t 
     JOIN people_tags pt ON t.id = pt.tag_id 
     WHERE pt.person_id = ?`,
    [id]
  );
  person.tags = tags;
  
  return person;
}

export async function createPerson(formData: FormData) {
  const first_name = formData.get('first_name') as string;
  const last_name = formData.get('last_name') as string;
  const email = formData.get('email') as string;
  const phone = formData.get('phone') as string;
  const job_title = formData.get('job_title') as string;
  const business_id = formData.get('business_id') as string;
  const address = formData.get('address') as string;
  const city = formData.get('city') as string;
  const state = formData.get('state') as string;
  const zip_code = formData.get('zip_code') as string;
  const country = formData.get('country') as string;
  const notes = formData.get('notes') as string;
  const tagIds = formData.getAll('tags') as string[];

  if (!first_name || !last_name) {
    return { error: 'First name and last name are required' };
  }

  const result = await query<ResultSetHeader>(
    `INSERT INTO people (first_name, last_name, email, phone, job_title, business_id, address, city, state, zip_code, country, notes) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [first_name, last_name, email || null, phone || null, job_title || null, business_id || null, address || null, city || null, state || null, zip_code || null, country || null, notes || null]
  );

  const personId = result.insertId;

  // Add tags
  for (const tagId of tagIds) {
    await query('INSERT INTO people_tags (person_id, tag_id) VALUES (?, ?)', [personId, tagId]);
  }

  revalidatePath('/dashboard/people', 'max');
  return { success: true, id: personId };
}

export async function updatePerson(id: number, formData: FormData) {
  const first_name = formData.get('first_name') as string;
  const last_name = formData.get('last_name') as string;
  const email = formData.get('email') as string;
  const phone = formData.get('phone') as string;
  const job_title = formData.get('job_title') as string;
  const business_id = formData.get('business_id') as string;
  const address = formData.get('address') as string;
  const city = formData.get('city') as string;
  const state = formData.get('state') as string;
  const zip_code = formData.get('zip_code') as string;
  const country = formData.get('country') as string;
  const notes = formData.get('notes') as string;
  const tagIds = formData.getAll('tags') as string[];

  if (!first_name || !last_name) {
    return { error: 'First name and last name are required' };
  }

  await query(
    `UPDATE people SET first_name = ?, last_name = ?, email = ?, phone = ?, job_title = ?, business_id = ?, address = ?, city = ?, state = ?, zip_code = ?, country = ?, notes = ? WHERE id = ?`,
    [first_name, last_name, email || null, phone || null, job_title || null, business_id || null, address || null, city || null, state || null, zip_code || null, country || null, notes || null, id]
  );

  // Update tags
  await query('DELETE FROM people_tags WHERE person_id = ?', [id]);
  for (const tagId of tagIds) {
    await query('INSERT INTO people_tags (person_id, tag_id) VALUES (?, ?)', [id, tagId]);
  }

  revalidatePath('/dashboard/people', 'max');
  revalidatePath(`/dashboard/people/${id}`, 'max');
  return { success: true };
}

export async function deletePerson(id: number) {
  await query('DELETE FROM people WHERE id = ?', [id]);
  revalidatePath('/dashboard/people', 'max');
  return { success: true };
}
