"use client";
// Client component on purpose: Radix's asChild silently drops links that a
// server component passes to it lazily.
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./ui/navigation-menu";
import Link from "next/link";
import type { getCategories } from "@/actions/category";

export type CategoryTree = Awaited<ReturnType<typeof getCategories>>;

const NavBar = ({ categories }: { categories: CategoryTree }) => (
  <NavigationMenu className="hidden shrink-0 lg:flex">
    <NavigationMenuList>
      {categories?.map((category) => (
        <NavigationMenuItem key={category.id}>
          {category.subcategories.length > 0 ? (
            <>
              <NavigationMenuTrigger className="bg-transparent capitalize">
                {category.title}
              </NavigationMenuTrigger>
              <NavigationMenuContent className="min-w-52">
                <NavigationMenuLink asChild>
                  <Link href={`/category/${category.slug}`}>
                    All {category.title}
                  </Link>
                </NavigationMenuLink>
                {category.subcategories.map((subcategory) => (
                  <NavigationMenuLink key={subcategory.id} asChild>
                    <Link href={`/category/${subcategory.slug}`}>
                      {subcategory.title}
                    </Link>
                  </NavigationMenuLink>
                ))}
              </NavigationMenuContent>
            </>
          ) : (
            <NavigationMenuLink asChild className="px-4 font-medium capitalize">
              <Link href={`/category/${category.slug}`}>{category.title}</Link>
            </NavigationMenuLink>
          )}
        </NavigationMenuItem>
      ))}
    </NavigationMenuList>
  </NavigationMenu>
);

export default NavBar;
