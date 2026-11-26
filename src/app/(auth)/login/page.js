import Link from "next/link";
import LoginForm from "@/features/auth/components/LoginForm";

export const metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Sign in</h1>
      <LoginForm />
      <p className="mt-6 text-center text-sm text-slate-600">
        New here?{" "}
        <Link href="/register" className="font-medium text-blue-700 underline">
          Create a citizen account
        </Link>
      </p>
    </>
  );
}
