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
    "/lesson-templates",
    "/assets-library",
    "/images",
    "/maintenance",
];

function isPublicPath(pathname: string): boolean {
    return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p));
}

export async function proxy(req: NextRequest) {
    // const maintenance = process.env.NEXT_PUBLIC_MAINTENANCE_MODE === 'true'
    const maintenance = false
    if (maintenance && req.nextUrl.pathname !== '/maintenance') {
        return NextResponse.redirect(new URL('/maintenance', req.url))
    }
    if (!maintenance && req.nextUrl.pathname === '/maintenance') {
        return NextResponse.redirect(new URL('/', req.url))
    }

    const { pathname } = req.nextUrl;

    const token = req.cookies.get("authToken")?.value;
    const role = req.cookies.get("role")?.value;
    const workspaceType = req.cookies.get("workspaceType")?.value;
    // ✅ Allow public routes
    if (isPublicPath(pathname)) return NextResponse.next();

    // ✅ No token → redirect to login
    if (!token) {
        const loginUrl = new URL("/login", req.url);
        // loginUrl.searchParams.set("redirectTo", pathname);
        return NextResponse.redirect(loginUrl);
    }
    if (token) {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/validate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token }),
            });

            if (response.status !== 200) {
                const loginUrl = new URL("/login", req.url);
                // loginUrl.searchParams.set("redirectTo", pathname);
                return NextResponse.redirect(loginUrl);
            }

            // ✅ Valid token — get user data from response and update cookies
            const apiResponse = await response.json();

            if (apiResponse.status !== 200) {
                const loginUrl = new URL("/login", req.url);
                return NextResponse.redirect(loginUrl);
            }
            const res = NextResponse.next();

            // Update user data cookies from API response if available
            if (apiResponse?.data) {
                const { valid, workspaceType, userEmail, userRole, userId, workspaceId } = apiResponse.data;

                // Only proceed if token is valid
                if (!valid) {
                    const loginUrl = new URL("/login", req.url);
                    // loginUrl.searchParams.set("redirectTo", pathname);
                    return NextResponse.redirect(loginUrl);
                }

                // Update workspace data
                res.cookies.set("role", userRole, {
                    path: "/",
                    httpOnly: false,
                    maxAge: 60 * 60 * 24 * 7,
                    sameSite: "lax",
                });
                res.cookies.set("userId", userId, {
                    path: "/",
                    httpOnly: false,
                    maxAge: 60 * 60 * 24 * 7,
                    sameSite: "lax",
                });
                res.cookies.set("workspaceId", workspaceId, {
                    path: "/",
                    httpOnly: false,
                    maxAge: 60 * 60 * 24 * 7,
                    sameSite: "lax",
                });
                res.cookies.set("workspaceType", workspaceType, {
                    path: "/",
                    httpOnly: false,
                    maxAge: 60 * 60 * 24 * 7,
                    sameSite: "lax",
                });

                // Update user data (preserve existing firstName/lastName, update other fields)
                const existingUserDataCookie = req.cookies.get("userData")?.value;
                let existingUserData = null;

                if (existingUserDataCookie) {
                    try {
                        existingUserData = JSON.parse(decodeURIComponent(existingUserDataCookie));
                    } catch (e) {
                        console.error("Failed to parse existing userData cookie", e);
                    }
                }

                const userData = {
                    id: userId,
                    tenantId: workspaceId,
                    firstName: existingUserData?.firstName || "", // Preserve existing or empty
                    lastName: existingUserData?.lastName || "", // Preserve existing or empty
                    email: userEmail,
                    role: userRole,
                    status: "Active",
                    subscriptionPlan: workspaceType,
                };
                res.cookies.set("userData", JSON.stringify(userData), {
                    path: "/",
                    httpOnly: false,
                    maxAge: 60 * 60 * 24 * 7,
                    sameSite: "lax",
                });
            }

            return res;
        } catch (err) {
            console.error("Error validating token:", err);
            const loginUrl = new URL("/login", req.url);
            // loginUrl.searchParams.set("redirectTo", pathname);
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
