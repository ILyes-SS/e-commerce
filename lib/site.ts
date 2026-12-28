// Shown in the footer, on the contact page and in search engine data.
// TODO: phone and email are still template placeholders. Put the real ones here.
export const site = {
  name: "E-Commerce Store",
  city: "Mostaganem, Algeria",
  phone: "+1 (555) 123-4567",
  email: "support@ecommerce.com",
};

// ponytail: photos keyed by category slug because the catalogue's own images are icons;
// any other category falls back to its image from the admin panel.
export const categoryPhotos: Record<string, string> = {
  shoes: "/images/shoes.jpg",
  "t-shirts": "/images/t-shirts.jpg",
  pants: "/images/pants.jpg",
  hoodies: "/images/hoodies.jpg",
};
