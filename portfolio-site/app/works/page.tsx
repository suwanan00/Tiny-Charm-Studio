import type { Metadata } from "next";
import { LineBadge, ShopeeBadge, TiktokBadge } from "@/components/PlatformIcons";
import ProductViews from "@/components/ProductViews";

export const metadata: Metadata = {
  title: "Shop — Tiny Charm Studio",
};

type Product = {
  code: string;
  title: string;
  price: string;
  image: string;
  links: {
    line?: string;
    shopee?: string;
    tiktok?: string;
  };
};

// Replace with your real pieces: swap `image` for a photo in
// public/products/, update the title and price, and fill in whichever
// purchase links apply (leave a field out to hide that icon).
const products: Product[] = [
  {
    code: "SHOP/01",
    title: "Little Bloom Charm",
    price: "฿149",
    image: "/products/product-1.svg",
    links: {
      line: "https://line.me/ti/p/your-line-id",
      shopee: "https://shopee.co.th/your-shop",
      tiktok: "https://shop.tiktok.com/your-shop",
    },
  },
  {
    code: "SHOP/02",
    title: "Moonlight Keychain",
    price: "฿189",
    image: "/products/product-2.svg",
    links: {
      line: "https://line.me/ti/p/your-line-id",
      shopee: "https://shopee.co.th/your-shop",
    },
  },
  {
    code: "SHOP/03",
    title: "Sunbeam Earrings",
    price: "฿259",
    image: "/products/product-3.svg",
    links: {
      line: "https://line.me/ti/p/your-line-id",
      tiktok: "https://shop.tiktok.com/your-shop",
    },
  },
  {
    code: "SHOP/04",
    title: "Cloud Pin Set",
    price: "฿129",
    image: "/products/product-4.svg",
    links: {
      line: "https://line.me/ti/p/your-line-id",
      shopee: "https://shopee.co.th/your-shop",
      tiktok: "https://shop.tiktok.com/your-shop",
    },
  },
  {
    code: "SHOP/05",
    title: "Petal Hair Clip",
    price: "฿99",
    image: "/products/product-5.svg",
    links: {
      shopee: "https://shopee.co.th/your-shop",
    },
  },
  {
    code: "SHOP/06",
    title: "Wanderer Bracelet",
    price: "฿219",
    image: "/products/product-6.svg",
    links: {
      line: "https://line.me/ti/p/your-line-id",
      shopee: "https://shopee.co.th/your-shop",
      tiktok: "https://shop.tiktok.com/your-shop",
    },
  },
];

export default function WorksPage() {
  return (
    <section className="max-w-5xl mx-auto px-6 py-16">
      <p className="font-mono text-xs tracking-widest text-ochre uppercase mb-3">
        The shop
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mb-4">
        Handmade pieces
      </h1>
      <p className="text-ink-soft max-w-prose mb-12">
        Each piece is made in small batches. Tap the icons below a piece to
        order through LINE, Shopee, or TikTok Shop.
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
        {products.map((product) => (
          <article key={product.code} className="group">
            <div className="aspect-square overflow-hidden bg-paper-dim">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-3">
              <h2 className="font-display text-xl">{product.title}</h2>
              <span className="font-mono text-sm text-pine shrink-0">
                {product.price}
              </span>
            </div>
            <p className="font-mono text-[11px] text-ochre mt-1">
              {product.code}
            </p>

            <div className="mt-2">
              <ProductViews productCode={product.code} />
            </div>

            <div className="mt-3 flex items-center gap-2">
              {product.links.line && (
                <a
                  href={product.links.line}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Order ${product.title} on LINE`}
                >
                  <LineBadge className="hover:opacity-75 transition-opacity" />
                </a>
              )}
              {product.links.shopee && (
                <a
                  href={product.links.shopee}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Order ${product.title} on Shopee`}
                >
                  <ShopeeBadge className="hover:opacity-75 transition-opacity" />
                </a>
              )}
              {product.links.tiktok && (
                <a
                  href={product.links.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Order ${product.title} on TikTok Shop`}
                >
                  <TiktokBadge className="hover:opacity-75 transition-opacity" />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
