// Route group "(auth)": shared centered layout, no effect on the URL.
export default function AuthLayout({ children }) {
  return <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">{children}</div>;
}
