import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAuth = !!token
    const isAuthPage = req.nextUrl.pathname.startsWith('/login')

    if (isAuthPage) {
      if (isAuth) {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
      return null
    }

    if (!isAuth) {
      let from = req.nextUrl.pathname
      if (req.nextUrl.search) {
        from += req.nextUrl.search
      }

      return NextResponse.redirect(
        new URL(`/login?from=${encodeURIComponent(from)}`, req.url)
      )
    }

    // Check role-based access
    const pathname = req.nextUrl.pathname
    const userRole = token?.role

    // Super admin can access everything
    if (userRole === 'ADMIN') {
      return null
    }

    // Sales admin restrictions
    if (userRole === 'SALES') {
      const restrictedPaths = ['/settings', '/reports/export']
      if (restrictedPaths.some(path => pathname.startsWith(path))) {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
    }

    return null
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|public).*)'],
}
