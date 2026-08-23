import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // If visiting /admin/login, bypass auth check
        if (req.nextUrl.pathname === '/admin/login') {
          return true;
        }
        // Require valid token for any other /admin routes
        return !!token;
      },
    },
    pages: {
      signIn: '/admin/login',
    },
  }
);

export const config = {
  matcher: ['/admin/(.*)', '/admin', '/api/admin/(.*)', '/api/admin'],
};
