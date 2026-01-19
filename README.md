# Jollibee Task Management System

A comprehensive task management application built with Next.js, React, and MySQL for managing business contacts, tasks, and team collaboration.

## 🚀 Features

- **User Authentication**: Secure login system with JWT tokens
- **Business Management**: Create and manage business contacts with detailed information
- **Task Management**: Organize tasks with priorities, due dates, and status tracking
- **Contact Management**: Maintain people/contacts database with business associations
- **Category System**: Organize businesses and tasks with customizable categories
- **Tag System**: Flexible tagging for businesses and contacts
- **Dashboard**: Comprehensive dashboard with overview and navigation
- **Responsive Design**: Mobile-friendly interface built with Tailwind CSS

## 🛠️ Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **UI Components**: Radix UI, Tailwind CSS
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Styling**: Tailwind CSS with custom components
- **Forms**: React Hook Form with Zod validation

## 📋 Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- npm or pnpm

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/rsalbarico/jwc_task_management.git
   cd jwc_task_management
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Environment Setup**
   - Copy the environment configuration from `env-setup.txt`
   - Create a `.env.local` file in the root directory
   - Update the database credentials according to your MySQL setup

4. **Database Setup**
   - Create a new MySQL database named `jollibee_dbase`
   - Import the `database.sql` file to set up all required tables:
     ```sql
     mysql -u your_username -p jollibee_dbase < database.sql
     ```
   - Alternatively, you can use the migration script by visiting `/api/migrate` after starting the application

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Build for production**
   ```bash
   npm run build
   npm run start
   ```

The application will be available at `http://localhost:3000`

## 📁 Project Structure

```
├── app/                    # Next.js app directory
│   ├── actions/           # Server actions for CRUD operations
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard pages
│   └── login/             # Authentication page
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components (Radix UI)
│   ├── forms/            # Form components
│   └── dashboard/        # Dashboard-specific components
├── lib/                   # Utility functions and configurations
├── public/               # Static assets
└── scripts/              # Database scripts
```

## 🔧 Database Schema

The application uses MySQL with the following main tables:

- **users**: User authentication and profiles
- **businesses**: Business contact information
- **people**: Individual contacts with business associations
- **tasks**: Task management with assignments and status
- **categories**: Categorization system for businesses
- **tags**: Flexible tagging system for businesses and people

## 🎨 UI Components

Built with modern UI components:
- Radix UI primitives for accessibility
- Tailwind CSS for styling
- Custom components for forms and layouts
- Responsive design with mobile support

## 📱 Screenshots

### Login Page
![Login Page](register_page.png)

### Dashboard Overview
![Dashboard](dashboard_page.png)

### Dashboard Details
![Dashboard Details](dashboard_page_2.png)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is private and proprietary to Jollibee Worldwide Services.

## 🆘 Support

For support or questions, please contact the development team.

---

**Built with ❤️ for Jollibee Worldwide Services**