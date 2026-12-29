import { site } from "@/lib/site";

const Location = () => (
  <section className="container grid items-center gap-8 lg:grid-cols-3">
    <div className="space-y-3">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Where to find us
      </h2>
      <p className="text-lg text-muted-foreground">{site.city}</p>
      <a
        href="https://www.google.com/maps/search/?api=1&query=Mostaganem"
        target="_blank"
        rel="noreferrer"
        className="inline-block font-medium underline underline-offset-4"
      >
        Open in Google Maps
      </a>
    </div>
    <iframe
      title={`Map of ${site.city}`}
      className="h-80 w-full rounded-lg bg-secondary lg:col-span-2 lg:h-96"
      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d103328.86345745336!2d0.03171747468594804!3d35.970765766711025!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1282023e8ae39497%3A0x69337c93a849fab2!2sMostaganem!5e0!3m2!1sen!2sdz!4v1761978880454!5m2!1sen!2sdz"
      allowFullScreen
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  </section>
);

export default Location;
