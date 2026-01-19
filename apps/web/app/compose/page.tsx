import Link from "next/link";
import { ComposeForm } from "./compose_form";

export default function ComposePage() {
  return (
    <div className="px-8 py-8">
      <Link className="text-sm text-slate-500" href="/dashboard">
        ← Back
      </Link>
      <ComposeForm />
    </div>
  );
}
