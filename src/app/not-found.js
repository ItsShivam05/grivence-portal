import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-5xl font-bold text-blue-800">404</p>
      <h1 className="mt-2 text-xl font-semibold">Page not found</h1>
      <Button href="/" className="mt-6">Go home</Button>
    </div>
  );
}
