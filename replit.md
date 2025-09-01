# LivrosUsados - Used Books Marketplace

## Overview

LivrosUsados is a web application for buying and selling used books. The platform allows users to list books with detailed information including images, search and filter available books, communicate with sellers through an integrated chat system, and manage their listings through a personal dashboard. The application targets students, book enthusiasts, and casual sellers who want to trade used books at affordable prices.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React with TypeScript** - Component-based architecture using functional components and hooks
- **Vite** - Build tool and development server for fast hot module replacement
- **Wouter** - Lightweight client-side routing library
- **Tailwind CSS** - Utility-first CSS framework for styling
- **shadcn/ui** - Pre-built component library with Radix UI primitives for accessible UI components
- **React Hook Form** - Form handling with validation using Zod schemas
- **TanStack Query** - Server state management with caching, background updates, and optimistic updates

### Backend Architecture
- **Express.js** - Node.js web framework handling API routes and middleware
- **Session-based Authentication** - Using Passport.js with local strategy and bcrypt for password hashing
- **File Upload Handling** - Multer middleware for processing book images with file type validation and size limits
- **RESTful API Design** - Structured endpoints for books, users, cart, messages, and reports

### Database Layer
- **Drizzle ORM** - Type-safe database toolkit with PostgreSQL dialect
- **PostgreSQL** - Primary database via Neon serverless connection
- **Database Schema** - Relational design with users, books, book_images, carts, cart_items, messages, and reports tables
- **Connection Pooling** - Neon serverless pool for efficient database connections

### State Management
- **React Context** - Authentication state management with AuthProvider
- **TanStack Query** - Server state caching and synchronization
- **Local Component State** - useState and useReducer for UI-specific state

### File Storage
- **Local File System** - Images stored in uploads directory with static file serving
- **Image Processing** - File validation for JPEG, PNG, WebP formats with 5MB size limit

### Security Measures
- **Password Hashing** - Scrypt-based password hashing with salt
- **Session Management** - Secure session storage with PostgreSQL session store
- **File Upload Security** - MIME type validation and file size limits
- **CORS Configuration** - Cross-origin resource sharing for uploaded files

### Development Workflow
- **TypeScript Configuration** - Strict type checking across client, server, and shared code
- **Path Aliases** - Absolute imports for better code organization
- **Development Tools** - ESBuild for production builds, Replit integration for development

## External Dependencies

### Database Services
- **Neon Database** - Serverless PostgreSQL hosting with connection pooling
- **connect-pg-simple** - PostgreSQL session store for Express sessions

### UI and Styling
- **Radix UI** - Headless UI components for accessibility and behavior
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library for consistent iconography
- **class-variance-authority** - Utility for creating component variants

### Development and Build Tools
- **Vite** - Frontend build tool and development server
- **ESBuild** - JavaScript bundler for server-side code
- **TypeScript** - Type system for JavaScript
- **Drizzle Kit** - Database migration and schema management

### Authentication and Security
- **Passport.js** - Authentication middleware with local strategy
- **bcryptjs** - Password hashing library
- **express-session** - Session middleware for Express

### Form Handling and Validation
- **React Hook Form** - Form library with validation
- **Zod** - Schema validation library
- **@hookform/resolvers** - Resolver for integrating Zod with React Hook Form

### File Processing
- **Multer** - File upload middleware for Express
- **File system operations** - Node.js fs module for file management

### Client-Server Communication
- **TanStack React Query** - Data fetching and caching library
- **Wouter** - Lightweight routing for React applications