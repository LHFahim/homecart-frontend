import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

function getStringField(
  source: Record<string, unknown> | null,
  keys: string[],
): string | null {
  if (!source) {
    return null;
  }

  for (const key of keys) {
    const value = source[key];

    if (typeof value === "string" && value.length > 0) {
      return value;
    }
  }

  return null;
}

function toApiUrl(baseUrl: string, path: string): string {
  return new URL(
    path.replace(/^\//, ""),
    baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`,
  ).toString();
}

function getTokenExpiry(token: string): number | null {
  try {
    const payload: unknown = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString("utf8"),
    );
    const exp = (payload as { exp?: unknown } | null)?.exp;

    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
}

async function refreshTokens(
  refreshToken: string,
): Promise<{ accessToken: string; refreshToken: string } | null> {
  const apiBaseUrl = process.env.AUTH_API_BASE_URL;

  if (!apiBaseUrl) {
    return null;
  }

  try {
    const response = await fetch(toApiUrl(apiBaseUrl, "auth/refresh-token"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as Record<string, unknown>;
    const accessToken = getStringField(payload, ["access_token"]);

    return accessToken
      ? {
          accessToken,
          refreshToken:
            getStringField(payload, ["refresh_token"]) ?? refreshToken,
        }
      : null;
  } catch {
    return null;
  }
}

const credentialsSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(8).max(72),
});

export const {
  handlers: { GET, POST },
  signIn,
  signOut,
  auth,
} = NextAuth({
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsedCredentials = credentialsSchema.safeParse(rawCredentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const apiBaseUrl = process.env.AUTH_API_BASE_URL;

        if (!apiBaseUrl) {
          return null;
        }

        const loginApiUrl = toApiUrl(apiBaseUrl, "auth/login/email");

        try {
          const response = await fetch(loginApiUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: parsedCredentials.data.email,
              password: parsedCredentials.data.password,
            }),
          });

          if (!response.ok) {
            return null;
          }

          const payload: unknown = await response.json();
          const asRecord =
            payload && typeof payload === "object"
              ? (payload as Record<string, unknown>)
              : null;
          const dataContainer =
            asRecord && asRecord.data && typeof asRecord.data === "object"
              ? (asRecord.data as Record<string, unknown>)
              : null;
          const tokenContainer =
            dataContainer &&
            dataContainer.token &&
            typeof dataContainer.token === "object"
              ? (dataContainer.token as Record<string, unknown>)
              : null;
          const tokensContainer =
            dataContainer &&
            dataContainer.tokens &&
            typeof dataContainer.tokens === "object"
              ? (dataContainer.tokens as Record<string, unknown>)
              : null;
          const userContainer =
            asRecord && asRecord.user && typeof asRecord.user === "object"
              ? (asRecord.user as Record<string, unknown>)
              : dataContainer &&
                  dataContainer.user &&
                  typeof dataContainer.user === "object"
                ? (dataContainer.user as Record<string, unknown>)
                : asRecord;

          const accessTokenFromApi =
            getStringField(asRecord, ["accessToken", "access_token", "jwt"]) ??
            getStringField(dataContainer, [
              "accessToken",
              "access_token",
              "jwt",
            ]) ??
            getStringField(tokensContainer, [
              "accessToken",
              "access_token",
              "jwt",
              "access",
            ]) ??
            getStringField(tokenContainer, [
              "accessToken",
              "access_token",
              "jwt",
            ]) ??
            getStringField(asRecord, ["token"]) ??
            getStringField(dataContainer, ["token"]);

          if (!accessTokenFromApi) {
            return null;
          }

          const emailFromApi =
            typeof userContainer?.email === "string"
              ? userContainer.email
              : parsedCredentials.data.email;
          const nameFromApi =
            typeof userContainer?.name === "string"
              ? userContainer.name
              : "HomeCart User";
          const idFromApi =
            getStringField(userContainer, ["id", "userId", "_id", "sub"]) ??
            emailFromApi;

          return {
            id: idFromApi,
            email: emailFromApi,
            name: nameFromApi,
            accessToken: accessTokenFromApi,
            refreshToken:
              getStringField(asRecord, ["refresh_token"]) ?? undefined,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        if (typeof user.id === "string") {
          token.userId = user.id;
        }

        if (typeof user.accessToken === "string") {
          token.accessToken = user.accessToken;
        }

        token.refreshToken = user.refreshToken;

        return token;
      }

      // Renew shortly before expiry so people stay signed in on their phones.
      const expiresAt =
        typeof token.accessToken === "string"
          ? getTokenExpiry(token.accessToken)
          : null;

      if (
        typeof token.refreshToken === "string" &&
        expiresAt !== null &&
        Date.now() > expiresAt - 60_000
      ) {
        const refreshed = await refreshTokens(token.refreshToken);

        if (refreshed) {
          token.accessToken = refreshed.accessToken;
          token.refreshToken = refreshed.refreshToken;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.userId === "string") {
        session.user.id = token.userId;
      }

      if (typeof token.accessToken === "string") {
        session.accessToken = token.accessToken;
      }

      return session;
    },
  },
});
