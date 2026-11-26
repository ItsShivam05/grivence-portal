import { Spinner } from "@/components/ui/States";

// Loading UI: shown instantly (Suspense fallback) while the page streams in.
export default function Loading() {
  return <Spinner label="Loading complaints…" />;
}
