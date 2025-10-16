import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PATHS = [
  "/login",
  "/register",
  "/favicon.ico",
  "/_next",
  "/api/health",
  "/privacy",
  "/contact",
  "/verification",
  "/password",
  "/change-password",
  "/password-verification",
  "/reset-password",
];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p));
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const token = req.cookies.get("authToken")?.value;
  const role = req.cookies.get("role")?.value;
  const workspaceType = req.cookies.get("workspaceType")?.value;
  const validated = req.cookies.get("tokenValidated")?.value; 

  // ✅ Allow public routes
  if (isPublicPath(pathname)) return NextResponse.next();

  // ✅ No token → redirect to login
  if (!token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }
  if (validated !== "true") {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify({ token }),
      });
      
      if (!response.ok) {
        const loginUrl = new URL("/login", req.url);
        loginUrl.searchParams.set("redirectTo", pathname);
        return NextResponse.redirect(loginUrl);
      }

      const data = await response.json();
      
      // Check for business logic errors in successful HTTP responses
      if (data && typeof data === 'object' && 'success' in data && data.success === false) {
        const loginUrl = new URL("/login", req.url);
        loginUrl.searchParams.set("redirectTo", pathname);
        return NextResponse.redirect(loginUrl);
      }
  
      // ✅ Valid token — set short-lived cookie
      const res = NextResponse.next();
      res.cookies.set("tokenValidated", "true", {
        path: "/",
        httpOnly: true,
        maxAge: 60 * 10, // 10 minutes
        sameSite: "lax",
      });
      return res;
    } catch (err) {
      console.error("Error validating token:", err);
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("redirectTo", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }
  

   // ✅ Redirect logged-in users away from login/register/verification
   if (token && ["/login", "/register", "/verification"].includes(pathname)) {
    return handleRoleRedirect(req, pathname, role, workspaceType);
  }
  // ✅ If visiting "/", redirect to dashboard
  if (pathname === "/") {
    return handleRoleRedirect(req, pathname, role, workspaceType);
  }

  // ✅ Prevent redirect loop if already on correct page
  const userTarget = getTargetPath(role, workspaceType);
  if (pathname.startsWith(userTarget)) {
    return NextResponse.next();
  }

  // ✅ Skip validation if already validated
  if (validated === "true") {
    return NextResponse.next();
  }
}

function getTargetPath(role?: string, workspaceType?: string): string {
  const type = workspaceType?.toUpperCase() ?? "";

  if (role === "SUPER_ADMIN") return "/super-admin";

  if (["AUTHOR", "TENANT"].includes(role || "") && ["FREE", "FREE FOR LIFE", "FREEMIUM"].includes(type)) {
    return "/scorm-creator";
  }

  if (role === "AUTHOR" && type === "TRIAL") return "/author";
  if (role === "TENANT" && type === "TRIAL") return "/tenant-admin";

  switch (role) {
    case "AUTHOR":
      return "/author";
    case "TENANT":
      return "/tenant-admin";
    default:
      return "/";
  }
}

function handleRoleRedirect(req: NextRequest, pathname: string, role?: string, workspaceType?: string): NextResponse {
  const target = getTargetPath(role, workspaceType);

  if (pathname.startsWith(target)) return NextResponse.next();

  if (["/", "/login", "/register", "/verification"].includes(pathname)) {
    return NextResponse.redirect(new URL(target, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/health).*)"],
};
