"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FadeIn } from "@/components/fade-in";

export default function Home() {
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [user, setUser] = useState<{ id: string; username: string } | null>(
    null
  );
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalUrl: url,
          shortCode: alias || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      setResult(`${window.location.origin}/${data.link.shortCode}`);
      setUrl("");
      setAlias("");
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center flex-1 px-4">
      <div className="w-full max-w-lg space-y-8">
        <FadeIn direction="up" delay={0.1}>
          <div className="text-center">
            <motion.h1
              className="text-5xl font-bold tracking-tight"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            >
              URL Shortener
            </motion.h1>
            <motion.p
              className="mt-3 text-muted-foreground text-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.15 }}
            >
              Paste a link to shorten it
            </motion.p>
          </div>
        </FadeIn>

        <FadeIn direction="up" delay={0.2}>
          <motion.div
            whileHover={{ scale: 1.005 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="overflow-hidden border-border/60 shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Shorten a URL</CardTitle>
                <CardDescription>
                  {user
                    ? `Logged in as ${user.username}`
                    : "Anonymous — links won't appear in your dashboard"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="url" className="text-sm font-medium">
                      URL
                    </label>
                    <Input
                      id="url"
                      type="url"
                      placeholder="https://example.com/very-long-url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      required
                      className="transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-primary/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="alias" className="text-sm font-medium">
                      Custom alias{" "}
                      <span className="text-muted-foreground font-normal">
                        (optional)
                      </span>
                    </label>
                    <Input
                      id="alias"
                      type="text"
                      placeholder="my-custom-alias"
                      value={alias}
                      onChange={(e) => setAlias(e.target.value)}
                      className="transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-primary/30"
                    />
                  </div>
                  {error && (
                    <motion.p
                      className="text-sm text-destructive"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      transition={{ duration: 0.2 }}
                    >
                      {error}
                    </motion.p>
                  )}
                  {result && (
                    <motion.div
                      className="rounded-lg border bg-muted/30 p-3 text-sm"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <span className="text-muted-foreground">Short URL: </span>
                      <a
                        href={result}
                        target="_blank"
                        className="font-medium text-primary hover:underline"
                      >
                        {result}
                      </a>
                    </motion.div>
                  )}
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Shortening...
                      </span>
                    ) : (
                      "Shorten"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </FadeIn>

        <FadeIn direction="up" delay={0.3}>
          <motion.div
            className="flex justify-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            {user ? (
              <Button
                variant="outline"
                onClick={() => router.push("/dashboard")}
                className="transition-all duration-200 hover:shadow-sm"
              >
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={() => router.push("/login")}
                  className="transition-all duration-200 hover:shadow-sm"
                >
                  Log In
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push("/register")}
                  className="transition-all duration-200 hover:shadow-sm"
                >
                  Register
                </Button>
              </>
            )}
          </motion.div>
        </FadeIn>
      </div>
    </div>
  );
}
