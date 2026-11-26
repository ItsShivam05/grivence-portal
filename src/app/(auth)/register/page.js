import Link from "next/link";
import RegisterForm from "@/features/auth/components/RegisterForm";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Create citizen account</h1>
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-slate-600">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-blue-700 underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
