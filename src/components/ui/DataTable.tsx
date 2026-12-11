import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowDownUp,
  Eye,
  Inbox,
  Pencil,
  RefreshCw,
  Trash2,
} from 'lucide-react';

export interface ColumnDef<T> {
  key: string;
  header: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  rows: T[];
  columns: ColumnDef<T>[];
  getRowId: (row: T) => string | number;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  onClearFilters?: () => void;
  onView?: (row: T) => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
}

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  loading = false,
  error = null,
  onRetry,
  emptyTitle = 'No matching records found',
  emptyDescription = 'Try adjusting your search or filter criteria, or create a new record.',
  onClearFilters,
  onView,
  onEdit,
  onDelete,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const toggleSort = (col: ColumnDef<T>) => {
    if (!col.sortable) return;
    if (sortKey === col.key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(col.key);
      setSortDir('asc');
    }
  };

  const sortedRows = (() => {
    if (!sortKey) return rows;
    const col = columns.find((c) => c.key === sortKey);
    if (!col || !col.sortValue) return rows;
    const getVal = col.sortValue;
    return [...rows].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (typeof va === 'number' && typeof vb === 'number') {
        return sortDir === 'asc' ? va - vb : vb - va;
      }
      return sortDir === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
  })();

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-xl border border-[#D94F70]/40 bg-[#8B1E3F]/20 px-6 py-10 text-center"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D94F70]/35 bg-[#242027] text-[#D94F70]">
          <AlertCircle className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-[#F5E9ED]">Unable to load records</h3>
        <p className="mt-1 max-w-md text-xs text-[#B8AAB0]">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8B1E3F] to-[#D94F70] px-3.5 py-2 text-xs font-medium text-[#F5E9ED] shadow-md shadow-[#8B1E3F]/30 transition-opacity hover:opacity-90"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Request
          </button>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#242027]">
        <div className="divide-y divide-white/5 p-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-4 py-3.5">
              <div className="h-4 w-12 animate-pulse rounded bg-white/10" />
              <div className="h-4 flex-1 animate-pulse rounded bg-white/10" />
              <div className="hidden h-4 w-24 animate-pulse rounded bg-white/10 sm:block" />
              <div className="hidden h-4 w-24 animate-pulse rounded bg-white/10 md:block" />
              <div className="h-6 w-16 animate-pulse rounded-full bg-white/10" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (sortedRows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#242027] px-6 py-12 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#18181D] text-[#B8AAB0]">
          <Inbox className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-[#F5E9ED]">{emptyTitle}</h3>
        <p className="mt-1 max-w-sm text-xs text-[#B8AAB0]">{emptyDescription}</p>
        {onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 rounded-lg border border-white/15 bg-[#18181D] px-3 py-1.5 text-xs font-medium text-[#F5E9ED] transition-colors hover:border-[#D94F70]/40"
          >
            Reset Search & Filters
          </button>
        )}
      </div>
    );
  }

  const hasActions = Boolean(onView || onEdit || onDelete);

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-xl border border-white/10 bg-[#242027] shadow-lg shadow-black/25 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-[#18181D] text-xs font-semibold tracking-wide text-[#B8AAB0] uppercase">
                {columns.map((col) => (
                  <th key={col.key} scope="col" className={`px-4 py-3 ${col.className ?? ''}`}>
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col)}
                        className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-left transition-colors hover:bg-white/10 hover:text-[#F5E9ED]"
                      >
                        {col.header}
                        <ArrowDownUp className="h-3 w-3 opacity-70" aria-hidden="true" />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                ))}
                {hasActions && (
                  <th scope="col" className="px-4 py-3 text-right">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sortedRows.map((row, index) => {
                const rowId = getRowId(row);
                return (
                  <motion.tr
                    key={rowId}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, delay: Math.min(index * 0.02, 0.2) }}
                    className="group transition-colors hover:bg-white/[0.03]"
                  >
                    {columns.map((col) => (
                      <td key={col.key} className={`px-4 py-3 text-[#F5E9ED] ${col.className ?? ''}`}>
                        {col.render(row)}
                      </td>
                    ))}
                    {hasActions && (
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          {onView && (
                            <button
                              type="button"
                              onClick={() => onView(row)}
                              className="rounded-md p-1.5 text-[#B8AAB0] transition-colors hover:bg-white/10 hover:text-[#F5E9ED]"
                              aria-label={`View record ${rowId}`}
                              title="View details & relationships"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          )}
                          {onEdit && (
                            <button
                              type="button"
                              onClick={() => onEdit(row)}
                              className="rounded-md p-1.5 text-[#B8AAB0] transition-colors hover:bg-white/10 hover:text-[#F5E9ED]"
                              aria-label={`Edit record ${rowId}`}
                              title="Edit record"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          )}
                          {onDelete && (
                            <button
                              type="button"
                              onClick={() => onDelete(row)}
                              className="rounded-md p-1.5 text-[#B8AAB0] transition-colors hover:bg-[#8B1E3F]/30 hover:text-[#D94F70]"
                              aria-label={`Delete record ${rowId}`}
                              title="Delete record"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {sortedRows.map((row) => {
          const rowId = getRowId(row);
          return (
            <div
              key={rowId}
              className="rounded-xl border border-white/10 bg-[#242027] p-4 shadow-md shadow-black/25"
            >
              <div className="space-y-2">
                {columns.map((col) => (
                  <div key={col.key} className="flex items-start justify-between gap-3 text-sm">
                    <span className="text-xs font-medium text-[#B8AAB0]">{col.header}</span>
                    <div className="text-right text-[#F5E9ED]">{col.render(row)}</div>
                  </div>
                ))}
              </div>
              {hasActions && (
                <div className="mt-3 flex justify-end gap-2 border-t border-white/10 pt-3">
                  {onView && (
                    <button
                      type="button"
                      onClick={() => onView(row)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#18181D] px-2.5 py-1.5 text-xs font-medium text-[#F5E9ED] hover:border-[#D94F70]/40"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Details
                    </button>
                  )}
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(row)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#18181D] px-2.5 py-1.5 text-xs font-medium text-[#F5E9ED] hover:border-[#D94F70]/40"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(row)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D94F70]/40 bg-[#8B1E3F]/25 px-2.5 py-1.5 text-xs font-medium text-[#F5E9ED] hover:bg-[#8B1E3F]/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
