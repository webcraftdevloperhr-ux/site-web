"use client";

import type { DigitalProduct } from "@/lib/sitemarket-data";

export type CartItem = Pick<
  DigitalProduct,
  "id" | "title" | "creator" | "category" | "techStack" | "fileType" | "price" | "isFree" | "thumbnail"
>;

const CART_KEY = "sitemarket_cart";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function addCartItem(product: DigitalProduct): CartItem[] {
  const current = readCart();
  if (!current.some((item) => item.id === product.id)) {
    const next = [...current, {
      id: product.id,
      title: product.title,
      creator: product.creator,
      category: product.category,
      techStack: product.techStack,
      fileType: product.fileType,
      price: product.price,
      isFree: product.isFree,
      thumbnail: product.thumbnail,
    }];
    window.localStorage.setItem(CART_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("sitemarket-cart-updated"));
    return next;
  }
  return current;
}

export function removeCartItem(id: string): CartItem[] {
  const next = readCart().filter((item) => item.id !== id);
  window.localStorage.setItem(CART_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("sitemarket-cart-updated"));
  return next;
}
