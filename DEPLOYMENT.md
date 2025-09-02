# Deployment Guide - Jakarta Tango Marathon Invoicing System

## Free Deployment on Vercel

Vercel offers the best free hosting for Next.js applications with the following benefits:
- **Forever Free**: Generous free tier with 100GB bandwidth/month
- **Automatic HTTPS**: SSL certificates included
- **Global CDN**: Fast worldwide access
- **Zero Configuration**: Deploy directly from GitHub

### Step-by-Step Deployment

#### 1. Create GitHub Repository

1. Go to [GitHub](https://github.com) and create a new repository
2. Name it `jakarta-tango-invoicing`
3. Make it public (required for free Vercel deployment)

#### 2. Push Code to GitHub

```bash
# Add GitHub remote (replace with your repository URL)
git remote add origin https://github.com/yourusername/jakarta-tango-invoicing.git

# Push to GitHub
git branch -M main
git push -u origin main
```

#### 3. Deploy to Vercel

1. Go to [Vercel](https://vercel.com)
2. Sign up/login with your GitHub account
3. Click "New Project"
4. Import your `jakarta-tango-invoicing` repository
5. Configure environment variables:
   - `DATABASE_URL`: `file:./dev.db`
   - `NEXTAUTH_SECRET`: Generate a random secret (use: `openssl rand -base64 32`)
   - `NEXTAUTH_URL`: Your Vercel domain (will be provided after deployment)

#### 4. Initialize the Application

1. After deployment, visit your Vercel URL
2. Go to `/setup` to initialize the database
3. Login with default credentials:
   - **Super Admin**: `admin` / `ganchoboleo`
   - **Sales Admin**: `sales` / `tango`

### Important Notes

- **Database**: Uses SQLite file database which persists on Vercel
- **File Storage**: Invoices and receipts are generated on-demand
- **Security**: Change default passwords after first login
- **Backup**: Export data regularly using the built-in export features

### Alternative Free Hosting Options

1. **Netlify**: Similar to Vercel, great for static sites
2. **Railway**: Good for full-stack apps with database
3. **Render**: Free tier with persistent storage

### Production Considerations

- Change default passwords immediately
- Set up regular data backups
- Monitor usage to stay within free tier limits
- Consider upgrading to paid plans for production use

### Support

For issues or questions:
1. Check the application logs in Vercel dashboard
2. Verify environment variables are set correctly
3. Ensure database is initialized via `/setup` page
