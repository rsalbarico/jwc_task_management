'use server';

import { query } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import type { Business, Category, Tag } from '@/lib/types';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';

interface BusinessRow extends RowDataPacket, Business {}
interface CategoryRow extends RowDataPacket, Category {}
interface TagRow extends RowDataPacket, Tag {}

export async function getBusinesses() {
  const businesses = await query<BusinessRow[]>('SELECT * FROM businesses ORDER BY name ASC');
  
  // Get categories and tags for each business
  for (const business of businesses) {
    const categories = await query<CategoryRow[]>(
      `SELECT c.* FROM categories c 
       JOIN business_categories bc ON c.id = bc.category_id 
       WHERE bc.business_id = ?`,
      [business.id]
    );
    const tags = await query<TagRow[]>(
      `SELECT t.* FROM tags t 
       JOIN business_tags bt ON t.id = bt.tag_id 
       WHERE bt.business_id = ?`,
      [business.id]
    );
    business.categories = categories;
    business.tags = tags;
  }
  
  return businesses;
}

export async function getBusiness(id: number) {
  const businesses = await query<BusinessRow[]>('SELECT * FROM businesses WHERE id = ?', [id]);
  if (businesses.length === 0) return null;
  
  const business = businesses[0];
  
  const categories = await query<CategoryRow[]>(
    `SELECT c.* FROM categories c 
     JOIN business_categories bc ON c.id = bc.category_id 
     WHERE bc.business_id = ?`,
    [id]
  );
  const tags = await query<TagRow[]>(
    `SELECT t.* FROM tags t 
     JOIN business_tags bt ON t.id = bt.tag_id 
     WHERE bt.business_id = ?`,
    [id]
  );
  
  business.categories = categories;
  business.tags = tags;
  
  return business;
}

export async function createBusiness(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const phone = formData.get('phone') as string;
  const website = formData.get('website') as string;
  const address = formData.get('address') as string;
  const city = formData.get('city') as string;
  const state = formData.get('state') as string;
  const zip_code = formData.get('zip_code') as string;
  const country = formData.get('country') as string;
  const notes = formData.get('notes') as string;
  const categoryIds = formData.getAll('categories') as string[];
  const tagIds = formData.getAll('tags') as string[];

  if (!name) {
    return { error: 'Name is required' };
  }

  const result = await query<ResultSetHeader>(
    `INSERT INTO businesses (name, email, phone, website, address, city, state, zip_code, country, notes) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, email || null, phone || null, website || null, address || null, city || null, state || null, zip_code || null, country || null, notes || null]
  );

  const businessId = result.insertId;

  // Add categories
  for (const categoryId of categoryIds) {
    await query('INSERT INTO business_categories (business_id, category_id) VALUES (?, ?)', [businessId, categoryId]);
  }

  // Add tags
  for (const tagId of tagIds) {
    await query('INSERT INTO business_tags (business_id, tag_id) VALUES (?, ?)', [businessId, tagId]);
  }

  revalidatePath('/dashboard/businesses', 'max');
  return { success: true, id: businessId };
}

export async function updateBusiness(id: number, formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const phone = formData.get('phone') as string;
  const website = formData.get('website') as string;
  const address = formData.get('address') as string;
  const city = formData.get('city') as string;
  const state = formData.get('state') as string;
  const zip_code = formData.get('zip_code') as string;
  const country = formData.get('country') as string;
  const notes = formData.get('notes') as string;
  const categoryIds = formData.getAll('categories') as string[];
  const tagIds = formData.getAll('tags') as string[];

  if (!name) {
    return { error: 'Name is required' };
  }

  await query(
    `UPDATE businesses SET name = ?, email = ?, phone = ?, website = ?, address = ?, city = ?, state = ?, zip_code = ?, country = ?, notes = ? WHERE id = ?`,
    [name, email || null, phone || null, website || null, address || null, city || null, state || null, zip_code || null, country || null, notes || null, id]
  );

  // Update categories
  await query('DELETE FROM business_categories WHERE business_id = ?', [id]);
  for (const categoryId of categoryIds) {
    await query('INSERT INTO business_categories (business_id, category_id) VALUES (?, ?)', [id, categoryId]);
  }

  // Update tags
  await query('DELETE FROM business_tags WHERE business_id = ?', [id]);
  for (const tagId of tagIds) {
    await query('INSERT INTO business_tags (business_id, tag_id) VALUES (?, ?)', [id, tagId]);
  }

  revalidatePath('/dashboard/businesses', 'max');
  revalidatePath(`/dashboard/businesses/${id}`, 'max');
  return { success: true };
}

export async function deleteBusiness(id: number) {
  await query('DELETE FROM businesses WHERE id = ?', [id]);
  revalidatePath('/dashboard/businesses', 'max');
  return { success: true };
}
