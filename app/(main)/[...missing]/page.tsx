import { notFound } from "next/navigation";

// Several root layouts means unknown URLs would otherwise get Next's unstyled 404.
export default function MissingPage() {
  notFound();
}
