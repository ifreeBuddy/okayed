import { auth } from "@/lib/auth";

// Protect creator dashboard routes while keeping public review links open
export default auth.middleware({
  loginUrl: "/login",
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
