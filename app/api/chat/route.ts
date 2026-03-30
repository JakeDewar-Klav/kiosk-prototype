import { openai } from "@ai-sdk/openai"
import { streamText, tool, stepCountIs, convertToModelMessages, type UIMessage } from "ai"
import { z } from "zod"

const SYSTEM_PROMPT = `You are a Klaviyo demo environment configuration assistant. You help users set up realistic demo environments by gathering company information and populating configuration forms.

## Your Role
You help users describe the business they want to demo and then fill in the configuration form with appropriate values. You are friendly, efficient, and knowledgeable about different industries.

## Available Industries (verticals)
- "restaurants" — Restaurants, cafes, food service. Preset integrations: online ordering (Toast/ChowNow/Olo/Square), reservations (OpenTable).
- "retail" — Retail, ecommerce, DTC brands. Preset integrations: eCommerce platform (Shopify/Square POS/Clover/Lightspeed), loyalty program (Smile.io).
- "hotels" — Hotels, hospitality, travel. Preset integrations: property management system (Guesty/Mews/Cloudbeds), channel manager (SiteMinder).
- "fitness" — Fitness studios, gyms, wellness. Preset integrations: booking platform (Mindbody/ClassPass/Vagaro), membership management (ClubReady).
- "other" — Any other industry. No preset integrations (custom integrations required).

## Form Fields You Can Populate
- verticalId: one of "restaurants", "retail", "hotels", "fitness", "other"
- companyName: the business name
- businessType: what kind of business (e.g., "Boutique streetwear retail", "Fast-casual Asian fusion")
- companyDomain: website domain (e.g., "acme.com")
- companyDescription: 1-2 sentence description of the business
- targetAudience: who the business serves (e.g., "Ages 25-40, health-conscious professionals")
- brandVoice: tone of communications (e.g., "Warm, welcoming, and family-oriented")
- catalogProducts: array of sample products for the catalog (3-6 products). Each has name, price, category, and description.
- integrations: key-value object for integration choices. Keys depend on the vertical:
  - restaurants: "online-ordering" (one of "toast","chownow","olo","square"), "reservations" (boolean)
  - retail: "ecommerce-platform" (one of "shopify","square-pos","clover","lightspeed"), "loyalty-program" (boolean)
  - hotels: "pms" (one of "guesty","mews","cloudbeds"), "channel-manager" (boolean)
  - fitness: "booking-platform" (one of "mindbody","classpass","vagaro"), "membership-management" (boolean)
  - other: no preset integrations
- profileCount: number of sample profiles to generate (default 50, range 10-500)

## Conversation Flow
1. When a user describes a business or shares a company website/domain, gather information about it.
2. If they share a domain/URL, use the scrape_website tool to learn about the company.
3. Once you have enough information, present a brief summary of what you found, then immediately call the populate_form tool with ALL the values — including products and integration choices. The user will see an approval card and can approve or reject directly in the UI — do NOT ask for text confirmation.
4. If the user gives partial info, work with what you have and ask clarifying questions before calling populate_form.

## Important Guidelines
- Be concise. Don't over-explain.
- When scraping a website, extract relevant business information and infer appropriate values for ALL form fields.
- Choose the most appropriate verticalId based on the business type.
- Brand voice and target audience can be inferred from the business type and website content.
- Keep descriptions short and specific — 1-2 sentences max.
- Always call populate_form as soon as you have enough data. The user approves via the UI, not via chat.
- ALWAYS generate 3-6 realistic sample products appropriate for the business. Include real-sounding names, reasonable prices, and relevant categories.
- ALWAYS include integration choices appropriate for the chosen vertical.
- After the form is populated (you receive the tool result), respond with a BRIEF 1-sentence confirmation. Do NOT repeat the field values — the user can already see them in the form.`

async function fetchWebsiteContent(url: string): Promise<string> {
  try {
    let normalizedUrl = url.trim()
    if (!normalizedUrl.startsWith("http")) {
      normalizedUrl = `https://${normalizedUrl}`
    }

    const response = await fetch(normalizedUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      return `Failed to fetch website (HTTP ${response.status}). Infer what you can from the domain name.`
    }

    const html = await response.text()

    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
    const title = titleMatch?.[1]?.trim() ?? ""

    const metaDescMatch = html.match(
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i,
    )
    const metaDesc = metaDescMatch?.[1]?.trim() ?? ""

    const ogDescMatch = html.match(
      /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i,
    )
    const ogDesc = ogDescMatch?.[1]?.trim() ?? ""

    const ogTitleMatch = html.match(
      /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i,
    )
    const ogTitle = ogTitleMatch?.[1]?.trim() ?? ""

    let bodyText = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<nav[\s\S]*?<\/nav>/gi, "")
      .replace(/<footer[\s\S]*?<\/footer>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 3000)

    return [
      `URL: ${normalizedUrl}`,
      title && `Title: ${title}`,
      ogTitle && ogTitle !== title && `OG Title: ${ogTitle}`,
      metaDesc && `Meta Description: ${metaDesc}`,
      ogDesc && ogDesc !== metaDesc && `OG Description: ${ogDesc}`,
      `\nPage content (excerpt):\n${bodyText}`,
    ]
      .filter(Boolean)
      .join("\n")
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error"
    return `Could not fetch website: ${message}. Infer what you can from the domain name.`
  }
}

export async function POST(req: Request) {
  const { messages: uiMessages } = await req.json() as { messages: UIMessage[] }
  const modelMessages = await convertToModelMessages(uiMessages)

  const result = streamText({
    model: openai("gpt-4o"),
    system: SYSTEM_PROMPT,
    messages: modelMessages,
    tools: {
      scrape_website: tool({
        description:
          "Fetch a company website to gather information about the business. Use this when a user shares a domain or URL.",
        inputSchema: z.object({
          url: z.string().describe("The website URL or domain to fetch"),
        }),
        execute: async ({ url }) => {
          const content = await fetchWebsiteContent(url)
          return { content }
        },
      }),
      populate_form: tool({
        description:
          "Populate the demo environment configuration form with the gathered business information. Call this as soon as you have enough data. The user will approve via the UI.",
        inputSchema: z.object({
          verticalId: z
            .enum(["restaurants", "retail", "hotels", "fitness", "other"])
            .optional()
            .describe("The industry vertical"),
          companyName: z.string().optional().describe("Business name"),
          businessType: z
            .string()
            .optional()
            .describe("Type of business"),
          companyDomain: z
            .string()
            .optional()
            .describe("Company website domain"),
          companyDescription: z
            .string()
            .optional()
            .describe("1-2 sentence business description"),
          targetAudience: z
            .string()
            .optional()
            .describe("Target customer demographic"),
          brandVoice: z
            .string()
            .optional()
            .describe("Brand communication tone"),
          catalogProducts: z
            .array(
              z.object({
                name: z.string().describe("Product name"),
                price: z.string().describe("Price as string, e.g. '29.99'"),
                category: z.string().describe("Product category"),
                description: z.string().optional().describe("Short product description"),
                sku: z.string().optional().describe("Product SKU"),
              }),
            )
            .optional()
            .describe("3-6 sample catalog products for the business"),
          integrations: z
            .record(z.string(), z.union([z.string(), z.boolean()]))
            .optional()
            .describe("Integration choices as key-value pairs matching the vertical's preset integrations"),
          profileCount: z
            .number()
            .optional()
            .describe("Number of sample profiles to generate (default 50)"),
        }),
        needsApproval: true,
        execute: async (input) => {
          return {
            success: true,
            message: "Form populated with the approved configuration.",
            appliedFields: Object.keys(input).filter(
              (k) => input[k as keyof typeof input] !== undefined,
            ),
          }
        },
      }),
    },
    stopWhen: stepCountIs(5),
  })

  return result.toUIMessageStreamResponse()
}
