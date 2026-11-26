import { createNeonAuth } from "@neon/auth/next/server";
import { unstable_rethrow } from "next/navigation";

export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: {
    secret: process.env.NEON_AUTH_COOKIE_SECRET!,
    sessionDataTtl: 300,
  },
});

export interface CreatorSession {
  user: {
    id: string;
    email: string;
    name?: string | null;
  };
}

/**
 * Resolves the authenticated creator session on the server, returning null
 * when unauthenticated or when upstream auth cannot be reached.
 */
export async function getCreatorSession(): Promise<CreatorSession | null> {
  try {
    const { data } = await auth.getSession();
    if (!data?.user) {
      return null;
    }
    return {
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
      },
    };
  } catch (err) {
    unstable_rethrow(err);
    return null;
  }
}
