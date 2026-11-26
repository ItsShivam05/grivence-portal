"use client";

import AuthForm from "./AuthForm";
import { loginSchema } from "../schemas";
import { loginAction } from "../actions";

const FIELDS = [
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password", required: true },
];

export default function LoginForm() {
  return (
    <AuthForm fields={FIELDS} schema={loginSchema} action={loginAction} submitLabel="Sign in" successMessage="Welcome back!" />
  );
}
