"use client";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "./ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import type { CategoryTree } from "./NavBar";

const MobileCategoryMenu = ({ categories }: { categories: CategoryTree }) => (
  <Sheet>
    <SheetTrigger asChild>
      <Button
        variant="ghost"
        size="icon"
        className="-ml-2 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </Button>
    </SheetTrigger>
    <SheetContent side="left">
      <SheetHeader>
        <SheetTitle className="text-xl">Menu</SheetTitle>
      </SheetHeader>
      <nav className="flex flex-col gap-1 overflow-y-auto px-4 pb-6">
        {categories?.map((category) => (
          <div key={category.id}>
            <SheetClose asChild>
              <Link
                href={`/category/${category.slug}`}
                className="block py-2 font-heading text-3xl font-bold capitalize"
              >
                {category.title}
              </Link>
            </SheetClose>
            {category.subcategories.map((subcategory) => (
              <SheetClose key={subcategory.id} asChild>
                <Link
                  href={`/category/${subcategory.slug}`}
                  className="block py-2 pl-4 text-muted-foreground"
                >
                  {subcategory.title}
                </Link>
              </SheetClose>
            ))}
          </div>
        ))}
        <div className="mt-4 flex flex-col border-t pt-4">
          <SheetClose asChild>
            <Link href="/about-us" className="py-2">
              About us
            </Link>
          </SheetClose>
          <SheetClose asChild>
            <Link href="/contact-us" className="py-2">
              Contact us
            </Link>
          </SheetClose>
        </div>
      </nav>
    </SheetContent>
  </Sheet>
);

export default MobileCategoryMenu;
