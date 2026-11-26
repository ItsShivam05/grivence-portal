import Button from "@/components/ui/Button";

export default function ComplaintNotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-semibold">Complaint not found</h1>
      <p className="mt-2 text-slate-600">It may have been removed, or the link is incorrect.</p>
      <Button href="/complaints" className="mt-6">Back to my complaints</Button>
    </div>
  );
}
