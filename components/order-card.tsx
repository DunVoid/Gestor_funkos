"use client"

import Image from "next/image"
import { Globe, ImageIcon, AlertTriangle } from "lucide-react"
import { DESIGN_FIELDS, formatCurrency, getOrderProductType, ORDER_TYPE_STYLES, type Order } from "@/lib/orders"
import { getDeadlinePriorityColor } from "@/lib/deadline-utils"
import { getDriveImageUrl } from "@/lib/google-drive"
import { cn } from "@/lib/utils"

interface OrderCardProps {
  order: Order
  onClick: () => void
  onDragStart?: (e: React.DragEvent) => void
  draggable?: boolean
}

export function OrderCard({ order, onClick, onDragStart, draggable }: OrderCardProps) {
  const thumb =
    order.design_2d_url || order.design_3d_url || order.design_box_url
  const designCount = DESIGN_FIELDS.filter((f) => order[f.key]).length
  const typeStyle = ORDER_TYPE_STYLES[getOrderProductType(order)]
  const priorityColor = getDeadlinePriorityColor(order.deadline)
  const hasDeadline = !!order.deadline

  return (
    <button
      type="button"
      onClick={onClick}
      draggable={draggable}
      onDragStart={onDragStart}
      className={cn(
        "group relative flex w-full flex-col gap-2 rounded-lg border p-2 text-left shadow-sm transition-colors active:cursor-grabbing",
        typeStyle.card,
      )}
    >
      {/* Deadline priority dot - top left corner */}
      {hasDeadline && (
        <span
          className={cn(
            "absolute left-1.5 top-1.5 z-10 h-2 w-2 rounded-full",
            priorityColor
          )}
          title={
            priorityColor.includes("red") ? "Urgente (≤2 días)" :
            priorityColor.includes("orange") ? "Próximo (≤7 días)" :
            "En plazo (>7 días)"
          }
        />
      )}

      {/* No deadline warning - top left corner */}
      {!hasDeadline && (
        <div className="absolute left-1 top-1 z-10">
          <AlertTriangle className="h-3 w-3 text-destructive" title="Sin fecha límite" />
        </div>
      )}

      <div className="flex items-center justify-between gap-1 pl-3">
        <span className="truncate font-mono text-xs font-semibold text-foreground">
          {order.order_number}
        </span>
        <span className="shrink-0 text-[11px] font-semibold text-positive">
          {formatCurrency(order.revenue)}
        </span>
      </div>

      <div className="flex gap-2 pl-3">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
          {thumb ? (
            <Image
              src={getDriveImageUrl(thumb)}
              alt={order.product || order.order_number}
              fill
              sizes="40px"
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <ImageIcon className="h-4 w-4" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-foreground">
            {order.customer_name || "Sin cliente"}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {order.product || "Sin producto"}
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {order.country && (
              <span className="flex items-center gap-1 truncate text-[10px] text-muted-foreground">
                <Globe className="h-3 w-3 shrink-0" />
                {order.country}
              </span>
            )}
            <span className="text-[10px] text-muted-foreground">
              {designCount}/3
            </span>
          </div>
        </div>
      </div>
    </button>
  )
}
