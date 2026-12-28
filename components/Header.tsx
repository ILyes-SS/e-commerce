import Image from "next/image";
import Link from "next/link";
import { Button } from "./ui/button";
import AccountMenu from "./AccountMenu";
import Cart from "./Cart";
import NavBar from "./NavBar";
import SearchInput from "./SearchInput";
import MobileSearchInput from "./MobileSearchInput";
import MobileCategoryMenu from "./MobileCategoryMenu";
import { getUser } from "@/lib/supabase/server";
import { getCartWithItems } from "@/actions/cart";
import { getCategories } from "@/actions/category";
import { CartItem } from "@/types";

const Header = async () => {
  const user = await getUser();
  const [cart, categories] = await Promise.all([
    getCartWithItems(user?.id),
    getCategories(),
  ]);
  const cartItems: CartItem[] =
    cart?.items.map((item) => ({
      // Cart lines are identified by variant everywhere, as in ProductInfos
      id: item.productVariant.id,
      title: item.productVariant.product.name,
      image: item.productVariant.product.image,
      quantity: item.quantity,
      price: item.productVariant.price,
      size: item.productVariant.size,
      color: item.productVariant.color,
      stockQty: item.productVariant.stock?.qty ?? 0,
      prodVariantId: item.productVariant.id,
      cartId: item.cartId,
    })) ?? [];
  const initial = (user?.user_metadata.name || user?.email || "?")
    .charAt(0)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container flex h-16 items-center gap-2 lg:gap-6">
        <MobileCategoryMenu categories={categories} />

        <Link href="/" aria-label="Home" className="shrink-0 overflow-hidden">
          <Image
            src="/logo.png"
            alt=""
            className="size-14 scale-125 mix-blend-multiply"
            width={112}
            height={112}
            priority
          />
        </Link>

        <NavBar categories={categories} />

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <SearchInput />
          <MobileSearchInput />
          {user ? (
            <AccountMenu
              initial={initial}
              avatarUrl={user.user_metadata.avatar_url}
            />
          ) : (
            <Button asChild variant="ghost">
              <Link href="/auth/login">Login</Link>
            </Button>
          )}
          <Cart initialCartItems={cartItems} initialCartId={cart?.id} />
        </div>
      </div>
    </header>
  );
};

export default Header;
