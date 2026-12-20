import { Component, type ReactNode } from "react";
import { ErrorNotice } from "../../components/ErrorNotice";

/** Keeps the rest of the page working when the lazily loaded chart code fails to arrive. */
export class ChartBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    // A failed lazy import stays failed until the page reloads, so reloading is the retry.
    return this.state.failed ? (
      <ErrorNotice message="The chart couldn’t load." onRetry={() => location.reload()} className="p-4 text-sm" />
    ) : (
      this.props.children
    );
  }
}
