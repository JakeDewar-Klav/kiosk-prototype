import type { KioskFormData } from "@/lib/kiosk-form-context"

export type EnvironmentStatus = "provisioning" | "ready"

export interface MockEnvironment {
  id: string
  name: string
  expires: string
  status: EnvironmentStatus
  url: string
  createdAt: string
  formData: KioskFormData
}

export const mockEnvironments: MockEnvironment[] = [
  {
    id: "env-phin",
    name: "Phin Coffee House",
    expires: "Expires 3/5/26 - 3:53pm",
    status: "provisioning",
    url: "https://kiosk-demo.klaviyo.com/env/phin-coffee-house",
    createdAt: "2/26/26 - 3:53pm",
    formData: {
      verticalId: "restaurants",
      integrations: {
        "online-ordering": "square",
        reservations: false,
      },
      customIntegrations: [],
      catalogProducts: [
        {
          id: "prod-1",
          name: "Vietnamese Iced Coffee",
          price: "5.50",
          category: "Beverages",
          description: "Traditional phin-drip coffee with condensed milk over ice",
          sku: "PHIN-001",
          imageUrl: "",
          attributes: [
            { id: "attr-1", key: "Size", value: "16oz" },
            { id: "attr-2", key: "Caffeine", value: "High" },
          ],
        },
        {
          id: "prod-2",
          name: "Coconut Cold Brew",
          price: "6.00",
          category: "Beverages",
          description: "Cold brew with house-made coconut cream",
          sku: "PHIN-002",
          imageUrl: "",
          attributes: [{ id: "attr-3", key: "Size", value: "16oz" }],
        },
        {
          id: "prod-3",
          name: "Banh Mi Breakfast Sandwich",
          price: "9.50",
          category: "Food",
          description: "Vietnamese-style breakfast sandwich with pickled vegetables",
          sku: "PHIN-003",
          imageUrl: "",
          attributes: [],
        },
      ],
      profileCount: 100,
      companyName: "Phin Coffee House",
      businessType: "Specialty coffee shop",
      companyDomain: "phincoffeehouse.com",
      companyDescription:
        "Vietnamese-inspired specialty coffee house serving phin-drip coffee, creative cold brews, and light bites in a modern setting.",
      targetAudience: "Ages 22-40, coffee enthusiasts and remote workers",
      brandVoice: "Warm, modern, and culturally rooted",
    },
  },
  {
    id: "env-michette",
    name: "Michette",
    expires: "Expires 2/27/26 - 2:09pm",
    status: "ready",
    url: "https://kiosk-demo.klaviyo.com/env/michette",
    createdAt: "2/20/26 - 2:09pm",
    formData: {
      verticalId: "restaurants",
      integrations: {
        "online-ordering": "toast",
        reservations: true,
      },
      customIntegrations: [
        {
          id: "ci-1",
          name: "Loyalty Tracker",
          metrics: [
            {
              id: "m-1",
              name: "Points Earned",
              bucket: "conversion",
              metadataFields: [
                { id: "mf-1", key: "points", dataType: "number", exampleValue: "150" },
              ],
            },
            {
              id: "m-2",
              name: "Reward Redeemed",
              bucket: "conversion",
              metadataFields: [],
            },
          ],
        },
      ],
      catalogProducts: [
        {
          id: "prod-m1",
          name: "Truffle Risotto",
          price: "28.00",
          category: "Entrées",
          description: "Arborio rice with black truffle and aged parmesan",
          sku: "MICH-001",
          imageUrl: "",
          attributes: [{ id: "attr-m1", key: "Dietary", value: "Vegetarian" }],
        },
        {
          id: "prod-m2",
          name: "Branzino al Limone",
          price: "34.00",
          category: "Entrées",
          description: "Pan-seared branzino with lemon caper butter",
          sku: "MICH-002",
          imageUrl: "",
          attributes: [{ id: "attr-m2", key: "Dietary", value: "Gluten-free" }],
        },
        {
          id: "prod-m3",
          name: "Tiramisu",
          price: "14.00",
          category: "Desserts",
          description: "Classic tiramisu with espresso-soaked ladyfingers",
          sku: "MICH-003",
          imageUrl: "",
          attributes: [],
        },
        {
          id: "prod-m4",
          name: "Negroni Sbagliato",
          price: "16.00",
          category: "Cocktails",
          description: "Campari, sweet vermouth, and prosecco",
          sku: "MICH-004",
          imageUrl: "",
          attributes: [],
        },
      ],
      profileCount: 200,
      companyName: "Michette",
      businessType: "Upscale Italian dining",
      companyDomain: "michette.com",
      companyDescription:
        "Modern Italian restaurant offering elevated classics with seasonal, locally sourced ingredients in an intimate atmosphere.",
      targetAudience: "Ages 30-55, food enthusiasts and date-night diners",
      brandVoice: "Elegant, approachable, and passionate",
    },
  },
]

export function getMockEnvironment(id: string): MockEnvironment | undefined {
  return mockEnvironments.find((env) => env.id === id)
}
