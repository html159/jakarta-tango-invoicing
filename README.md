# Jakarta Tango Marathon - Invoicing System

A comprehensive sales invoicing system for the Jakarta Tango Marathon event with PDF generation, QR codes, and Excel export capabilities.

## Features

- **Role-based Authentication**: Super admin and sales admin access levels
- **Invoice Management**: Create, edit, and manage invoices with audit trails
- **PDF Generation**: Generate invoices and receipts with QR codes
- **Dashboard**: Real-time revenue, income, and receivables tracking
- **Excel/CSV Export**: Export sales data and invoice reports
- **Multi-currency Support**: USD and IDR pricing
- **Ticket Verification**: QR code-based ticket verification system

## Default Accounts

- **Super Admin**: `admin` / `ganchoboleo`
- **Sales Admin**: `sales` / `tango`

## Quick Start

1. **Initialize Database**: Visit `/setup` to initialize the database with default data
2. **Login**: Use one of the default accounts to access the system
3. **Create Invoices**: Start creating invoices for your customers
4. **Generate PDFs**: Download invoice and receipt PDFs
5. **Export Data**: Export sales reports and invoice data

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: SQLite (for easy deployment)
- **Authentication**: NextAuth.js
- **PDF Generation**: jsPDF with QR codes
- **Export**: xlsx library for Excel files

## Environment Variables

Create a `.env.local` file with:

```
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
```

## Development

```bash
npm install
npm run dev
```

## Deployment

This application is designed to be deployed on Vercel for free:

1. Push to GitHub
2. Connect to Vercel
3. Deploy with environment variables
4. Visit `/setup` to initialize the database

## Invoice Features

- Customer information management
- Multiple ticket types (Single Day, Three Day)
- Multi-currency support (USD/IDR)
- Payment status tracking
- Audit trail for changes
- PDF generation with QR codes
- Receipt generation for paid invoices

## Admin Features

- Dashboard with financial overview
- Invoice management and editing
- Settings panel for pricing and payment info
- Excel/CSV export functionality
- Role-based access control

## Sales Admin Features

- Invoice creation and management
- PDF generation and downloads
- Dashboard viewing
- Limited export capabilities