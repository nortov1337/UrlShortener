"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { use } from "react";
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
import { Toaster } from "@/components/ui/sonner";
import { FadeIn } from "@/components/fade-in";
import { toast } from "sonner";

export default function EditLinkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [originalUrl, setOriginalUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    async function loadLink() {
      const res = await fetch(`/api/links?id=${id}`);
      if (!res.ok) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      const link = data.links.find((l: { id: string }) => l.id === id);
      if (link) {
        setOriginalUrl(link.originalUrl);
      }
      setFetching(false);
    }
    loadLink();
  }, [id, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch(`/api/links/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ originalUrl }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      setLoading(false);
      return;
    }
    toast("Link updated");
    router.push("/dashboard");
  }

  if (fetching) {
    return (
      <div className="mx-auto max-w-lg w-full px-4 py-8">
        <div className="space-y-4">
          <div className="h-8 w-48 rounded-lg bg-muted/50 animate-pulse" />
          <div className="h-48 rounded-xl bg-muted/30 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg w-full px-4 py-8">
      <Toaster />
      <FadeIn direction="up" delay={0.1}>
        <motion.div
          whileHover={{ scale: 1.003 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="overflow-hidden border-border/60 shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Edit Link</CardTitle>
              <CardDescription>
                Update the destination URL
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <motion.div
                  className="space-y-2"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <label htmlFor="url" className="text-sm font-medium">
                    Original URL
                  </label>
                  <Input
                    id="url"
                    type="url"
                    placeholder="https://example.com/very-long-url"
                    value={originalUrl}
                    onChange={(e) => setOriginalUrl(e.target.value)}
                    required
                    className="transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-primary/30"
                  />
                </motion.div>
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
                <motion.div
                  className="flex gap-3"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.15 }}
                >
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    className="transition-all duration-200"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="transition-all duration-200"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Saving...
                      </span>
                    ) : (
                      "Save"
                    )}
                  </Button>
                </motion.div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </FadeIn>
    </div>
  );
}
