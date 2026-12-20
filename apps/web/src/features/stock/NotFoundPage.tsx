import { Link } from "react-router";
import { primaryButton } from "../../components/ui";

export function NotFoundPage({ title = "Page not found", message = "That page doesn’t exist." }: { title?: string; message?: string }) {
  return (
    <div className="py-12 text-center">
      <title>{`${title} · Sarwa`}</title>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-muted-strong">{message}</p>
      <Link to="/" className={`mt-6 ${primaryButton}`}>
        Back to markets
      </Link>
    </div>
  );
}
