"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { FadeIn } from "@/components/fade-in";
import { toast } from "sonner";

interface Link {
  id: string;
  originalUrl: string;
  shortCode: string;
  clicks: number;
  createdAt: string;
}

export default function DashboardPage() {
  const [links, setLinks] = useState<Link[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  async function fetchLinks() {
    const params = new URLSearchParams({ search, sort, order });
    const res = await fetch(`/api/links?${params}`);
    if (!res.ok) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    setLinks(data.links);
    setLoading(false);
  }

  useEffect(() => {
    fetchLinks();
  }, [search, sort, order]);

  async function handleDelete(id: string) {
    const res = await fetch(`/api/links/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLinks((prev) => prev.filter((l) => l.id !== id));
      toast("Link deleted");
    }
  }

  function copyToClipboard(shortCode: string) {
    navigator.clipboard.writeText(`${window.location.origin}/${shortCode}`);
    toast("Copied to clipboard");
  }

  return (
    <div className="mx-auto max-w-5xl w-full px-4 py-8">
      <Toaster />
      <FadeIn direction="up" delay={0.1}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Manage your shortened links
            </p>
          </div>
          <Button
            onClick={() => router.push("/dashboard/new")}
            className="transition-all duration-200 hover:shadow-sm"
          >
            Create Link
          </Button>
        </div>
      </FadeIn>

      <FadeIn direction="up" delay={0.15}>
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1 max-w-xs">
            <Input
              placeholder="Search links..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-primary/30"
            />
            <svg
              className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>
          <Select value={sort} onValueChange={(v) => v && setSort(v)}>
            <SelectTrigger className="w-32">
              <SelectValue>
                <span className="capitalize">{sort === "createdAt" ? "Created" : sort === "originalUrl" ? "URL" : "Clicks"}</span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Created</SelectItem>
              <SelectItem value="clicks">Clicks</SelectItem>
              <SelectItem value="originalUrl">URL</SelectItem>
            </SelectContent>
          </Select>
          <Select value={order} onValueChange={(v) => v && setOrder(v)}>
            <SelectTrigger className="w-24">
              <SelectValue>
                <span>{order === "desc" ? "Newest" : "Oldest"}</span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Newest</SelectItem>
              <SelectItem value="asc">Oldest</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            className="h-9"
            onClick={() => fetchLinks()}
          >
            Refresh
          </Button>
        </div>
      </FadeIn>

      <FadeIn direction="up" delay={0.2}>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <motion.div
                key={i}
                className="h-14 rounded-lg bg-muted/50 animate-pulse"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              />
            ))}
          </div>
        ) : links.length === 0 ? (
          <motion.div
            className="flex flex-col items-center py-16 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <svg
                className="h-8 w-8 text-muted-foreground"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              No links yet. Create your first one!
            </p>
          </motion.div>
        ) : (
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Short URL</TableHead>
                  <TableHead>Original URL</TableHead>
                  <TableHead className="text-center">Clicks</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {links.map((link, i) => (
                  <motion.tr
                    key={link.id}
                    className="group border-b transition-colors hover:bg-muted/30 cursor-default"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: i * 0.03 }}
                    whileHover={{ backgroundColor: "rgba(0,0,0,0.02)" }}
                  >
                    <TableCell className="font-mono text-sm">
                      <button
                        onClick={() => copyToClipboard(link.shortCode)}
                        className="text-primary hover:underline transition-opacity"
                      >
                        /{link.shortCode}
                      </button>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
                      {link.originalUrl}
                    </TableCell>
                    <TableCell className="text-center text-sm">
                      {link.clicks}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(link.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 text-xs"
                          onClick={() =>
                            router.push(`/dashboard/edit/${link.id}`)
                          }
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 text-xs text-destructive hover:text-destructive"
                          onClick={() => handleDelete(link.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </FadeIn>
    </div>
  );
}
