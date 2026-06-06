import React from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  type HeaderGroup,
  type Header,
  type Row,
  type Cell,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ActionItem<TData = unknown> {
  label: string;
  onClick: (row: TData) => void;
  variant?: "default" | "destructive";
  icon?: React.ReactNode;
}

export type { ActionItem };

interface TableAdminProps<TData> {
  columns: ColumnDef<TData, any>[];
  data: TData[];
  loading?: boolean;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
  };
  actions?: ActionItem<TData>[];
  emptyMessage?: string;
  className?: string;
}

export function TableAdmin<TData>({
  columns,
  data,
  loading = false,
  pagination,
  actions,
  emptyMessage = "Không có dữ liệu",
  className,
}: TableAdminProps<TData>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const pageSizes = [10, 25, 50, 100];

  return (
    <div className={cn("space-y-4", className)}>
      {/* Table */}
      <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden dark:border-zinc-800 dark:bg-zinc-900/50">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup: HeaderGroup<TData>) => (
              <TableRow
                key={headerGroup.id}
                className="border-zinc-200 bg-zinc-50 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/50"
              >
                {headerGroup.headers.map((header: Header<TData, unknown>) => (
                  <TableHead
                    key={header.id}
                    className="text-zinc-600 font-semibold text-xs uppercase tracking-wider h-10 px-4 dark:text-zinc-300"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
                {actions && actions.length > 0 && (
                  <TableHead className="text-zinc-600 font-semibold text-xs uppercase tracking-wider h-10 px-3 text-center w-32 dark:text-zinc-300">
                    Thao tác
                  </TableHead>
                )}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-zinc-200 dark:border-zinc-800">
                  {table.getVisibleLeafColumns().map((col, j) => {
                    const accessorKey = String((col.columnDef as any).accessorKey ?? "");
                    const header = String(col.columnDef.header ?? "");

                    // Render skeleton based on accessorKey or header
                    if (accessorKey === "postId" || accessorKey === "userId" || accessorKey === "categoryId" || accessorKey === "brandId") {
                      return (
                        <TableCell key={j} className="px-4 py-3">
                          <Skeleton className="h-4 w-8 rounded" />
                        </TableCell>
                      );
                    }

                    if (accessorKey === "email" || accessorKey === "fullName" || accessorKey === "name" || accessorKey === "title") {
                      return (
                        <TableCell key={j} className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                            <Skeleton className="h-4 w-32 rounded" />
                          </div>
                        </TableCell>
                      );
                    }

                    if (accessorKey === "author") {
                      return (
                        <TableCell key={j} className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Skeleton className="h-7 w-7 rounded-full shrink-0" />
                            <Skeleton className="h-4 w-24 rounded" />
                          </div>
                        </TableCell>
                      );
                    }

                    if (accessorKey === "price") {
                      return (
                        <TableCell key={j} className="px-4 py-3">
                          <Skeleton className="h-4 w-20 rounded" />
                        </TableCell>
                      );
                    }

                    if (accessorKey === "status") {
                      return (
                        <TableCell key={j} className="px-4 py-3">
                          <Skeleton className="h-6 w-24 rounded-full" />
                        </TableCell>
                      );
                    }

                    if (accessorKey === "createdAt") {
                      return (
                        <TableCell key={j} className="px-4 py-3">
                          <Skeleton className="h-4 w-28 rounded" />
                        </TableCell>
                      );
                    }

                    if (accessorKey === "parentName" || accessorKey === "categoryName") {
                      return (
                        <TableCell key={j} className="px-4 py-3">
                          <Skeleton className="h-4 w-24 rounded" />
                        </TableCell>
                      );
                    }

                    // Default skeleton
                    return (
                      <TableCell key={j} className="px-4 py-3">
                        <Skeleton className="h-4 w-full rounded" />
                      </TableCell>
                    );
                  })}
                  {actions && actions.length > 0 && (
                    <TableCell className="px-3 py-3 text-center">
                      <Skeleton className="h-8 w-8 rounded ml-auto mr-auto" />
                    </TableCell>
                  )}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="border-zinc-200 hover:bg-zinc-50 transition-colors dark:border-zinc-800 dark:hover:bg-zinc-800/30"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                  {actions && actions.length > 0 && (
                    <TableCell className="px-3 py-3 text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Mở menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-44 border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                        >
                          {actions.map((action, index) => (
                            <React.Fragment key={index}>
                              {index > 0 && <DropdownMenuSeparator className="bg-zinc-200 dark:bg-zinc-800" />}
                              <DropdownMenuItem
                                onClick={() => action.onClick(row.original)}
                                className={cn(
                                  "cursor-pointer text-zinc-700 focus:text-zinc-900 focus:bg-zinc-100 dark:text-zinc-300 dark:focus:text-zinc-100 dark:focus:bg-zinc-800",
                                  action.variant === "destructive" &&
                                    "text-red-600 focus:text-red-500 focus:bg-red-50 dark:text-red-400 dark:focus:text-red-300 dark:focus:bg-red-500/10"
                                )}
                              >
                                {action.icon && (
                                  <span className="mr-2">{action.icon}</span>
                                )}
                                {action.label}
                              </DropdownMenuItem>
                            </React.Fragment>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              ))
            ) : (
              <TableRow className="border-zinc-200 dark:border-zinc-800">
                <TableCell
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="h-32 text-center text-zinc-500"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {pagination && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2">
          <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-500">
            <span>Hiển thị</span>
            <select
              value={pagination.pageSize}
              onChange={(e) =>
                pagination.onPageSizeChange?.(Number(e.target.value))
              }
              className="h-8 rounded-md border border-zinc-300 bg-white px-2 text-zinc-700 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
            >
              {pageSizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <span>
              / {pagination.totalRecords} bản ghi
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-600 dark:text-zinc-500">
              Trang {pagination.currentPage} / {pagination.totalPages}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
                disabled={pagination.currentPage <= 1}
                className="h-8 w-8 p-0 border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {generatePageNumbers(
                pagination.currentPage,
                pagination.totalPages
              ).map((page, index) =>
                page === "..." ? (
                  <span
                    key={`ellipsis-${index}`}
                    className="flex h-8 w-8 items-center justify-center text-zinc-500"
                  >
                    ...
                  </span>
                ) : (
                  <Button
                    key={page}
                    variant={pagination.currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => pagination.onPageChange(page as number)}
                    className={cn(
                      "h-8 w-8 p-0 text-xs",
                      pagination.currentPage === page
                        ? "bg-black hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-black"
                        : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    )}
                  >
                    {page}
                  </Button>
                )
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
                disabled={pagination.currentPage >= pagination.totalPages}
                className="h-8 w-8 p-0 border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function generatePageNumbers(
  current: number,
  total: number
): (number | "...")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  if (current <= 3) {
    return [1, 2, 3, 4, 5, "...", total];
  }

  if (current >= total - 2) {
    return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  }

  return [1, "...", current - 1, current, current + 1, "...", total];
}

export default TableAdmin;
