"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/store/useCart";
import { createOrder } from "@/actions/order";
import { User } from "@supabase/supabase-js";
import { Wilaya } from "@/app/generated/prisma/client";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select } from "./ui/select";
import { Button } from "./ui/button";
import CartItemComponent from "./CartItemComponent";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";

interface CheckoutFormProps {
  user: User | null;
  wilayas: Wilaya[];
}

const CheckoutForm = ({ user, wilayas }: CheckoutFormProps) => {
  const router = useRouter();
  const {
    cartItems,
    setCartItems,
    increaseItemQuantity,
    decreaseItemQuantity,
    removeFromCart,
  } = useCart();

  const [formData, setFormData] = useState({
    name: user?.user_metadata?.name || "",
    email: user?.email || "",
    phone: "",
    wilayaId: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [orderTotal, setOrderTotal] = useState(0);
  const [orderError, setOrderError] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const calculateSubtotal = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

  const selectedWilaya = wilayas.find((w) => w.id === formData.wilayaId);
  const deliveryCost = selectedWilaya?.price || 0;
  const subtotal = calculateSubtotal();
  const total = Math.round(subtotal + deliveryCost); // rounded as in createOrder

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);

    if (cartItems.length === 0) {
      setOrderError("Your cart is empty");
      return;
    }

    if (!formData.wilayaId) {
      setOrderError("Please select a wilaya");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await createOrder({
        ...formData,
        items: cartItems.map((item) => ({
          prodVariantId: item.prodVariantId,
          quantity: item.quantity,
          priceAtPurchase: item.price,
        })),
      });
      if (!result.success) {
        setOrderError(result.error);
        const { prices } = result;
        if (prices) {
          setCartItems(
            cartItems.map((item) => ({
              ...item,
              price: prices[item.prodVariantId] ?? item.price,
            }))
          );
        }
        return;
      }
      setOrderTotal(result.order.total);
      setCartItems([]);
      setIsDialogOpen(true);
    } catch (error) {
      console.error("Error creating order:", error);
      setOrderError("Failed to create order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Closing the dialog any way (button, Escape, backdrop) leaves the finished checkout
  const handleDialogChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) router.push("/");
  };

  return (
    <div className="container py-10">
      <h1 className="mb-8 text-5xl font-extrabold tracking-tight sm:text-6xl">
        Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Customer Information Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
              <CardDescription>
                Please provide your contact and delivery information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    name="name"
                    autoComplete="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Your full name"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    autoComplete="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="your.email@example.com"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    name="phone"
                    autoComplete="tel"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Your phone number"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="wilayaId">Wilaya</Label>
                  <Select
                    id="wilayaId"
                    name="wilayaId"
                    required
                    value={formData.wilayaId}
                    onChange={handleInputChange}
                  >
                    <option value="">Select a wilaya</option>
                    {wilayas.map((wilaya) => (
                      <option key={wilaya.id} value={wilaya.id}>
                        {wilaya.name} ({formatPrice(wilaya.price)} delivery)
                      </option>
                    ))}
                  </Select>
                </div>

                {orderError && (
                  <p
                    role="alert"
                    className="text-sm font-medium text-destructive"
                  >
                    {orderError}
                  </p>
                )}

                <Button
                  type="submit"
                  className="h-12 w-full rounded-full text-base"
                  disabled={isSubmitting || cartItems.length === 0}
                >
                  {isSubmitting
                    ? "Placing order..."
                    : `Place order${cartItems.length ? `, ${formatPrice(total)}` : ""}`}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div className="lg:sticky lg:top-24 lg:col-span-1 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Cart Items */}
              <div className="space-y-4">
                {cartItems.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">
                    Your cart is empty
                  </p>
                ) : (
                  cartItems.map((item) => (
                    <CartItemComponent
                      key={item.id}
                      item={item}
                      increaseItemQuantity={increaseItemQuantity}
                      decreaseItemQuantity={decreaseItemQuantity}
                      removeFromCart={removeFromCart}
                    />
                  ))
                )}
              </div>

              {/* Totals */}
              {cartItems.length > 0 && (
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {selectedWilaya && (
                    <div className="flex justify-between">
                      <span>Delivery ({selectedWilaya.name})</span>
                      <span>{formatPrice(deliveryCost)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Order Confirmation Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleDialogChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Order confirmed</DialogTitle>
            <DialogDescription>
              We received your order for {formatPrice(orderTotal)}, delivery
              included.{" "}
              {user && (
                <Link href="/history" className="underline">
                  Follow it in your order history.
                </Link>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => handleDialogChange(false)}>
              Continue Shopping
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CheckoutForm;
