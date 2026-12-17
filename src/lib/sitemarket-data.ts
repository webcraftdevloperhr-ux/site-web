export type AccountRole = "customer" | "seller";

export interface DigitalProduct {
  id: string;
  title: string;
  creator: string;
  category: "Templates" | "UI Kits" | "Source Codes" | "E-books";
  techStack: string;
  fileType: "ZIP" | "PDF" | "FIG";
  price: number;
  isFree: boolean;
  rating: number;
  previewUrl: string;
  thumbnail: string;
  approvalStatus: "approved" | "pending";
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
    approvalStatus: "pending",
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
