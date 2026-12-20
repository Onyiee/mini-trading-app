import { CircleAlert } from "lucide-react";
import { secondaryButton } from "./ui";

/** A failed load, announced to screen readers, with a way to try again. Not red: that colour means price direction. */
export function ErrorNotice({ message, onRetry, className = "mt-4" }: { message: string; onRetry: () => void; className?: string }) {
  return (
    <div role="alert" className={`flex flex-wrap items-center gap-3 ${className}`}>
      <CircleAlert aria-hidden="true" className="size-5 shrink-0 text-muted-strong" />
      <p>{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className={secondaryButton}
      >
        Try again
      </button>
    </div>
  );
}
