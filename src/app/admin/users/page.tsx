"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Users,
  Search,
  Shield,
  ShieldOff,
  Trash2,
  Eye,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

interface AdminUser {
  id: string;
  username: string;
  email: string;
  isAdmin: boolean;
  createdAt: string;
  _count: { links: number };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [adminFilter, setAdminFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const router = useRouter();

  async function fetchUsers() {
    const params = new URLSearchParams({ search, sort, order });
    if (adminFilter !== "all") params.set("admin", adminFilter);
    const res = await fetch(`/api/admin/users?${params}`);
    if (res.status === 403) { router.push("/"); return; }
    const data = await res.json();
    setUsers(data.users);
    setLoading(false);
  }

  useEffect(() => {
    fetchUsers();
  }, [search, sort, order, adminFilter]);

  async function toggleAdmin(userId: string, current: boolean) {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAdmin: !current }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Failed to update");
      return;
    }
    toast(current ? "Admin rights removed" : "Admin rights granted");
    fetchUsers();
  }

  async function deleteUser() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/users/${deleteTarget.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Failed to delete");
      setDeleteTarget(null);
      return;
    }
    toast("User deleted");
    setDeleteTarget(null);
    fetchUsers();
  }

  return (
    <div className="space-y-6">
      <Toaster />
      <FadeIn direction="up" delay={0.05}>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">Manage registered users</p>
        </div>
      </FadeIn>

      <FadeIn direction="up" delay={0.1}>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                All Users
              </CardTitle>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-8 h-9 w-full sm:w-56 transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-primary/30"
                  />
                </div>
                <Select value={adminFilter} onValueChange={(v) => v && setAdminFilter(v)}>
                  <SelectTrigger className="h-9 w-32">
                    <SelectValue>
                      <span className="capitalize">{adminFilter === "all" ? "All" : adminFilter === "true" ? "Admins" : "Users"}</span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="true">Admins</SelectItem>
                    <SelectItem value="false">Users</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sort} onValueChange={(v) => v && setSort(v)}>
                  <SelectTrigger className="h-9 w-32">
                    <SelectValue>
                      <span className="capitalize">{sort === "createdAt" ? "Created" : sort === "username" ? "Username" : "Email"}</span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="createdAt">Created</SelectItem>
                    <SelectItem value="username">Username</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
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
            ) : users.length === 0 ? (
              <motion.div
                className="flex flex-col items-center py-12 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <Users className="h-12 w-12 text-muted-foreground/40" />
                <p className="mt-4 text-sm text-muted-foreground">No users found</p>
              </motion.div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Username</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="text-center">Links</TableHead>
                      <TableHead className="text-center">Admin</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u, i) => (
                      <motion.tr
                        key={u.id}
                        className="group border-b transition-colors hover:bg-muted/30"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: i * 0.03 }}
                      >
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {u.id.slice(0, 8)}...
                        </TableCell>
                        <TableCell className="font-medium">{u.username}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {u.email}
                        </TableCell>
                        <TableCell className="text-center">{u._count.links}</TableCell>
                        <TableCell className="text-center">
                          {u.isAdmin ? (
                            <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-0">
                              <Shield className="h-3 w-3 mr-1" />
                              Admin
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="border-0">
                              User
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md h-8 w-8 p-0 hover:bg-accent transition-colors">
                              <span className="sr-only">Open menu</span>
                              <span className="block h-1 w-1 rounded-full bg-foreground" />
                              <span className="block h-1 w-1 rounded-full bg-foreground ml-0.5" />
                              <span className="block h-1 w-1 rounded-full bg-foreground ml-0.5" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44">
                              <DropdownMenuItem
                                onClick={() => router.push(`/admin/users/${u.id}`)}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toggleAdmin(u.id, u.isAdmin)}>
                                {u.isAdmin ? (
                                  <>
                                    <ShieldOff className="h-4 w-4 mr-2" />
                                    Remove Admin
                                  </>
                                ) : (
                                  <>
                                    <Shield className="h-4 w-4 mr-2" />
                                    Make Admin
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onSelect={(e) => {
                                  e.preventDefault();
                                  setDeleteTarget(u);
                                }}
                                className="text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete User
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete @{deleteTarget?.username}? This will
              also delete all their links. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={deleteUser}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
