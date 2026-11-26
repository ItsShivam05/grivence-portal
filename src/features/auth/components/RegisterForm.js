"use client";

import AuthForm from "./AuthForm";
import { registerSchema } from "../schemas";
import { registerAction } from "../actions";

const FIELDS = [
  { name: "name", label: "Full name", autoComplete: "name", required: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 8 characters, including a number", required: true },
  { name: "confirmPassword", label: "Confirm password", type: "password", autoComplete: "new-password", required: true },
];

export default function RegisterForm() {
  return (
    <AuthForm fields={FIELDS} schema={registerSchema} action={registerAction} submitLabel="Create account" successMessage="Account created!" />
  );
}
