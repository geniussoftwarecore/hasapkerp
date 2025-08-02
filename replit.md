# Overview

This is a modern ERP (Enterprise Resource Planning) system called "حاسبك ERP" (Your Computer ERP) built as an Arabic-language business management application. The system provides comprehensive functionality for managing customers, products, inventory, sales, and generating invoices. It's designed as a full-stack web application with a React frontend and Express.js backend, targeting small to medium-sized businesses that need an integrated solution for their operations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Radix UI primitives with shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with custom Arabic RTL (right-to-left) support
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe forms
- **Internationalization**: Built-in Arabic language support with RTL layout

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Design**: RESTful API with standardized error handling
- **Development**: Hot reload with tsx for development server

## Authentication System
- **Provider**: Replit's OpenID Connect (OIDC) authentication
- **Session Management**: Express sessions with PostgreSQL store using connect-pg-simple
- **Security**: HTTP-only cookies with secure flags for production
- **User Management**: User profiles stored in database with unique email constraints

## Database Design
- **Database**: PostgreSQL with Neon serverless connection
- **Schema Management**: Drizzle Kit for migrations and schema evolution
- **Core Tables**:
  - Users (authentication and profiles)
  - Customers (client management with contact details)
  - Products (inventory items with pricing and stock tracking)
  - Invoices (sales transactions with status tracking)
  - Invoice Items (line items with quantity and pricing)
  - Sessions (authentication session storage)

## Application Structure
- **Shared Schema**: Common TypeScript types and Zod validation schemas
- **Modular Components**: Reusable UI components following shadcn/ui patterns
- **Page-based Routing**: Separate pages for dashboard, customers, products, and sales
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints
- **Error Handling**: Centralized error management with user-friendly messages

## Development Features
- **Type Safety**: Full TypeScript coverage across frontend and backend
- **Code Quality**: Consistent linting and formatting standards
- **Hot Reload**: Development server with automatic refresh
- **Build Process**: Production-optimized builds with code splitting

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Database Driver**: @neondatabase/serverless for optimized serverless connections

## Authentication Services
- **Replit Authentication**: OpenID Connect integration for user management
- **Passport.js**: Authentication middleware with OpenID Connect strategy

## UI and Styling
- **Radix UI**: Headless component primitives for accessible UI elements
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Tajawal font for Arabic text and Inter for numbers

## Development Tools
- **Vite**: Build tool and development server with React plugin
- **TypeScript**: Type checking and compilation
- **Drizzle Kit**: Database schema management and migrations
- **ESBuild**: Fast JavaScript bundler for production builds

## Runtime Libraries
- **React Query**: Server state management and caching
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema definition
- **Date-fns**: Date manipulation and formatting utilities