import { notFound } from "next/navigation";
import KeystaticApp from "./keystatic";

// The editor runs locally (npm run dev) or, in production, only once GitHub mode is configured.
// It lives outside the [locale] root layout, so it brings its own <html>.
export default function Layout() {
  if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_GITHUB_REPO) notFound();
  return (
    <html lang="en">
      <body><KeystaticApp /></body>
    </html>
  );
}
