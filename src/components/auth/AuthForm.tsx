"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { authClient } from "@/lib/auth-client";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isSignup = mode === "signup";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (isSignup) {
        const result = await authClient.signUp.email({
          email,
          password,
          name: name.trim() || email.split("@")[0],
        });
        if (result.error) {
          setError(result.error.message || "Could not create account.");
          return;
        }
      } else {
        const result = await authClient.signIn.email({
          email,
          password,
        });
        if (result.error) {
          setError(result.error.message || "Invalid email or password.");
          return;
        }
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-canvas">
      <header className="h-16 sticky top-0 z-30 bg-canvas/85 backdrop-blur-sm">
        <div className="max-w-[1040px] mx-auto h-full px-6 flex items-center justify-between gap-4">
          <BrandLogo href="/" />
          <nav
            aria-label="Primary navigation"
            className="inline-flex items-center p-1 bg-subtle border border-outline rounded-full gap-1"
          >
            <Link
              href="/"
              className="px-4 py-1.5 rounded-full text-text-secondary hover:text-text-primary font-label text-label-md transition-colors duration-state-change"
            >
              Home
            </Link>
            <Link
              href="/login"
              aria-current={!isSignup ? "page" : undefined}
              className={`px-4 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                !isSignup
                  ? "bg-surface text-text-primary border border-outline"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              aria-current={isSignup ? "page" : undefined}
              className={`px-4 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                isSignup
                  ? "bg-primary text-on-primary"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Sign Up
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md bg-surface border border-outline rounded-lg p-8 stage-shadow flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline text-headline-md text-text-primary">
              {isSignup ? "Create your creator account" : "Sign in to Okayed"}
            </h1>
            <p className="font-body text-body-md text-text-secondary">
              {isSignup
                ? "Upload deliverables and share zero-login magic review links."
                : "Access your deliverables, versions, and client sign-offs."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {isSignup && (
              <Input
                id="name"
                label="Name"
                type="text"
                autoComplete="name"
                placeholder="Alex Rivera"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}
            <Input
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="alex@studio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              id="password"
              label="Password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              placeholder="••••••••"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && (
              <p
                role="alert"
                className="px-3.5 py-2 rounded-lg bg-status-changes-bg text-status-changes font-body text-body-sm"
              >
                {error}
              </p>
            )}

            <Button type="submit" disabled={submitting} className="w-full mt-1">
              {submitting
                ? isSignup
                  ? "Creating account..."
                  : "Signing in..."
                : isSignup
                  ? "Create Account"
                  : "Sign In"}
            </Button>
          </form>

          <p className="font-body text-body-sm text-text-secondary text-center">
            {isSignup ? "Already have an account?" : "Need a creator account?"}{" "}
            <Link
              href={isSignup ? "/login" : "/signup"}
              className="font-label text-text-primary hover:underline"
            >
              {isSignup ? "Sign in" : "Sign up"}
            </Link>
          </p>
        </div>
      </main>

      <footer className="pb-8 px-6 text-center font-label text-label-sm text-text-muted">
        Clients never need an account to review or approve your work.
      </footer>
    </div>
  );
}
