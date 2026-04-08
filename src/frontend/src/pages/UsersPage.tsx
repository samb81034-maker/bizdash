import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useCreateUser,
  useDeleteUser,
  useListUsers,
  useUpdateUser,
} from "../hooks/use-backend";
import type { User, UserStatus } from "../types";

const PAGE_SIZE = 20n;

type StatusFilter = "all" | "active" | "inactive";

function formatDate(ns: bigint): string {
  const ms = Number(ns / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isActive(status: UserStatus): boolean {
  return "active" in status;
}

function StatusBadge({ status }: { status: UserStatus }) {
  const active = isActive(status);
  return (
    <Badge
      className={
        active
          ? "border-primary/30 bg-primary/10 text-primary"
          : "border-muted-foreground/30 bg-muted text-muted-foreground"
      }
      variant="outline"
    >
      {active ? "Active" : "Inactive"}
    </Badge>
  );
}

interface UserFormState {
  name: string;
  email: string;
  status: "active" | "inactive";
}

interface UserFormDialogProps {
  open: boolean;
  onClose: () => void;
  initial?: User;
  onSubmit: (data: UserFormState) => void;
  isPending: boolean;
}

function UserFormDialog({
  open,
  onClose,
  initial,
  onSubmit,
  isPending,
}: UserFormDialogProps) {
  const [form, setForm] = useState<UserFormState>(() => ({
    name: initial?.name ?? "",
    email: initial?.email ?? "",
    status: initial
      ? isActive(initial.status)
        ? "active"
        : "inactive"
      : "active",
  }));

  function handleChange(field: keyof UserFormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    onSubmit(form);
  }

  // Reset form when dialog opens with new initial
  const title = initial ? "Edit User" : "Add User";

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="bg-card border-border sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-foreground">
            {title}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="user-name" className="text-foreground">
              Name
            </Label>
            <Input
              id="user-name"
              data-ocid="user-form-name"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="Full name"
              className="bg-background border-input text-foreground placeholder:text-muted-foreground"
              required
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="user-email" className="text-foreground">
              Email
            </Label>
            <Input
              id="user-email"
              data-ocid="user-form-email"
              type="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="email@example.com"
              className="bg-background border-input text-foreground placeholder:text-muted-foreground"
              required
            />
          </div>
          {initial && (
            <div className="space-y-1.5">
              <Label htmlFor="user-status" className="text-foreground">
                Status
              </Label>
              <Select
                value={form.status}
                onValueChange={(v) => handleChange("status", v)}
              >
                <SelectTrigger
                  id="user-status"
                  data-ocid="user-form-status"
                  className="bg-background border-input text-foreground"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="user-form-submit"
              disabled={isPending || !form.name.trim() || !form.email.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isPending ? "Saving…" : initial ? "Save Changes" : "Add User"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const SKELETON_ROWS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const;
const TABLE_COLS = ["c1", "c2", "c3", "c4", "c5", "c6"] as const;

function TableSkeleton() {
  return (
    <>
      {SKELETON_ROWS.map((rowKey, i) => (
        <tr key={rowKey} className={i % 2 === 0 ? "bg-card" : "bg-muted/20"}>
          {TABLE_COLS.map((colKey) => (
            <td key={colKey} className="px-4 py-3">
              <Skeleton className="h-4 w-full bg-muted/40" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(0);

  const [addOpen, setAddOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [toggleUser, setToggleUser] = useState<User | null>(null);

  const filterStatus: [] | [UserStatus] = useMemo(() => {
    if (statusFilter === "active") return [{ active: null }];
    if (statusFilter === "inactive") return [{ inactive: null }];
    return [];
  }, [statusFilter]);

  const searchParam: [] | [string] = search.trim() ? [search.trim()] : [];

  const offset = BigInt(page) * PAGE_SIZE;
  const { data, isLoading } = useListUsers(
    offset,
    PAGE_SIZE,
    filterStatus,
    searchParam,
  );

  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUserMutation = useDeleteUser();

  const users = data?.users ?? [];
  const total = Number(data?.total ?? 0n);
  const totalPages = Math.max(1, Math.ceil(total / Number(PAGE_SIZE)));

  function handleSearch(value: string) {
    setSearch(value);
    setPage(0);
  }

  function handleStatusFilter(value: string) {
    setStatusFilter(value as StatusFilter);
    setPage(0);
  }

  async function handleAddUser(form: UserFormState) {
    try {
      await createUser.mutateAsync({ name: form.name, email: form.email });
      toast.success("User added successfully");
      setAddOpen(false);
    } catch {
      toast.error("Failed to add user");
    }
  }

  async function handleEditUser(form: UserFormState) {
    if (!editUser) return;
    const status: UserStatus =
      form.status === "active" ? { active: null } : { inactive: null };
    try {
      await updateUser.mutateAsync({
        id: editUser.id,
        name: form.name,
        email: form.email,
        status,
      });
      toast.success("User updated successfully");
      setEditUser(null);
    } catch {
      toast.error("Failed to update user");
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteUser) return;
    try {
      await deleteUserMutation.mutateAsync(deleteUser.id);
      toast.success("User deleted");
      setDeleteUser(null);
    } catch {
      toast.error("Failed to delete user");
    }
  }

  async function handleToggleConfirm() {
    if (!toggleUser) return;
    const wasActive = isActive(toggleUser.status);
    const status: UserStatus = wasActive
      ? { inactive: null }
      : { active: null };
    try {
      await updateUser.mutateAsync({
        id: toggleUser.id,
        name: toggleUser.name,
        email: toggleUser.email,
        status,
      });
      toast.success(
        `User ${wasActive ? "deactivated" : "activated"} successfully`,
      );
      setToggleUser(null);
    } catch {
      toast.error("Failed to update user status");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-foreground">
            User Management
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {isLoading ? "Loading…" : `${total} total users`}
          </p>
        </div>
        <Button
          data-ocid="add-user-btn"
          onClick={() => setAddOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
        >
          <Plus className="h-4 w-4" />
          Add User
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            data-ocid="user-search"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9 bg-background border-input text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <Select value={statusFilter} onValueChange={handleStatusFilter}>
          <SelectTrigger
            data-ocid="status-filter"
            className="w-40 bg-background border-input text-foreground"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/40 border-b border-border">
                <th className="px-4 py-3 text-left font-display font-semibold text-muted-foreground uppercase tracking-wider text-xs">
                  Name
                </th>
                <th className="px-4 py-3 text-left font-display font-semibold text-muted-foreground uppercase tracking-wider text-xs">
                  Email
                </th>
                <th className="px-4 py-3 text-left font-display font-semibold text-muted-foreground uppercase tracking-wider text-xs">
                  Status
                </th>
                <th className="px-4 py-3 text-left font-display font-semibold text-muted-foreground uppercase tracking-wider text-xs">
                  Join Date
                </th>
                <th className="px-4 py-3 text-left font-display font-semibold text-muted-foreground uppercase tracking-wider text-xs">
                  Last Login
                </th>
                <th className="px-4 py-3 text-right font-display font-semibold text-muted-foreground uppercase tracking-wider text-xs">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableSkeleton />
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div
                      data-ocid="users-empty-state"
                      className="flex flex-col items-center gap-2"
                    >
                      <p className="text-muted-foreground font-medium">
                        No users found
                      </p>
                      <p className="text-sm text-muted-foreground/70">
                        {search || statusFilter !== "all"
                          ? "Try adjusting your search or filter."
                          : "Add your first user to get started."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((user, i) => (
                  <tr
                    key={user.id.toString()}
                    data-ocid={`user-row-${user.id}`}
                    className={`border-b border-border/50 transition-colors hover:bg-primary/5 cursor-pointer ${
                      i % 2 === 0 ? "bg-card" : "bg-muted/20"
                    }`}
                    onClick={() => setEditUser(user)}
                    onKeyDown={(e) => e.key === "Enter" && setEditUser(user)}
                    tabIndex={0}
                  >
                    <td className="px-4 py-3 font-medium text-foreground min-w-0">
                      <span className="block truncate">{user.name}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground min-w-0">
                      <span className="block truncate">{user.email}</span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={user.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {formatDate(user.joinDate)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {user.lastLogin.length > 0
                        ? formatDate(user.lastLogin[0]!)
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div
                        className="flex items-center justify-end gap-1"
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                      >
                        <Button
                          size="icon"
                          variant="ghost"
                          data-ocid={`toggle-user-${user.id}`}
                          aria-label={
                            isActive(user.status)
                              ? "Deactivate user"
                              : "Activate user"
                          }
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => setToggleUser(user)}
                        >
                          {isActive(user.status) ? (
                            <UserX className="h-4 w-4" />
                          ) : (
                            <UserCheck className="h-4 w-4 text-primary" />
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          data-ocid={`edit-user-${user.id}`}
                          aria-label="Edit user"
                          className="h-8 w-8 text-muted-foreground hover:text-primary"
                          onClick={() => setEditUser(user)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          data-ocid={`delete-user-${user.id}`}
                          aria-label="Delete user"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteUser(user)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-3">
          <p className="text-sm text-muted-foreground">
            {isLoading ? (
              <Skeleton className="h-4 w-40 bg-muted/40" />
            ) : (
              <>
                Showing{" "}
                <span className="font-medium text-foreground">
                  {users.length}
                </span>{" "}
                of <span className="font-medium text-foreground">{total}</span>{" "}
                users
              </>
            )}
          </p>
          <div
            className="flex items-center gap-2"
            data-ocid="pagination-controls"
          >
            <Button
              size="sm"
              variant="outline"
              data-ocid="prev-page"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0 || isLoading}
              className="h-8 gap-1 border-border bg-background text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page{" "}
              <span className="font-medium text-foreground">{page + 1}</span> of{" "}
              <span className="font-medium text-foreground">{totalPages}</span>
            </span>
            <Button
              size="sm"
              variant="outline"
              data-ocid="next-page"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1 || isLoading}
              className="h-8 gap-1 border-border bg-background text-foreground"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Add User Dialog */}
      {addOpen && (
        <UserFormDialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onSubmit={handleAddUser}
          isPending={createUser.isPending}
        />
      )}

      {/* Edit User Dialog */}
      {editUser && (
        <UserFormDialog
          open={!!editUser}
          onClose={() => setEditUser(null)}
          initial={editUser}
          onSubmit={handleEditUser}
          isPending={updateUser.isPending}
        />
      )}

      {/* Activate/Deactivate Confirmation */}
      <AlertDialog
        open={!!toggleUser}
        onOpenChange={(v) => !v && setToggleUser(null)}
      >
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-foreground">
              {toggleUser && isActive(toggleUser.status)
                ? "Deactivate User"
                : "Activate User"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {toggleUser && isActive(toggleUser.status)
                ? `Are you sure you want to deactivate ${toggleUser?.name}? They will lose access to the platform.`
                : `Are you sure you want to activate ${toggleUser?.name}? They will regain access to the platform.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="toggle-cancel"
              className="bg-background border-border text-foreground hover:bg-muted"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="toggle-confirm"
              onClick={handleToggleConfirm}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
              disabled={updateUser.isPending}
            >
              {updateUser.isPending
                ? "Updating…"
                : toggleUser && isActive(toggleUser.status)
                  ? "Deactivate"
                  : "Activate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteUser}
        onOpenChange={(v) => !v && setDeleteUser(null)}
      >
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-foreground">
              Delete User
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to permanently delete{" "}
              <span className="font-medium text-foreground">
                {deleteUser?.name}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="delete-cancel"
              className="bg-background border-border text-foreground hover:bg-muted"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="delete-confirm"
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteUserMutation.isPending}
            >
              {deleteUserMutation.isPending ? "Deleting…" : "Delete User"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
