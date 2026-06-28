"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import {
  ORDER_STATUSES,
  STATUS_LABELS,
  STATUS_STYLES,
  formatCurrency,
  type Order,
  type OrderStatus,
} from "@/lib/orders"
import { OrderCard } from "@/components/order-card"
import { sortByDeadlinePriority } from "@/lib/deadline-utils"
import { updateOrderStatus } from "@/app/actions"
import { toast } from "sonner"

interface KanbanViewProps {
  orders: Order[]
  onSelect: (order: Order) => void
  onChanged: () => void
}

export function KanbanView({ orders, onSelect, onChanged }: KanbanViewProps) {
  const [dragId, setDragId] = useState<string | null>(null)
  const [overStatus, setOverStatus] = useState<OrderStatus | null>(null)

  async function handleDrop(status: OrderStatus) {
    const id = dragId
    setDragId(null)
    setOverStatus(null)
    if (!id) return
    const order = orders.find((o) => o.id === id)
    if (!order || order.status === status) return
    const res = await updateOrderStatus(id, status)
    if (res.error) return toast.error(res.error)
    onChanged()
  }

  return (
    <div className="grid min-w-0 grid-cols-6 gap-2">
      {ORDER_STATUSES.map((status) => {
        const items = sortByDeadlinePriority(orders.filter((o) => o.status === status))
        const total = items.reduce((sum, o) => sum + Number(o.revenue || 0), 0)
        const style = STATUS_STYLES[status]
        return (
          <div
            key={status}
            onDragOver={(e) => {
              e.preventDefault()
              setOverStatus(status)
            }}
            onDragLeave={() => setOverStatus((s) => (s === status ? null : s))}
            onDrop={() => handleDrop(status)}
            className={cn(
              "flex min-w-0 flex-col rounded-xl border border-t-2 bg-muted/40 transition-colors",
              style.accent,
              overStatus === status && "bg-accent/60 ring-2 ring-primary/30",
            )}
          >
            <div className="px-2 py-2">
              <div className="flex min-w-0 items-start gap-1.5">
                <span className={cn("mt-1 h-2 w-2 shrink-0 rounded-full", style.dot)} />
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-start justify-between gap-1">
                    <span
                      className="line-clamp-2 text-[11px] font-semibold leading-tight"
                      title={STATUS_LABELS[status]}
                    >
                      {STATUS_LABELS[status]}
                    </span>
                    <span className="shrink-0 rounded-full bg-background px-1.5 text-[10px] font-medium text-muted-foreground">
                      {items.length}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[10px] text-muted-foreground">
                    {formatCurrency(total)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-1.5 p-2 pt-0">
              {items.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border py-6 text-center text-[10px] text-muted-foreground">
                  Sin pedidos
                </div>
              ) : (
                items.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    draggable
                    onDragStart={() => setDragId(order.id)}
                    onClick={() => onSelect(order)}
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
