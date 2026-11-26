// SEO: generates /sitemap.xml for public pages
export default function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return ["", "/login", "/register"].map((path) => ({ url: `${base}${path}`, changeFrequency: "weekly" }));
}
