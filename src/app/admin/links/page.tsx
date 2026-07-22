"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Link2,
  Search,
  Trash2,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/sonner";
import { FadeIn } from "@/components/fade-in";
import { toast } from "sonner";

interface AdminLink {
  id: string;
  shortCode: string;
  originalUrl: string;
  clicks: number;
  createdAt: string;
  userId: string | null;
  user: { id: string; username: string; email: string } | null;
}

export default function AdminLinksPage() {
  const [links, setLinks] = useState<AdminLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [ownerFilter, setOwnerFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<AdminLink | null>(null);
  const router = useRouter();

  async function fetchLinks() {
    const params = new URLSearchParams({ search, sort, order });
    if (ownerFilter !== "all") params.set("owner", ownerFilter);
    const res = await fetch(`/api/admin/links?${params}`);
    if (res.status === 403) { router.push("/"); return; }
    const data = await res.json();
    setLinks(data.links);
    setLoading(false);
  }

  useEffect(() => {
    fetchLinks();
  }, [search, sort, order, ownerFilter]);

  async function deleteLink() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/links/${deleteTarget.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast("Failed to delete");
      setDeleteTarget(null);
      return;
    }
    toast("Link deleted");
    setDeleteTarget(null);
    fetchLinks();
  }

  return (
    <div className="space-y-6">
      <Toaster />
      <FadeIn direction="up" delay={0.05}>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Links</h1>
          <p className="text-muted-foreground">Manage all shortened links</p>
        </div>
      </FadeIn>

      <FadeIn direction="up" delay={0.1}>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Link2 className="h-4 w-4 text-muted-foreground" />
                All Links
              </CardTitle>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search links..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-8 h-9 w-full sm:w-56 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-primary/30"
                  />
                </div>
                <Select value={ownerFilter} onValueChange={(v) => v && setOwnerFilter(v)}>
                  <SelectTrigger className="h-9 w-32">
                    <SelectValue>
                      <span className="capitalize">{ownerFilter === "all" ? "All" : ownerFilter === "registered" ? "Registered" : "Anonymous"}</span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="registered">Registered</SelectItem>
                    <SelectItem value="anonymous">Anonymous</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sort} onValueChange={(v) => v && setSort(v)}>
                  <SelectTrigger className="h-9 w-32">
                    <SelectValue>
                      <span className="capitalize">{sort === "createdAt" ? "Created" : sort === "clicks" ? "Clicks" : "Alias"}</span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="createdAt">Created</SelectItem>
                    <SelectItem value="clicks">Clicks</SelectItem>
                    <SelectItem value="shortCode">Alias</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9"
                  onClick={() => setOrder(order === "asc" ? "desc" : "asc")}
                >
                  <ArrowUpDown className="h-3.5 w-3.5 mr-1" />
                  {order === "asc" ? "Oldest" : "Newest"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: i * 0.05 }}
                  >
                    <Skeleton className="h-12 w-full rounded-lg" />
                  </motion.div>
                ))}
              </div>
            ) : links.length === 0 ? (
              <motion.div
                className="flex flex-col items-center py-12 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <Link2 className="h-12 w-12 text-muted-foreground/40" />
                <p className="mt-4 text-sm text-muted-foreground">No links found</p>
              </motion.div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Alias</TableHead>
                      <TableHead>Original URL</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead className="text-center">Clicks</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {links.map((l, i) => (
                      <motion.tr
                        key={l.id}
                        className="group border-b transition-colors hover:bg-muted/30"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: i * 0.03 }}
                      >
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {l.id.slice(0, 8)}...
                        </TableCell>
                        <TableCell className="font-mono text-sm font-medium">
                          /{l.shortCode}
                        </TableCell>
                        <TableCell className="max-w-48 truncate text-sm text-muted-foreground">
                          <a
                            href={l.originalUrl}
                            target="_blank"
                            className="hover:text-foreground transition-colors"
                          >
                            {l.originalUrl}
                          </a>
                        </TableCell>
                        <TableCell>
                          {l.user ? (
                            <span className="text-sm">{l.user.username}</span>
                          ) : (
                            <Badge variant="secondary" className="text-xs border-0">
                              Anonymous
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-center text-sm">
                          {l.clicks}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(l.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive transition-colors"
                            onClick={() => setDeleteTarget(l)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Link</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete /{deleteTarget?.shortCode}?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={deleteLink}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
