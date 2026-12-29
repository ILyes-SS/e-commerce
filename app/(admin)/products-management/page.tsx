import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { AdminPage, ListSkeleton } from "@/components/admin/ui";
import { getProducts } from "@/actions/admin/products";
import { getVariants } from "@/actions/admin/variants";
import { getBrands } from "@/actions/admin/brands";
import { getAllCategories } from "@/actions/admin/categories";
import { getCarouselSlides } from "@/actions/admin/carousel";
import {
  getAvailableProductsForTrending,
  getTrendingProducts,
} from "@/actions/admin/trending";
import { getWilayasAdmin } from "@/actions/admin/wilayas";
import ProductsTab from "./components/ProductsTab";
import VariantsTab from "./components/VariantsTab";
import BrandsTab from "./components/BrandsTab";
import CategoriesTab from "./components/CategoriesTab";
import CarouselTab from "./components/CarouselTab";
import TrendingTab from "./components/TrendingTab";
import WilayaTab from "./components/WilayaTab";

export const dynamic = "force-dynamic";

/** A failed read must not look like an empty shop. */
function rows<T>(result: { success: boolean; data?: T; error?: string }) {
  if (!result.success || !result.data) throw new Error(result.error);
  return result.data;
}

// Each tab loads only its own data, on the server.
const tabs = {
  products: {
    label: "Products",
    load: async () => {
      const [products, categories, brands] = await Promise.all([
        getProducts(),
        getAllCategories(),
        getBrands(),
      ]);
      return (
        <ProductsTab
          products={rows(products)}
          categories={rows(categories)}
          brands={rows(brands)}
        />
      );
    },
  },
  variants: {
    label: "Variants",
    load: async () => {
      const [variants, products] = await Promise.all([
        getVariants(),
        prisma.product.findMany({
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        }),
      ]);
      return <VariantsTab variants={rows(variants)} products={products} />;
    },
  },
  brands: {
    label: "Brands",
    load: async () => {
      const [brands, categories] = await Promise.all([
        getBrands(),
        getAllCategories(),
      ]);
      return <BrandsTab brands={rows(brands)} categories={rows(categories)} />;
    },
  },
  categories: {
    label: "Categories",
    load: async () => (
      <CategoriesTab categories={rows(await getAllCategories())} />
    ),
  },
  carousel: {
    label: "Carousel",
    load: async () => <CarouselTab slides={rows(await getCarouselSlides())} />,
  },
  trending: {
    label: "Trending",
    load: async () => {
      const [trending, available] = await Promise.all([
        getTrendingProducts(),
        getAvailableProductsForTrending(),
      ]);
      return (
        <TrendingTab trending={rows(trending)} available={rows(available)} />
      );
    },
  },
  wilaya: {
    label: "Delivery",
    load: async () => <WilayaTab wilayas={rows(await getWilayasAdmin())} />,
  },
};

type Tab = keyof typeof tabs;

const TabContent = ({ tab }: { tab: Tab }) => tabs[tab].load();

export default async function ProductsManagementPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  // Pages render in parallel with the layout, so its redirect alone would not protect this data.
  if (!(await isAdmin())) redirect("/");
  const requested = (await searchParams).tab ?? "";
  const tab = Object.hasOwn(tabs, requested) ? (requested as Tab) : "products";

  return (
    <AdminPage
      title="Catalogue"
      description="Everything customers see in the shop, plus delivery prices."
    >
      <nav
        aria-label="Catalogue sections"
        className="-mx-4 flex gap-1 overflow-x-auto border-b px-4 [scrollbar-width:none] sm:mx-0 sm:px-0"
      >
        {Object.entries(tabs).map(([key, { label }]) => (
          <Link
            key={key}
            href={`?tab=${key}`}
            scroll={false}
            prefetch={false}
            aria-current={key === tab ? "page" : undefined}
            className={cn(
              "-mb-px shrink-0 border-b-2 border-transparent px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              key === tab && "border-foreground text-foreground"
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Suspense key={tab} fallback={<ListSkeleton />}>
        <TabContent tab={tab} />
      </Suspense>
    </AdminPage>
  );
}
