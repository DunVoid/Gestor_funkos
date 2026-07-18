export type OrderStatus =
  | "pendiente"
  | "diseñado feedback ok"
  | "impreso"
  | "pintado"
  | "empaquetado"
  | "enviado"

export interface Order {
  id: string
  order_number: string
  customer_name: string
  country: string
  product: string
  details: string
  box_data: string
  design_2d_url: string | null
  design_3d_url: string | null
  design_box_url: string | null
  design_2d_validated: boolean
  design_3d_validated: boolean
  design_box_validated: boolean
  folder_url: string | null
  revenue: number
  status: OrderStatus
  deadline: string | null
  created_at: string
  updated_at: string
}

export const ORDER_STATUSES: OrderStatus[] = [
  "pendiente",
  "diseñado feedback ok",
  "impreso",
  "pintado",
  "empaquetado",
  "enviado",
]

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pendiente: "Pendiente",
  "diseñado feedback ok": "Diseñado / Feedback OK",
  impreso: "Impreso",
  pintado: "Pintado",
  empaquetado: "Packaging",
  enviado: "Enviado",
}

// Tailwind classes per status for badges / column accents.
export const STATUS_STYLES: Record<
  OrderStatus,
  { badge: string; dot: string; accent: string }
> = {
  pendiente: {
    badge: "bg-muted text-muted-foreground border-border",
    dot: "bg-muted-foreground",
    accent: "border-t-muted-foreground/40",
  },
  "diseñado feedback ok": {
    badge: "bg-chart-2/15 text-chart-2 border-chart-2/30",
    dot: "bg-chart-2",
    accent: "border-t-chart-2",
  },
  impreso: {
    badge: "bg-chart-1/40 text-foreground border-chart-1/60",
    dot: "bg-chart-1",
    accent: "border-t-chart-1",
  },
  pintado: {
    badge: "bg-accent-strong/15 text-accent-strong border-accent-strong/30",
    dot: "bg-accent-strong",
    accent: "border-t-accent-strong",
  },
  empaquetado: {
    badge: "bg-chart-3/15 text-chart-3 border-chart-3/30",
    dot: "bg-chart-3",
    accent: "border-t-chart-3",
  },
  enviado: {
    badge: "bg-positive/15 text-positive border-positive/30",
    dot: "bg-positive",
    accent: "border-t-positive",
  },
}

export const DESIGN_FIELDS = [
  { key: "design_2d_url", label: "Diseño 2D", validatedKey: "design_2d_validated" },
  { key: "design_3d_url", label: "Diseño 3D", validatedKey: "design_3d_validated" },
  { key: "design_box_url", label: "Diseño Caja", validatedKey: "design_box_validated" },
] as const

export type DesignField = (typeof DESIGN_FIELDS)[number]["key"]

export type OrderProductType = "custom-funko" | "palworld" | "stalker-detector" | "breach-funko" | "peak" | "other"

export const ORDER_TYPE_LABELS: Record<OrderProductType, string> = {
  "custom-funko": "Custom Funko",
  palworld: "Palworld",
  "stalker-detector": "Stalker Detector",
  "breach-funko": "Breach Funko",
  peak: "Peak",
  other: "Otros",
}

export const ORDER_TYPE_STYLES: Record<
  OrderProductType,
  { card: string; row: string }
> = {
  "custom-funko": {
    card: "border-orange-400/45 bg-orange-500/15 hover:border-orange-400/70 hover:bg-orange-500/25",
    row: "border-orange-400/20 bg-orange-500/12 hover:bg-orange-500/20",
  },
  palworld: {
    card: "border-sky-500/45 bg-sky-500/15 hover:border-sky-500/70 hover:bg-sky-500/25",
    row: "border-sky-500/20 bg-sky-500/12 hover:bg-sky-500/20",
  },
  "stalker-detector": {
    card: "border-yellow-500/45 bg-yellow-500/15 hover:border-yellow-500/70 hover:bg-yellow-500/25",
    row: "border-yellow-500/20 bg-yellow-500/12 hover:bg-yellow-500/20",
  },
  "breach-funko": {
    card: "border-red-500/45 bg-red-500/15 hover:border-red-500/70 hover:bg-red-500/25",
    row: "border-red-500/20 bg-red-500/12 hover:bg-red-500/20",
  },
  peak: {
    card: "border-purple-400/45 bg-purple-400/15 hover:border-purple-400/70 hover:bg-purple-400/25",
    row: "border-purple-400/20 bg-purple-400/12 hover:bg-purple-400/20",
  },
  other: {
    card: "border-border/80 bg-muted/45 hover:border-border hover:bg-muted/65",
    row: "border-transparent bg-muted/35 hover:bg-muted/55",
  },
}

export function getOrderProductType(
  order: Pick<Order, "product" | "details">,
): OrderProductType {
  const product = order.product.toLowerCase()
  const details = order.details.toLowerCase()
  const text = `${product} ${details}`

  if (text.includes("custom funko") || text.includes("customfunko")) {
    return "custom-funko"
  }
  if (text.includes("palworld")) {
    return "palworld"
  }
  if (text.includes("stalker detector") || text.includes("stalker")) {
    return "stalker-detector"
  }
  if (text.includes("breach funko") || text.includes("breach")) {
    return "breach-funko"
  }
  if (text.includes("peak")) {
    return "peak"
  }
  return "other"
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(value || 0)
}

export function formatDate(date: string | null) {
  if (!date) return "—"
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parseDateOnly(date))
}

function parseDateOnly(date: string) {
  return new Date(`${date}T12:00:00`)
}

