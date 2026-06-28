import type { Order } from "@/lib/orders"

export function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d
}

export function endOfWeek(date: Date): Date {
  const start = startOfWeek(date)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  return end
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

export function addWeeks(date: Date, weeks: number): Date {
  return addDays(date, weeks * 7)
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, date.getDate())
}

export function isSameDay(a: Date, b: Date): boolean {
  return toDateKey(a) === toDateKey(b)
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date())
}

export function getWeekDays(date: Date): Date[] {
  const start = startOfWeek(date)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function getMonthGrid(date: Date): Date[] {
  const monthStart = startOfMonth(date)
  const gridStart = startOfWeek(monthStart)
  return Array.from({ length: 42 }, (_, i) => addDays(gridStart, i))
}

export function formatWeekRange(date: Date): string {
  const start = startOfWeek(date)
  const end = endOfWeek(date)
  const fmt = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
  })
  const year = end.getFullYear()
  return `${fmt.format(start)} – ${fmt.format(end)} ${year}`
}

export function formatMonthYear(date: Date): string {
  return new Intl.DateTimeFormat("es-ES", {
    month: "long",
    year: "numeric",
  }).format(date)
}

export function formatDayHeader(date: Date): string {
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "numeric",
  }).format(date)
}

export function formatShortWeekday(date: Date): string {
  return new Intl.DateTimeFormat("es-ES", { weekday: "short" }).format(date)
}

export function ordersWithDeadline(orders: Order[]): Order[] {
  return orders.filter((o) => o.deadline)
}

export function ordersForDay(orders: Order[], day: Date): Order[] {
  const key = toDateKey(day)
  return orders.filter((o) => o.deadline === key)
}

export function ordersInRange(
  orders: Order[],
  start: Date,
  end: Date,
): Order[] {
  const startKey = toDateKey(start)
  const endKey = toDateKey(end)
  return orders.filter(
    (o) => o.deadline && o.deadline >= startKey && o.deadline <= endKey,
  )
}

export function isDeadlineOverdue(deadline: string | null): boolean {
  if (!deadline) return false
  const today = toDateKey(new Date())
  return deadline < today
}
