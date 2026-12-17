export type ProductCategory =
  | 'All'
  | 'Festive & Celebrations'
  | 'Coffee, Tea & Gourmet'
  | 'Wellness & Signature'
  | 'Corporate & Executive';

export type RecipientType =
  | 'All'
  | 'Employees'
  | 'Clients'
  | 'Leadership'
  | 'Friends & Family';

export type PriceTier = 'all' | 'under-1500' | '1500-2500' | 'above-2500';

export type GoodieCategory =
  | 'All'
  | 'Gourmet & Tea'
  | 'Home & Decor'
  | 'Desk & Lifestyle'
  | 'Bath & Aroma';

export type CraftTag =
  | 'Bestseller'
  | 'Curated Edition'
  | 'Artisan Crafted'
  | 'Custom Branding'
  | 'Limited Run';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  recipients: Array<Exclude<RecipientType, 'All'>>;
  price: number;
  originalPrice?: number;
  craftTag: CraftTag;
  image: string;
  imagePosition?: string;
  shortDescription: string;
  fullDescription: string;
  artisanOrigin: string;
  treesPlanted: number;
  contents?: string[];
  highlights: string[];
  featured?: boolean;
}

export interface GiftBoxOption {
  id: string;
  name: string;
  price: number;
  capacity: number;
  dimensions: string;
  material: string;
  description: string;
  image: string;
  imagePosition?: string;
}

export interface BoxGoodie {
  id: string;
  name: string;
  category: Exclude<GoodieCategory, 'All'>;
  price: number;
  craftTag: CraftTag;
  origin: string;
  description: string;
  image: string;
  imagePosition?: string;
}

export interface GreetingCardOption {
  id: string;
  name: string;
  finish: string;
  price: number;
  motifColor: string;
  accentColor: string;
  description: string;
}

export interface CustomHamperDetails {
  box: GiftBoxOption;
  goodies: Array<{ goodie: BoxGoodie; quantity: number }>;
  card: GreetingCardOption;
  recipientName: string;
  senderName: string;
  message: string;
  corporateBranding: boolean;
  corporateLogoName?: string;
  corporateLogoPreview?: string;
}

export interface CartItem {
  id: string;
  type: 'product' | 'custom-hamper';
  name: string;
  subtitle: string;
  price: number;
  quantity: number;
  image: string;
  imagePosition?: string;
  treesPlanted: number;
  customHamper?: CustomHamperDetails;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  paymentMethod: 'UPI' | 'Card' | 'COD';
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  treesPlanted: number;
  status: string;
}

export type CorporateProductCategory =
  | 'All'
  | 'Bags & Backpacks'
  | 'Gadgets & Tech'
  | 'Drinkware'
  | 'Apparel & Merch'
  | 'Stationery & Desk'
  | 'Swag & Welcome Kits';

export interface CorporateProduct {
  id: string;
  name: string;
  category: Exclude<CorporateProductCategory, 'All'>;
  price: number;
  moq: number;
  brandingMethod: string;
  description: string;
  specs: string;
  image: string;
  imagePosition?: string;
  treesPlanted: number;
}

export interface CorporateInquiry {
  id: string;
  submittedAt: string;
  name: string;
  company: string;
  email: string;
  quantity: string;
  occasion: string;
  notes: string;
  shortlistedProducts?: string[];
  giftOfChoicePortal?: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  city: string;
  memberSince: string;
}
