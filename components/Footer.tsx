import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/lib/site";

const links = [
  { href: "/search", label: "All products" },
  { href: "/about-us", label: "About us" },
  { href: "/contact-us", label: "Contact us" },
  { href: "/history", label: "Order history" },
];

const Footer = () => (
  <footer className="mt-20 bg-primary text-primary-foreground">
    <div className="container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
      <p className="max-w-lg font-heading text-3xl leading-tight font-bold sm:text-4xl">
        Everyday clothes and shoes, delivered from Mostaganem.
      </p>
      <ul className="space-y-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="inline-block py-1 underline-offset-4 hover:underline"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
      <ul className="space-y-3">
        <li className="flex items-center gap-3">
          <MapPin className="size-4 shrink-0" /> {site.city}
        </li>
        <li className="flex items-center gap-3">
          <Phone className="size-4 shrink-0" />
          <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>{site.phone}</a>
        </li>
        <li className="flex items-center gap-3">
          <Mail className="size-4 shrink-0" />
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </li>
      </ul>
    </div>
    <div className="container text-sm text-primary-foreground/70">
      <p className="border-t border-white/15 py-6">
        © {new Date().getFullYear()} benmalti ilyes e-commerce. All rights
        reserved.
      </p>
    </div>
  </footer>
);

export default Footer;
