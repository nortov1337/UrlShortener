"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Users,
  Link2,
  MousePointerClick,
  TrendingUp,
  UserPlus,
  Clock,
} from "lucide-react";
import { StatCard, StatCardSkeleton } from "@/components/stat-card";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FadeIn } from "@/components/fade-in";
import { Stagger, StaggerItem } from "@/components/stagger";

interface Stats {
  totalUsers: number;
  totalLinks: number;
  anonymousLinks: number;
  registeredLinks: number;
  totalClicks: number;
  newUsersToday: number;
  newLinksToday: number;
}

interface RecentUser {
  id: string;
  username: string;
  email: string;
  createdAt: string;
}

interface RecentLink {
  id: string;
  shortCode: string;
  originalUrl: string;
  createdAt: string;
  userId: string | null;
}

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [recentLinks, setRecentLinks] = useState<RecentLink[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => {
        if (r.status === 403) router.push("/");
        return r.json();
      })
      .then((d) => {
        setStats(d.stats);
        setRecentUsers(d.recentUsers);
        setRecentLinks(d.recentLinks);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.08 }}
            >
              <StatCardSkeleton />
            </motion.div>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-32" />
              </CardHeader>
              <CardContent className="space-y-3">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Skeleton key={j} className="h-10 w-full" />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Users",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      description: `${stats?.newUsersToday ?? 0} today`,
    },
    {
      title: "Total Links",
      value: stats?.totalLinks ?? 0,
      icon: Link2,
      description: `${stats?.newLinksToday ?? 0} today`,
    },
    {
      title: "Total Clicks",
      value: stats?.totalClicks ?? 0,
      icon: MousePointerClick,
    },
    {
      title: "Links Breakdown",
      value: `${stats?.registeredLinks ?? 0} / ${stats?.anonymousLinks ?? 0}`,
      icon: TrendingUp,
      description: "Registered / Anonymous",
    },
  ];

  return (
    <div className="space-y-8">
      <FadeIn direction="up" delay={0.05}>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin</h1>
          <p className="text-muted-foreground">
            Monitor and manage your URL shortener
          </p>
        </div>
      </FadeIn>

      <Stagger staggerDelay={0.06}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card, i) => (
            <StaggerItem key={i}>
              <motion.div
                whileHover={{ y: -2, transition: { duration: 0.2 } }}
              >
                <StatCard {...card} />
              </motion.div>
            </StaggerItem>
          ))}
        </div>
      </Stagger>

      <div className="grid gap-6 lg:grid-cols-2">
        <FadeIn direction="up" delay={0.2}>
          <motion.div whileHover={{ y: -1 }} transition={{ duration: 0.2 }}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-muted-foreground" />
                  Recent Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentUsers.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    No users yet
                  </p>
                ) : (
                  <div className="space-y-1">
                    {recentUsers.map((u, i) => (
                      <motion.div
                        key={u.id}
                        className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-accent transition-colors cursor-pointer"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay: i * 0.04 }}
                        onClick={() => router.push(`/admin/users/${u.id}`)}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium">
                            {u.username[0].toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">
                              {u.username}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {u.email}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </FadeIn>

        <FadeIn direction="up" delay={0.25}>
          <motion.div whileHover={{ y: -1 }} transition={{ duration: 0.2 }}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  Recent Links
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentLinks.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    No links yet
                  </p>
                ) : (
                  <div className="space-y-1">
                    {recentLinks.map((l, i) => (
                      <motion.div
                        key={l.id}
                        className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-accent transition-colors"
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay: i * 0.04 }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                            <Link2 className="h-4 w-4 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">
                              /{l.shortCode}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {l.originalUrl}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {l.userId ? (
                            <Badge variant="outline" className="text-xs">
                              Registered
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs">
                              Anonymous
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {new Date(l.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </motion.div>
                    ))}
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
