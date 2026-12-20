import { Link } from "react-router";

export function NotFoundPage({ title = "Page not found", message = "That page doesn’t exist." }: { title?: string; message?: string }) {
  return (
    <div className="py-16 text-center">
      <title>{`${title} · Sarwa`}</title>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-muted-strong">{message}</p>
      <Link to="/" className="mt-6 inline-flex h-10 items-center rounded-md bg-primary px-6 text-sm font-semibold text-on-primary pointer-coarse:h-11">
        Back to markets
      </Link>
    </div>
  );
}
