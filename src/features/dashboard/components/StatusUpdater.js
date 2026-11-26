"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StatusSelect from "./StatusSelect";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { useUpdateStatus } from "../hooks/useComplaints";
import { useToast } from "@/context/ToastContext";

// Officer panel on the complaint detail page.
export default function StatusUpdater({ id, currentStatus }) {
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState("");
  const router = useRouter();
  const { notify } = useToast();
  const mutation = useUpdateStatus();

  function handleSubmit(e) {
    e.preventDefault();
    mutation.mutate(
      { id, status, note: note || undefined },
      {
        onSuccess: () => {
          notify("Complaint updated");
          setNote("");
          router.refresh(); // re-render the Server Component (timeline) with fresh data
        },
        onError: (err) => notify(err.message, "error"),
      }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-slate-700">New status:</span>
        <StatusSelect id="new-status" value={status} onChange={setStatus} />
      </div>
      <Field as="textarea" rows={3} name="note" label="Note to citizen (optional)" value={note}
        onChange={(e) => setNote(e.target.value)} maxLength={500} />
      <Button type="submit" disabled={mutation.isPending || (status === currentStatus && !note)}>
        {mutation.isPending ? "Saving…" : "Update complaint"}
      </Button>
    </form>
  );
}
