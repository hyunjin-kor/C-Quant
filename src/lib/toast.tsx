import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import { Icon } from "../components/Icon";
import { useLanguage } from "./language";

/** Short messages in the corner of the window. */

export type ToastMessage = {
  tone: "info" | "success" | "warning" | "error";
  title: string;
  description?: string;
  action?: { label: string; run: () => void };
};

type Toast = ToastMessage & { id: string };

/** Problems and messages with a button stay until they are closed. */
const VISIBLE_MS = 6000;

const ToastContext = createContext<{ push: (message: ToastMessage) => void } | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const value = useMemo(
    () => ({
      push: (message: ToastMessage) => {
        const toast = { ...message, id: crypto.randomUUID() };
        // A repeated message replaces the earlier one instead of filling the corner.
        const isOther = ({ title, description }: Toast) =>
          title !== message.title || description !== message.description;
        setToasts((current) => [...current.filter(isOther), toast]);
      }
    }),
    []
  );
  const dismiss = useCallback(
    (id: string) => setToasts((current) => current.filter((toast) => toast.id !== id)),
    []
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast needs a ToastProvider above it.");
  return value;
}

function ToastStack({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // The popover shown last lies on top, also above a dialog that was opened since.
    ref.current!.hidePopover();
    ref.current!.showPopover();
  }, [toasts]);
  return (
    <div ref={ref} className="toasts" popover="manual" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const { t } = useLanguage();
  const [hovered, setHovered] = useState(false);
  const { id, tone, title, description, action } = toast;
  const stays = hovered || action !== undefined || tone === "warning" || tone === "error";

  useEffect(() => {
    if (stays) return;
    const timer = setTimeout(() => onDismiss(id), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [stays, id, onDismiss]);

  return (
    <div
      className="toast"
      data-tone={tone}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div>
        <strong>{title}</strong>
        {description ? <p>{description}</p> : null}
        {action ? (
          <button
            type="button"
            className="button small"
            onClick={() => {
              onDismiss(id);
              action.run();
            }}
          >
            {action.label}
          </button>
        ) : null}
      </div>
      <button
        type="button"
        className="button quiet small"
        aria-label={t("닫기", "Close")}
        onClick={() => onDismiss(id)}
      >
        <Icon name="cross" />
      </button>
    </div>
  );
}
