import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us",
  description: "Learn more about our company, mission, and values",
};

const values = [
  {
    title: "Customers first",
    text: "We listen, learn and keep improving the store around the people who shop in it.",
  },
  {
    title: "Chosen with care",
    text: "Every product in the catalogue is picked by us before it reaches you.",
  },
  {
    title: "Clear prices",
    text: "You see the price of your order and its delivery before you confirm anything.",
  },
];

const AboutUsPage = () => (
  <div className="space-y-20">
    <section className="relative overflow-hidden bg-primary text-white">
      <Image
        src="/images/about.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="animate-in zoom-in-110 object-cover duration-[2s] ease-out"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-black/20" />
      <div className="container animate-rise relative flex min-h-[60svh] items-end py-12">
        <h1 className="max-w-4xl text-5xl leading-[0.95] font-extrabold tracking-tight sm:text-8xl">
          Quality clothes should be easy to buy
        </h1>
      </div>
    </section>

    <section className="container grid gap-10 lg:grid-cols-2">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Our story
      </h2>
      <div className="max-w-prose space-y-4 text-lg leading-relaxed text-muted-foreground">
        <p>
          We started in 2020 as a small online store in Mostaganem with a simple
          mission: make quality products accessible to everyone.
        </p>
        <p>
          We believe shopping should be easy, enjoyable and reliable. So we keep
          the range focused, the prices competitive and the ordering simple,
          with delivery to your wilaya.
        </p>
      </div>
    </section>

    <section className="container">
      <div className="grid gap-8 border-t pt-10 md:grid-cols-3">
        {values.map((value) => (
          <div key={value.title} className="reveal">
            <h2 className="mb-2 text-2xl font-bold">{value.title}</h2>
            <p className="text-muted-foreground">{value.text}</p>
          </div>
        ))}
      </div>
      <Button asChild size="lg" className="mt-12 h-12 rounded-full px-8 text-base">
        <Link href="/search">Shop all products</Link>
      </Button>
    </section>
  </div>
);

export default AboutUsPage;
