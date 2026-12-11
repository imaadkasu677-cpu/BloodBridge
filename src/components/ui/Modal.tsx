import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-2xl',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-[#08080B]/75 backdrop-blur-xs"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#242027] text-[#F5E9ED] shadow-2xl shadow-black/60 ${maxWidthClass}`}
          >
            <div className="flex items-start justify-between border-b border-white/10 bg-[#18181D]/60 px-5 py-4">
              <div>
                <h2 id="modal-title" className="text-base font-semibold text-[#F5E9ED]">
                  {title}
                </h2>
                {subtitle && <p className="mt-0.5 text-xs text-[#B8AAB0]">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#B8AAB0] transition-colors hover:bg-white/10 hover:text-[#F5E9ED]"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  errorMessage?: string | null;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Delete Record',
  loading = false,
  errorMessage,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D94F70]/35 bg-[#8B1E3F]/25 text-[#D94F70]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <p className="text-sm leading-relaxed text-[#B8AAB0]">{description}</p>
        </div>
        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-[#D94F70]/40 bg-[#8B1E3F]/25 px-3 py-2 text-xs text-[#F5E9ED]"
          >
            {errorMessage}
          </div>
        )}
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-white/15 bg-[#18181D] px-3.5 py-2 text-sm font-medium text-[#F5E9ED] transition-colors hover:border-[#D94F70]/40 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="rounded-lg bg-gradient-to-r from-[#8B1E3F] to-[#D94F70] px-3.5 py-2 text-sm font-medium text-[#F5E9ED] shadow-md shadow-[#8B1E3F]/30 transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {loading ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
