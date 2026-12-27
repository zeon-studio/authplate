export enum EPackageType {
  BASIC = "BASIC",
  PREMIUM = "PREMIUM",
  PREMIUM_LIFETIME = "PREMIUM_LIFETIME",
  ENTERPRISE = "ENTERPRISE",
}

export interface Tier {
  name: string;
  id: EPackageType;
  icon: string;
  description: string;
  features: string[];
  featured: boolean;
}

export const PricingTier: Tier[] = [
  {
    name: EPackageType.BASIC,
    id: EPackageType.BASIC,
    icon: "/assets/icons/price-tiers/free-icon.svg",
    description: "Free forever. Enjoy our services for free.",
    features: [
      "1 Organization",
      "1 User",
      "Up to 5 sites (1 private repo)",
      "Only Github Repositories",
      "Deployment Status",
      "1 Role",
      "Community Support",
    ],
    featured: false,
  },
  {
    name: EPackageType.PREMIUM,
    id: EPackageType.PREMIUM,
    icon: "/assets/icons/price-tiers/basic-icon.svg",
    description: "$27/month (Billed annually).",
    features: [
      "3 Organization",
      "5 Users per organization",
      "Up to 15 sites (Public + Private Repo)",
      "Github, GitLab, BitBucket Repositories",
      "AI Assistant",
      "SEO Suggestions",
      "Deployment Status",
      "2 Roles",
      "Content Scheduling",
      "Analytics",
      "Premium support",
    ],
    featured: true,
  },
  {
    name: EPackageType.PREMIUM_LIFETIME,
    id: EPackageType.PREMIUM_LIFETIME,
    icon: "/assets/icons/price-tiers/pro-icon.svg",
    description: "Get in touch with us to get this plan.",
    features: [
      "Unlimited Organizations",
      "Unlimited Users",
      "Unlimited sites",
      "Github, GitLab, BitBucket Repositories",
      "AI Assistant",
      "SEO Suggestions",
      "Deployment Status",
      "Custom",
      "Content Scheduling",
      "Analytics",
      "White Label?",
      "Custom Branding",
      "Premium Support",
    ],
    featured: false,
  },
  {
    name: EPackageType.ENTERPRISE,
    id: EPackageType.ENTERPRISE,
    icon: "/assets/icons/price-tiers/pro-icon.svg",
    description: "Get in touch with us to get this plan.",
    features: [
      "Unlimited Organizations",
      "Unlimited Users",
      "Unlimited sites",
      "Github, GitLab, BitBucket Repositories",
      "AI Assistant",
      "SEO Suggestions",
      "Deployment Status",
      "Custom",
      "Content Scheduling",
      "Analytics",
      "White Label?",
      "Custom Branding",
      "Premium Support",
    ],
    featured: false,
  },
];
