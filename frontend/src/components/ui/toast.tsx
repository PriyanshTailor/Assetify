"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Info, X } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { motionTransition } from "@/lib/motion";

type ToastTone = "info" | "positive" | "warning" | "danger";
type ToastInput = {
  title: string;
  description?: string;
  tone?: ToastTone;
  duration?: number;
};
type ToastRecord = ToastInput & { id: number };
type ToastContextValue = {
  toast: (input: ToastInput) => number;
  dismiss: (id: number) => void;
};
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const reduceMotion = useReducedMotion() === true;
  const dismiss = useCallback(
    (id: number) =>
      setToasts((current) => current.filter((toast) => toast.id !== id)),
    [],
  );
  const toast = useCallback((input: ToastInput) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((current) => [...current, { ...input, id }].slice(-5));
    return id;
  }, []);
  const value = useMemo(() => ({ toast, dismiss }), [dismiss, toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-atomic="false"
        aria-live="polite"
        className="ui-toast-viewport"
        role="region"
        aria-label="Notifications"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => (
            <motion.div
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: 12 }}
              initial={reduceMotion ? false : { opacity: 0, x: 12, y: -4 }}
              key={item.id}
              transition={
                reduceMotion ? { duration: 0 } : motionTransition.fast
              }
            >
              <ToastItem item={item} onDismiss={dismiss} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({
  item,
  onDismiss,
}: {
  item: ToastRecord;
  onDismiss: (id: number) => void;
}) {
  useEffect(() => {
    if (item.duration === 0) return;
    const timer = window.setTimeout(
      () => onDismiss(item.id),
      item.duration ?? 5000,
    );
    return () => window.clearTimeout(timer);
  }, [item.duration, item.id, onDismiss]);
  const Icon = item.tone === "positive" ? CheckCircle2 : Info;
  return (
    <div
      className={`ui-toast ui-toast-${item.tone ?? "info"}`}
      role={item.tone === "danger" ? "alert" : "status"}
    >
      <Icon aria-hidden="true" size={18} />
      <div>
        <strong>{item.title}</strong>
        {item.description && <p>{item.description}</p>}
      </div>
      <Button
        aria-label="Dismiss notification"
        onClick={() => onDismiss(item.id)}
        size="icon"
        variant="ghost"
      >
        <X size={16} />
      </Button>
    </div>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}
