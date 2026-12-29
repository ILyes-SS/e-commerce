import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Location from "@/components/Location";
import { site } from "@/lib/site";

export const metadata = {
  title: "Contact Us",
  description: "Get in touch with us - we're here to help",
};

const details = [
  { icon: MapPin, title: "Address", lines: [site.city] },
  { icon: Phone, title: "Phone", lines: [site.phone] },
  { icon: Mail, title: "Email", lines: [site.email] },
  {
    icon: Clock,
    title: "Business hours",
    lines: [
      "Monday to Friday: 9:00 AM to 6:00 PM",
      "Saturday: 10:00 AM to 4:00 PM",
      "Sunday: closed",
    ],
  },
];

const ContactUsPage = () => (
  <div className="space-y-20 py-10">
    <section className="container">
      <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">
        Get in touch
      </h1>
      <p className="mt-4 max-w-xl text-lg text-muted-foreground">
        A question about a size, an order or a delivery? Call or write to us.
      </p>
      <dl className="mt-12 grid gap-8 border-t pt-8 sm:grid-cols-2 lg:grid-cols-4">
        {details.map(({ icon: Icon, title, lines }) => (
          <div key={title}>
            <dt className="mb-2 flex items-center gap-2 font-semibold">
              <Icon className="size-4" /> {title}
            </dt>
            {lines.map((line) => (
              <dd key={line} className="text-muted-foreground">
                {line}
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </section>
    <Location />
  </div>
);

export default ContactUsPage;
