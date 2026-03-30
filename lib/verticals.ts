import {
  UtensilsCrossed,
  ShoppingBag,
  Hotel,
  Dumbbell,
  Building2,
  type LucideIcon,
} from "lucide-react"

export type IntegrationControlType = "radio" | "toggle"

export interface PresetIntegrationOption {
  label: string
  value: string
}

export interface PresetIntegration {
  id: string
  label: string
  type: IntegrationControlType
  required?: boolean
  defaultValue?: string
  defaultEnabled?: boolean
  options?: PresetIntegrationOption[]
  provider?: string
}

export interface PlaceholderSet {
  companyName: string
  businessType: string
  companyDomain: string
  companyDescription: string
  targetAudience: string
  brandVoice: string
}

export interface VerticalDefinition {
  id: string
  label: string
  icon: LucideIcon
  presetIntegrations: PresetIntegration[]
  placeholders: PlaceholderSet
  suggestions: string[]
}

export const verticals: VerticalDefinition[] = [
  {
    id: "restaurants",
    label: "Restaurants",
    icon: UtensilsCrossed,
    presetIntegrations: [
      {
        id: "online-ordering",
        label: "Online ordering",
        type: "radio",
        required: true,
        defaultValue: "toast",
        options: [
          { label: "Toast", value: "toast" },
          { label: "ChowNow!", value: "chownow" },
          { label: "Olo", value: "olo" },
          { label: "Square", value: "square" },
        ],
      },
      {
        id: "reservations",
        label: "Reservations",
        type: "toggle",
        defaultEnabled: true,
        provider: "OpenTable",
      },
    ],
    placeholders: {
      companyName: "ex., Bella Vista Restaurant",
      businessType: "ex., Upscale casual dining",
      companyDomain: "ex., bellavista.com",
      companyDescription:
        "ex., Authentic Italian cuisine with a modern twist...",
      targetAudience: "ex., Ages 30-60, food enthusiasts",
      brandVoice: "ex., Warm and inviting",
    },
    suggestions: [
      "Create a coffee shop called Morning Brew",
      "Italian restaurant for families",
      "Trendy fast-casual Asian fusion",
    ],
  },
  {
    id: "retail",
    label: "Retail",
    icon: ShoppingBag,
    presetIntegrations: [
      {
        id: "ecommerce-platform",
        label: "eCommerce platform",
        type: "radio",
        required: true,
        defaultValue: "shopify",
        options: [
          { label: "Shopify", value: "shopify" },
          { label: "Square POS", value: "square-pos" },
          { label: "Clover", value: "clover" },
          { label: "Lightspeed", value: "lightspeed" },
        ],
      },
      {
        id: "loyalty-program",
        label: "Loyalty program",
        type: "toggle",
        defaultEnabled: false,
        provider: "Smile.io",
      },
    ],
    placeholders: {
      companyName: "ex., Urban Thread Collective",
      businessType: "ex., Boutique streetwear retail",
      companyDomain: "ex., urbanthread.co",
      companyDescription:
        "ex., Curated streetwear and lifestyle brand for the modern urban consumer...",
      targetAudience: "ex., Ages 18-35, fashion-forward urban shoppers",
      brandVoice: "ex., Bold and authentic",
    },
    suggestions: [
      "A boutique clothing store called Velvet & Pine",
      "Home goods store targeting young homeowners",
      "Eco-friendly beauty brand with subscription model",
    ],
  },
  {
    id: "hotels",
    label: "Hotels",
    icon: Hotel,
    presetIntegrations: [
      {
        id: "pms",
        label: "Property mgmt system",
        type: "radio",
        required: true,
        defaultValue: "guesty",
        options: [
          { label: "Guesty", value: "guesty" },
          { label: "Mews", value: "mews" },
          { label: "Cloudbeds", value: "cloudbeds" },
        ],
      },
      {
        id: "channel-manager",
        label: "Channel manager",
        type: "toggle",
        defaultEnabled: true,
        provider: "SiteMinder",
      },
    ],
    placeholders: {
      companyName: "ex., The Linden Hotel & Suites",
      businessType: "ex., Boutique hotel and event venue",
      companyDomain: "ex., thelindenhotel.com",
      companyDescription:
        "ex., A boutique hotel offering curated guest experiences with modern amenities...",
      targetAudience: "ex., Business travelers and weekend leisure guests",
      brandVoice: "ex., Refined and welcoming",
    },
    suggestions: [
      "A boutique hotel called The Wren on Fifth",
      "Beach resort with spa and dining packages",
      "Urban hotel targeting business travelers",
    ],
  },
  {
    id: "fitness",
    label: "Fitness",
    icon: Dumbbell,
    presetIntegrations: [
      {
        id: "booking-platform",
        label: "Booking platform",
        type: "radio",
        required: true,
        defaultValue: "mindbody",
        options: [
          { label: "Mindbody", value: "mindbody" },
          { label: "ClassPass", value: "classpass" },
          { label: "Vagaro", value: "vagaro" },
        ],
      },
      {
        id: "membership-management",
        label: "Membership mgmt",
        type: "toggle",
        defaultEnabled: true,
        provider: "ClubReady",
      },
    ],
    placeholders: {
      companyName: "ex., Peak Performance Studio",
      businessType: "ex., Boutique fitness and yoga studio",
      companyDomain: "ex., peakperformance.fit",
      companyDescription:
        "ex., High-energy boutique fitness studio offering HIIT, yoga, and personal training...",
      targetAudience: "ex., Ages 25-45, health-conscious professionals",
      brandVoice: "ex., Energetic and motivating",
    },
    suggestions: [
      "A yoga studio called Stillpoint Wellness",
      "CrossFit gym targeting competitive athletes",
      "Boutique cycling studio with corporate memberships",
    ],
  },
  {
    id: "other",
    label: "Other",
    icon: Building2,
    presetIntegrations: [],
    placeholders: {
      companyName: "ex., Acme Corporation",
      businessType: "ex., Professional services",
      companyDomain: "ex., acmecorp.com",
      companyDescription: "ex., Describe your business and what makes it unique...",
      targetAudience: "ex., Define your primary customer segments",
      brandVoice: "ex., Professional and approachable",
    },
    suggestions: [
      "A SaaS company with enterprise clients",
      "Local service business with online booking",
      "Non-profit with donor management needs",
    ],
  },
]

export const defaultVerticalId = "retail"

export function getVertical(id: string): VerticalDefinition {
  return verticals.find((v) => v.id === id) ?? verticals[verticals.length - 1]
}
