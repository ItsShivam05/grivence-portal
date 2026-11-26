// Server-side error logging: called by Next.js for every uncaught request error.
// Swap console.error for a monitoring service (Sentry, Logtail, …) in production.
export async function onRequestError(error, request, context) {
  console.error(
    `[server-error] ${request.method} ${request.path} (${context.routeType}):`,
    error?.message ?? error
  );
}
