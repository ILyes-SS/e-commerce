import Form from "next/form";
import { Search } from "lucide-react";
import { Input } from "./ui/input";

const SearchInput = () => (
  <Form action="/search" role="search" className="relative hidden md:block">
    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
    <Input
      type="search"
      name="q"
      required
      aria-label="Search products"
      placeholder="Search products"
      className="w-52 rounded-full border-transparent bg-secondary pl-9 transition-[width] focus:w-72"
    />
  </Form>
);

export default SearchInput;
