"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import {
  addMonths,
  addWeeks,
  endOfWeek,
  formatMonthYear,
  formatShortWeekday,
  formatWeekRange,
  getMonthGrid,
  getWeekDays,
  isDeadlineOverdue,
  isToday,
  ordersForDay,
  ordersInRange,
  ordersWithDeadline,
  startOfMonth,
  startOfWeek,
} from "@/lib/calendar"
import { STATUS_LABELS, STATUS_STYLES, type Order } from "@/lib/orders"

interface CalendarViewProps {
  orders: Order[]
  onSelect: (order: Order) => void
}

type CalendarMode = "week" | "month"

export function CalendarView({ orders, onSelect }: CalendarViewProps) {
  const [mode, setMode] = useState<CalendarMode>("week")
  const [cursor, setCursor] = useState(() => new Date())

  const withDeadline = useMemo(() => ordersWithDeadline(orders), [orders])

  const weekStart = startOfWeek(cursor)
  const weekEnd = endOfWeek(cursor)
  const weekOrders = useMemo(
    () => ordersInRange(withDeadline, weekStart, weekEnd),
    [withDeadline, weekStart, weekEnd],
  )

  const monthStart = startOfMonth(cursor)
  const monthOrders = useMemo(() => {
    const grid = getMonthGrid(cursor)
    const start = grid[0]
    const end = grid[grid.length - 1]
    return ordersInRange(withDeadline, start, end)
  }, [withDeadline, cursor])

  function goToday() {
    setCursor(new Date())
  }

  function goPrev() {
    setCursor((d) => (mode === "week" ? addWeeks(d, -1) : addMonths(d, -1)))
  }

  function goNext() {
    setCursor((d) => (mode === "week" ? addWeeks(d, 1) : addMonths(d, 1)))
  }

  const periodLabel =
    mode === "week" ? formatWeekRange(cursor) : formatMonthYear(cursor)

  const activeCount = mode === "week" ? weekOrders.length : monthOrders.length
  const counterLabel =
    mode === "week"
      ? "Pedidos con fecha límite esta semana"
      : "Pedidos con fecha límite este mes"

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" onClick={goPrev}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={goToday}>
            Hoy
          </Button>
          <Button variant="outline" size="icon-sm" onClick={goNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <h2 className="ml-1 text-sm font-semibold capitalize sm:text-base">
            {periodLabel}
          </h2>
        </div>

        <Tabs
          value={mode}
          onValueChange={(v) => setMode(v as CalendarMode)}
        >
          <TabsList>
            <TabsTrigger value="week">Semanal</TabsTrigger>
            <TabsTrigger value="month">Mensual</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <CalendarDays className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{counterLabel}</p>
          <p className="text-2xl font-semibold tabular-nums">{activeCount}</p>
        </div>
        {withDeadline.length === 0 && (
          <p className="ml-auto text-xs text-muted-foreground">
            Añade fechas límite a los pedidos para verlos aquí.
          </p>
        )}
      </div>

      {mode === "week" ? (
        <WeekGrid cursor={cursor} orders={withDeadline} onSelect={onSelect} />
      ) : (
        <MonthGrid cursor={cursor} orders={withDeadline} onSelect={onSelect} />
      )}
    </div>
  )
}

function WeekGrid({
  cursor,
  orders,
  onSelect,
}: {
  cursor: Date
  orders: Order[]
  onSelect: (order: Order) => void
}) {
  const days = getWeekDays(cursor)

  return (
    <div className="grid grid-cols-7 gap-2">
      {days.map((day) => {
        const dayOrders = ordersForDay(orders, day)
        return (
          <div
            key={day.toISOString()}
            className={cn(
              "flex min-h-48 min-w-0 flex-col rounded-xl border border-border bg-muted/30",
              isToday(day) && "ring-2 ring-primary/40",
            )}
          >
            <div
              className={cn(
                "border-b border-border px-2 py-2 text-center",
                isToday(day) && "bg-primary/10",
              )}
            >
              <p className="text-[10px] uppercase text-muted-foreground">
                {formatShortWeekday(day)}
              </p>
              <p
                className={cn(
                  "text-sm font-semibold",
                  isToday(day) && "text-primary",
                )}
              >
                {day.getDate()}
              </p>
            </div>
            <div className="flex flex-1 flex-col gap-1.5 p-2">
              {dayOrders.length === 0 ? (
                <p className="py-4 text-center text-[10px] text-muted-foreground">
                  —
                </p>
              ) : (
                dayOrders.map((order) => (
                  <CalendarOrderChip
                    key={order.id}
                    order={order}
                    onSelect={onSelect}
                  />
                ))
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function MonthGrid({
  cursor,
  orders,
  onSelect,
}: {
  cursor: Date
  orders: Order[]
  onSelect: (order: Order) => void
}) {
  const days = getMonthGrid(cursor)
  const monthStart = startOfMonth(cursor)

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="grid grid-cols-7 border-b border-border bg-muted/40">
        {getWeekDays(new Date()).map((day) => (
          <div
            key={day.toISOString()}
            className="px-1 py-2 text-center text-[10px] font-medium uppercase text-muted-foreground"
          >
            {formatShortWeekday(day)}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const inMonth = day.getMonth() === monthStart.getMonth()
          const dayOrders = ordersForDay(orders, day)
          return (
            <div
              key={day.toISOString()}
              className={cn(
                "min-h-24 border-b border-r border-border p-1.5 last:border-r-0",
                !inMonth && "bg-muted/20",
                isToday(day) && "bg-primary/5",
              )}
            >
              <p
                className={cn(
                  "mb-1 text-right text-xs font-medium",
                  !inMonth && "text-muted-foreground/50",
                  isToday(day) && "text-primary",
                )}
              >
                {day.getDate()}
              </p>
              <div className="flex flex-col gap-0.5">
                {dayOrders.slice(0, 3).map((order) => (
                  <CalendarOrderChip
                    key={order.id}
                    order={order}
                    onSelect={onSelect}
                    compact
                  />
                ))}
                {dayOrders.length > 3 && (
                  <span className="text-[10px] text-muted-foreground">
                    +{dayOrders.length - 3} más
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function CalendarOrderChip({
  order,
  onSelect,
  compact,
}: {
  order: Order
  onSelect: (order: Order) => void
  compact?: boolean
}) {
  const style = STATUS_STYLES[order.status]
  const overdue = isDeadlineOverdue(order.deadline)

  return (
    <button
      type="button"
      onClick={() => onSelect(order)}
      title={`${order.order_number} · ${STATUS_LABELS[order.status]}`}
      className={cn(
        "flex w-full min-w-0 items-center gap-1 rounded-md border border-border bg-background px-1.5 py-1 text-left transition-colors hover:bg-accent/60",
        overdue && "border-destructive/40 bg-destructive/5",
        compact ? "text-[10px]" : "text-xs",
      )}
    >
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", style.dot)} />
      <span className="truncate font-mono font-medium">{order.order_number}</span>
      {!compact && (
        <span className="ml-auto truncate text-[10px] text-muted-foreground">
          {order.customer_name || "—"}
        </span>
      )}
    </button>
  )
}
