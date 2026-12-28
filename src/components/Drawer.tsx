import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode
} from "react";
import { errorText } from "../lib/desktopBridge";
import { useLanguage } from "../lib/language";
import { Icon } from "./Icon";

/**
 * Modal dialog of the browser: it keeps the focus inside, closes on Escape and on a click
 * next to it, and gives the focus back to where it was.
 */
export function Dialog({
  onClose,
  ...props
}: Omit<ComponentProps<"dialog">, "onClose"> & { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    // Only a dialog that is closed before it is removed returns the focus.
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      closedby="any"
      onClose={(event) => {
        // StrictMode closes and reopens the dialog at once; that event comes too late to count.
        if (!event.currentTarget.open) onClose();
      }}
      {...props}
    />
  );
}

export type DrawerMessage = { tone?: "bad"; text: string };

export function Drawer({
  title,
  message,
  onClose,
  children
}: {
  title: string;
  message: DrawerMessage | null;
  onClose: () => void;
  children: ReactNode;
}) {
  const { t } = useLanguage();
  const titleId = useId();
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The button that deletes a row disappears with it and takes the focus along.
    if (document.activeElement === document.body) body.current!.focus();
  }, [message]);
  return (
    <Dialog className="drawer" aria-labelledby={titleId} onClose={onClose}>
      <header>
        <h2 id={titleId}>{title}</h2>
        <button
          type="button"
          className="button quiet"
          aria-label={t("닫기", "Close")}
          onClick={onClose}
        >
          <Icon name="cross" />
        </button>
      </header>
      <div ref={body} className="drawer-body" tabIndex={-1}>
        {children}
      </div>
      <div role="status">
        {message ? (
          <p className="notice" data-tone={message.tone}>
            {message.text}
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}

/**
 * Runs an action of a drawer and shows its result or its failure at the foot of the drawer,
 * because toasts cannot be reached while a modal dialog is open.
 */
export function useDrawerMessage() {
  const { t } = useLanguage();
  const [message, setMessage] = useState<DrawerMessage | null>(null);
  const attempt = useCallback(
    async (action: () => Promise<string | void>) => {
      try {
        const text = await action();
        setMessage(text ? { text } : null);
      } catch (error) {
        setMessage({
          tone: "bad",
          text: `${t("처리하지 못했습니다", "That did not work")}: ${errorText(error)}`
        });
      }
    },
    [t]
  );
  return { message, attempt };
}
