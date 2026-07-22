"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { use } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Shield,
  ShieldOff,
  Calendar,
  Link2,
  Mail,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Toaster } from "@/components/ui/sonner";
import { FadeIn } from "@/components/fade-in";
import { toast } from "sonner";

interface UserProfile {
  id: string;
  username: string;
  email: string;
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
  _count: { links: number };
}

interface UserLink {
  id: string;
  originalUrl: string;
  shortCode: string;
  clicks: number;
  createdAt: string;
}

export default function UserProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [links, setLinks] = useState<UserLink[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/admin/users/${id}`)
      .then((r) => {
        if (r.status === 403) router.push("/");
        return r.json();
      })
      .then((d) => {
        setUser(d.user);
        setLinks(d.links);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id, router]);

  async function toggleAdmin() {
    if (!user) return;
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAdmin: !user.isAdmin }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Failed to update");
      return;
    }
    setUser((prev) => prev ? { ...prev, isAdmin: !prev.isAdmin } : prev);
    toast(user.isAdmin ? "Admin rights removed" : "Admin rights granted");
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <p className="text-muted-foreground">User not found.</p>;
  }

  return (
    <div className="space-y-6">
      <Toaster />
      <FadeIn direction="up" delay={0.05}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/admin/users")}
          className="gap-1 transition-all duration-200 hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Users
        </Button>
      </FadeIn>

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <FadeIn direction="up" delay={0.1}>
          <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <motion.div
                  className="flex flex-col items-center gap-3 pb-4 border-b"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.15 }}
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-bold">
                    {user.username[0].toUpperCase()}
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-lg">{user.username}</p>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3, delay: 0.2 }}
                    >
                      <Badge
                        variant={user.isAdmin ? "default" : "secondary"}
                        className="mt-1"
                      >
                        {user.isAdmin ? "Admin" : "User"}
                      </Badge>
                    </motion.div>
                  </div>
                </motion.div>

                <motion.div
                  className="space-y-3 text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                >
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    {user.email}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Joined {new Date(user.createdAt).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Link2 className="h-4 w-4" />
                    {user._count.links} links
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.25 }}
                >
                  <Button
                    variant="outline"
                    className="w-full gap-2 transition-all duration-200 hover:shadow-sm"
                    onClick={toggleAdmin}
                  >
                    {user.isAdmin ? (
                      <>
                        <ShieldOff className="h-4 w-4" />
                        Remove Admin
                      </>
                    ) : (
                      <>
                        <Shield className="h-4 w-4" />
                        Make Admin
                      </>
                    )}
                  </Button>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        </FadeIn>

        <FadeIn direction="up" delay={0.15}>
          <motion.div whileHover={{ y: -1 }} transition={{ duration: 0.2 }}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Link2 className="h-4 w-4 text-muted-foreground" />
                  Links ({links.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {links.length === 0 ? (
                  <motion.div
                    className="flex flex-col items-center py-12 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                  >
                    <ExternalLink className="h-12 w-12 text-muted-foreground/40" />
                    <p className="mt-4 text-sm text-muted-foreground">
                      No links created
                    </p>
                  </motion.div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Short</TableHead>
                          <TableHead>Original URL</TableHead>
                          <TableHead className="text-center">Clicks</TableHead>
                          <TableHead>Created</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {links.map((l, i) => (
                          <motion.tr
                            key={l.id}
                            className="border-b transition-colors hover:bg-muted/30"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25, delay: i * 0.04 }}
                          >
                            <TableCell className="font-mono text-sm">
                              /{l.shortCode}
                            </TableCell>
                            <TableCell className="max-w-48 truncate text-sm text-muted-foreground">
                              {l.originalUrl}
                            </TableCell>
                            <TableCell className="text-center text-sm">
                              {l.clicks}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(l.createdAt).toLocaleDateString()}
                            </TableCell>
                          </motion.tr>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </FadeIn>
      </div>
    </div>
  );
}
