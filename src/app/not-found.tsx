import Link from "next/link";
export default function NotFound() {
  return (
    <section className="shell message-page">
      <h1>Page not found.</h1>
      <p>This link may be out of date. Head back to Qraft to create a code or browse the guides.</p>
      <Link className="button button--primary" href="/">
        Return home
      </Link>
    </section>
  );
}
