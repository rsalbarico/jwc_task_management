"use server";

import { query } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Create users table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create categories table
    await query(`
      CREATE TABLE IF NOT EXISTS categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        color VARCHAR(7) DEFAULT '#6366f1',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create tags table
    await query(`
      CREATE TABLE IF NOT EXISTS tags (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        color VARCHAR(7) DEFAULT '#10b981',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create businesses table
    await query(`
      CREATE TABLE IF NOT EXISTS businesses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(50),
        website VARCHAR(255),
        address TEXT,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create people table
    await query(`
      CREATE TABLE IF NOT EXISTS people (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(255) NOT NULL,
        last_name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(50),
        position VARCHAR(255),
        business_id INT,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE SET NULL
      )
    `);

    // Create business_categories junction table
    await query(`
      CREATE TABLE IF NOT EXISTS business_categories (
        business_id INT NOT NULL,
        category_id INT NOT NULL,
        PRIMARY KEY (business_id, category_id),
        FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
      )
    `);

    // Create business_tags junction table
    await query(`
      CREATE TABLE IF NOT EXISTS business_tags (
        business_id INT NOT NULL,
        tag_id INT NOT NULL,
        PRIMARY KEY (business_id, tag_id),
        FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      )
    `);

    // Create people_tags junction table
    await query(`
      CREATE TABLE IF NOT EXISTS people_tags (
        person_id INT NOT NULL,
        tag_id INT NOT NULL,
        PRIMARY KEY (person_id, tag_id),
        FOREIGN KEY (person_id) REFERENCES people(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      )
    `);

    // Create tasks table
    await query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status ENUM('pending', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
        priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
        due_date DATE,
        business_id INT,
        person_id INT,
        assigned_to INT,
        created_by INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE SET NULL,
        FOREIGN KEY (person_id) REFERENCES people(id) ON DELETE SET NULL,
        FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Insert default categories
    await query(`
      INSERT IGNORE INTO categories (id, name, description, color) VALUES
      (1, 'Technology', 'Tech companies and startups', '#3b82f6'),
      (2, 'Healthcare', 'Medical and healthcare services', '#ef4444'),
      (3, 'Finance', 'Financial services and banking', '#10b981'),
      (4, 'Retail', 'Retail and e-commerce', '#f59e0b'),
      (5, 'Manufacturing', 'Manufacturing and production', '#6366f1'),
      (6, 'Services', 'Professional services', '#8b5cf6')
    `);

    // Insert default tags
    await query(`
      INSERT IGNORE INTO tags (id, name, color) VALUES
      (1, 'VIP', '#ef4444'),
      (2, 'Lead', '#f59e0b'),
      (3, 'Partner', '#10b981'),
      (4, 'Vendor', '#3b82f6'),
      (5, 'Prospect', '#8b5cf6'),
      (6, 'Active', '#22c55e'),
      (7, 'Inactive', '#6b7280')
    `);

    return NextResponse.json({
      success: true,
      message: "Database migration completed successfully! All tables have been created.",
      tables: [
        "users",
        "categories",
        "tags",
        "businesses",
        "people",
        "business_categories",
        "business_tags",
        "people_tags",
        "tasks",
      ],
    });
  } catch (error) {
    console.error("Migration error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Migration failed",
      },
      { status: 500 }
    );
  }
}
