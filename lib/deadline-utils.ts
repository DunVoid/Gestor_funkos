import type { Order } from "@/lib/orders"

// Days until deadline
export function daysUntilDeadline(deadline: string | null): number | null {
  if (!deadline) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const deadlineDate = new Date(deadline + "T12:00:00")
  const diff = deadlineDate.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// Priority color based on days remaining
export type DeadlinePriority = "green" | "orange" | "red"

export function getDeadlinePriority(deadline: string | null): DeadlinePriority | null {
  if (!deadline) return null
  const days = daysUntilDeadline(deadline)
  if (days === null) return null
  if (days <= 2) return "red"
  if (days <= 7) return "orange"
  return "green"
}

export function getDeadlinePriorityColor(deadline: string | null): string {
  const p = getDeadlinePriority(deadline)
  if (p === "red") return "bg-red-500"
  if (p === "orange") return "bg-orange-400"
  if (p === "green") return "bg-green-500"
  return ""
}

export function getDeadlinePriorityHex(deadline: string | null): string {
  const p = getDeadlinePriority(deadline)
  if (p === "red") return "#ef4444"
  if (p === "orange") return "#f97316"
  if (p === "green") return "#22c55e"
  return ""
}

// Sort orders: those without deadline go first (with warning), then by closest deadline first
export function sortByDeadlinePriority(orders: Order[]): Order[] {
  return [...orders].sort((a, b) => {
    // Orders without deadline come first
    if (!a.deadline && !b.deadline) return 0
    if (!a.deadline) return -1
    if (!b.deadline) return 1

    // Both have deadlines, sort by closest first
    return a.deadline.localeCompare(b.deadline)
  })
}
