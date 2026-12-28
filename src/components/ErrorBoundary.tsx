import { Component, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** A new value, such as another screen, is a new attempt. */
  resetKey?: string;
  onError?: () => void;
};

/** Shown instead of a part of the window that failed. Uses no context, because that may be it. */
export class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  componentDidUpdate(previous: Props, previousState: { error: Error | null }) {
    // The error itself may have come with the new key; only an older one is cleared.
    if (previousState.error && previous.resetKey !== this.props.resetKey) this.reset();
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const t = (ko: string, en: string) => (document.documentElement.lang === "en" ? en : ko);
    return (
      <div className="error-page" role="alert">
        <h1>{t("화면을 표시하지 못했습니다", "The screen could not be displayed")}</h1>
        <p>
          {t(
            "다시 시도해 보세요. 같은 문제가 되풀이되면 창을 새로 고치세요.",
            "Try again. If the problem comes back, reload the window."
          )}
        </p>
        <div className="actions">
          <button type="button" className="button primary" onClick={this.reset}>
            {t("다시 시도", "Try again")}
          </button>
          <button type="button" className="button" onClick={() => window.location.reload()}>
            {t("창 새로 고침", "Reload window")}
          </button>
        </div>
        <details>
          <summary>{t("오류 내용", "Error details")}</summary>
          <pre>
            <code>{error.stack ?? String(error)}</code>
          </pre>
        </details>
      </div>
    );
  }
}
