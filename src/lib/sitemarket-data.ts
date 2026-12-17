export type AccountRole = "customer" | "seller";

export interface DigitalProduct {
  id: string;
  title: string;
  creator: string;
  category: "Templates" | "UI Kits" | "Source Codes" | "E-books" | "Images" | "Banners" | "Websites" | "Courses" | "Software" | "Creative Assets";
  techStack: string;
  fileType: "ZIP" | "PDF" | "FIG";
  price: number;
  isFree: boolean;
  rating: number;
  previewUrl: string;
  thumbnail: string;
  approvalStatus: "approved" | "pending";
  description?: string;
}

export interface WithdrawalRequest {
  id: string;
  sellerName: string;
  amount: number;
  method: "UPI" | "Bank";
  destination: string;
  payoutSchedule: "Night 12:00 PM";
  status: "Pending" | "Scheduled";
}

export const INITIAL_PRODUCTS: DigitalProduct[] = [
  {
    id: "prod-1",
    title: "SaaS Analytics Dark Dashboard Kit",
    creator: "DevCraft Studio",
    category: "UI Kits",
    techStack: "Next.js + Tailwind",
    fileType: "FIG",
    price: 799,
    isFree: false,
    rating: 4.9,
    previewUrl: "https://example.com/preview/saas-kit",
    thumbnail:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    approvalStatus: "approved",
  },
  {
    id: "prod-2",
    title: "Starter Landing Page & Auth Boilerplate",
    creator: "CodeForge Labs",
    category: "Source Codes",
    techStack: "React + TypeScript",
    fileType: "ZIP",
    price: 0,
    isFree: true,
    rating: 4.7,
    previewUrl: "https://example.com/preview/boilerplate",
    thumbnail:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
    approvalStatus: "approved",
  },
  {
    id: "prod-3",
    title: "Digital Product Launch & Pricing Playbook",
    creator: "Rohan Verma",
    category: "E-books",
    techStack: "PDF Guide",
    fileType: "PDF",
    price: 299,
    isFree: false,
    rating: 4.8,
    previewUrl: "https://example.com/preview/playbook",
    thumbnail:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
    approvalStatus: "approved",
  },
  {
    id: "prod-5",
    title: "Premium Social Media Photo Bundle",
    creator: "PixelStock Studio",
    category: "Images",
    techStack: "JPG + PNG · 40 images",
    fileType: "ZIP",
    price: 199,
    isFree: false,
    rating: 4.8,
    previewUrl: "/preview/images",
    thumbnail: "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=800&q=80",
    approvalStatus: "approved",
  },
  {
    id: "prod-6",
    title: "Modern Marketing Banner Pack",
    creator: "Creative Orbit",
    category: "Banners",
    techStack: "PSD + PNG · 24 designs",
    fileType: "ZIP",
    price: 249,
    isFree: false,
    rating: 4.7,
    previewUrl: "/preview/banners",
    thumbnail: "https://images.unsplash.com/photo-1558655146-9f40138edFEB?auto=format&fit=crop&w=800&q=80",
    approvalStatus: "approved",
  },
  {
    id: "prod-7",
    title: "Business Website Starter",
    creator: "WebCraft Studio",
    category: "Websites",
    techStack: "Next.js + Tailwind",
    fileType: "ZIP",
    price: 599,
    isFree: false,
    rating: 4.9,
    previewUrl: "/preview/websites",
    thumbnail: "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=800&q=80",
    approvalStatus: "approved",
  },
  {
    id: "prod-8",
    title: "Freelancing Skills Video Course",
    creator: "LearnBetter",
    category: "Courses",
    techStack: "Video lessons + PDF",
    fileType: "ZIP",
    price: 399,
    isFree: false,
    rating: 4.8,
    previewUrl: "/preview/courses",
    thumbnail: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
    approvalStatus: "approved",
  },
  {
    id: "prod-9",
    title: "Creator Productivity Toolkit",
    creator: "ToolNest",
    category: "Software",
    techStack: "Windows + Web",
    fileType: "ZIP",
    price: 0,
    isFree: true,
    rating: 4.6,
    previewUrl: "/preview/software",
    thumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
    approvalStatus: "approved",
  },
  {
    id: "prod-10",
    title: "Creative Brand Identity Kit",
    creator: "Studio Palette",
    category: "Creative Assets",
    techStack: "AI + SVG + PNG",
    fileType: "ZIP",
    price: 349,
    isFree: false,
    rating: 4.9,
    previewUrl: "/preview/creative",
    thumbnail: "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80",
    approvalStatus: "approved",
  },
  {
    id: "prod-4",
    title: "Agency Portfolio Multi-Page Template",
    creator: "PixelGrid",
    category: "Templates",
    techStack: "HTML + Tailwind",
    fileType: "ZIP",
    price: 499,
    isFree: false,
    rating: 4.6,
    previewUrl: "https://example.com/preview/agency-tpl",
    thumbnail:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
    approvalStatus: "approved",
  },
];

export const SAMPLE_WITHDRAWALS: WithdrawalRequest[] = [
  {
    id: "wd-101",
    sellerName: "DevCraft Studio",
    amount: 3400,
    method: "UPI",
    destination: "devcraft@okaxis",
    payoutSchedule: "Night 12:00 PM",
    status: "Scheduled",
  },
  {
    id: "wd-102",
    sellerName: "Rohan Verma",
    amount: 1275,
    method: "Bank",
    destination: "HDFC •••• 4821 (IFSC: HDFC0001234)",
    payoutSchedule: "Night 12:00 PM",
    status: "Pending",
  },
];

export function calculateCommissionSplit(grossAmount: number) {
  const platformFee = Number((grossAmount * 0.15).toFixed(2));
  const sellerEarning = Number((grossAmount - platformFee).toFixed(2));
  return { platformFee, sellerEarning };
}


export function mapPublishedProduct(row: {
  id: string;
  title: string;
  category?: string | null;
  price: number | string;
  cover_image_url?: string | null;
  description?: string | null;
  sellers?: { store_name?: string | null } | null;
}): DigitalProduct {
  const categories: Record<string, DigitalProduct["category"]> = {
    "e-books": "E-books",
    "ebooks": "E-books",
    "images": "Images",
    "banners": "Banners",
    "websites": "Websites",
    "templates": "Templates",
    "courses": "Courses",
    "software": "Software",
    "creative assets": "Creative Assets",
    "ui kits": "UI Kits",
    "source codes": "Source Codes",
  };
  const category = categories[(row.category || "").trim().toLowerCase()] || "Creative Assets";
  const price = Number(row.price || 0);
  return {
    id: row.id,
    title: row.title,
    creator: row.sellers?.store_name || "SiteMarket Seller",
    category,
    techStack: "Digital download",
    fileType: "ZIP",
    price,
    isFree: price === 0,
    rating: 0,
    previewUrl: `/products/${row.id}`,
    thumbnail: row.cover_image_url || "https://images.unsplash.com/photo-1558655146-9f40138edFEB?auto=format&fit=crop&w=800&q=80",
    approvalStatus: "approved",
    description: row.description || "",
  };
}
