import Link from "next/link";
import Image from "next/image";
import { getCategories } from "@/actions/category";
import { categoryPhotos } from "@/lib/site";

const CategoriesCards = async () => {
  const categories = await getCategories();
  if (!categories?.length) return null;

  return (
    <section className="container">
      <h2 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl">
        Shop by category
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {categories.map((category) => {
          const photo = categoryPhotos[category.slug!] ?? category.image;
          return (
            <Link
              key={category.id}
              href={`/category/${category.slug}`}
              className="reveal group relative aspect-[3/4] overflow-hidden rounded-lg bg-primary text-white"
            >
              {photo && (
                <Image
                  src={photo}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent to-50%" />
              <span className="absolute bottom-4 left-4 font-heading text-2xl font-bold capitalize sm:text-3xl">
                {category.title}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default CategoriesCards;
