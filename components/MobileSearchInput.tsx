"use client";

import { useState } from "react";
import Form from "next/form";
import { Search } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";

const MobileSearchInput = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Search"
        >
          <Search className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="top">
        <SheetHeader>
          <SheetTitle>Search</SheetTitle>
        </SheetHeader>
        <Form
          action="/search"
          role="search"
          onSubmit={() => setIsOpen(false)}
          className="flex gap-2 px-4 pb-4"
        >
          <Input
            type="search"
            name="q"
            required
            autoFocus
            aria-label="Search products"
            placeholder="Search products"
          />
          <Button type="submit">Search</Button>
        </Form>
      </SheetContent>
    </Sheet>
  );
};

export default MobileSearchInput;
