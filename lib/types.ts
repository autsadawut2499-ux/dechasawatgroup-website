export type IconKey =
  | "code"
  | "layers"
  | "globe"
  | "rocket"
  | "shield"
  | "sparkles"
  | "smartphone"
  | "server"
  | "palette"
  | "lifebuoy";

export interface ServiceItem {
  id: string;
  icon: IconKey;
  /** Optional uploaded image that replaces the icon on the card when set. */
  imageUrl?: string;
  title: string;
  description: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  /** Small tag shown on the card, e.g. "เริ่มต้นฟรี!" or "ยอดนิยม". Leave empty to hide. */
  badge: string;
  /** "เหมาะสำหรับ..." audience description. */
  audience: string;
  /** Main price figure as display text, e.g. "0", "6,900", "9,900 - 19,000", "39,000". */
  price: string;
  /** Currency/unit shown next to the price, e.g. "บาท". */
  currency: string;
  /** Extra caption under the price, e.g. "จ่ายครั้งเดียวจบ", "เริ่มต้น". */
  priceNote: string;
  ctaLabel: string;
  /** Highlights this plan as the recommended/most popular choice. */
  highlighted: boolean;
  features: string[];
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  link: string;
  category: string;
}

export interface NavLink {
  id: string;
  label: string;
  href: string;
}

export interface SectionSettings {
  enabled: boolean;
  eyebrow: string;
  title: string;
  subtitle: string;
}

/** Bottom-right expandable floating action button (LINE + click-to-call). */
export interface FloatingContactSettings {
  enabled: boolean;
  /** Full LINE link, e.g. https://line.me/ti/p/~yourlineid or https://lin.ee/xxxxx. Leave empty to hide the LINE option. */
  lineUrl: string;
  /** Phone number used for the click-to-call button. Leave empty to hide the call option. */
  phone: string;
}

export interface SiteContent {
  navbar: {
    logoText: string;
    logoSubText: string;
    logoImageUrl: string;
    links: NavLink[];
    ctaLabel: string;
  };
  hero: SectionSettings & {
    description: string;
    primaryCta: string;
    secondaryCta: string;
    stats: { id: string; label: string; value: string }[];
  };
  services: SectionSettings & {
    /** Uploaded photos that auto-cycle as a background slider behind the whole Services section. Empty array = plain white background. */
    backgroundImages: string[];
    items: ServiceItem[];
  };
  pricing: SectionSettings & {
    items: PricingPlan[];
  };
  portfolio: SectionSettings & {
    items: PortfolioItem[];
  };
  contact: SectionSettings & {
    description: string;
    email: string;
    phone: string;
    address: string;
  };
  footer: {
    description: string;
    copyright: string;
  };
  floatingContact: FloatingContactSettings;
}

/** Everything in SiteContent except the item lists, which live in their own tables. */
export interface SiteSettingsData {
  navbar: SiteContent["navbar"];
  hero: SiteContent["hero"];
  services: Omit<SiteContent["services"], "items">;
  pricing: SectionSettings;
  portfolio: SectionSettings;
  contact: SiteContent["contact"];
  footer: SiteContent["footer"];
  floatingContact: SiteContent["floatingContact"];
}

export interface BlogPost {
  id: string;
  title: string;
  /** URL-friendly identifier used for the /blog/[slug] detail page. */
  slug: string;
  /** Short teaser shown on the blog list card. */
  excerpt: string;
  /** Full article body (plain text; rendered as paragraphs split on blank lines). */
  content: string;
  /** Small image shown on the blog list card. */
  coverImageUrl: string;
  /** Large hero image shown at the top of the detail page (falls back to coverImageUrl if empty). */
  featuredImageUrl: string;
  /** Drafts (published: false) are only visible in the admin panel, not on the public site. */
  published: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  /** Callback phone number (replaces the old email field on the public form). */
  phone: string;
  /** Selected service category from the contact form dropdown. */
  serviceType: string;
  message: string;
  createdAt: string;
  read: boolean;
}
