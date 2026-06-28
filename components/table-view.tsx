"use client"

import Image from "next/image"
import { ImageIcon, AlertTriangle } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatusBadge } from "@/components/status-badge"
import { DESIGN_FIELDS, formatCurrency, formatDate, getOrderProductType, ORDER_TYPE_STYLES, type Order } from "@/lib/orders"
import { getDeadlinePriorityColor, sortByDeadlinePriority } from "@/lib/deadline-utils"
import { isDeadlineOverdue } from "@/lib/calendar"
import { cn } from "@/lib/utils"

interface TableViewProps {
  orders: Order[]
  onSelect: (order: Order) => void
}

export function TableView({ orders, onSelect }: TableViewProps) {
  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
        No hay pedidos que coincidan con la búsqueda.
      </div>
    )
  }

  const sortedOrders = sortByDeadlinePriority(orders)

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-8"></TableHead>
            <TableHead className="w-28">Pedido</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>País</TableHead>
            <TableHead>Producto</TableHead>
            <TableHead>Fecha límite</TableHead>
            <TableHead>Diseños</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Dinero</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedOrders.map((order) => {
            const thumb =
              order.design_3d_url || order.design_2d_url || order.design_box_url
            const designCount = DESIGN_FIELDS.filter((f) => order[f.key]).length
            const typeStyle = ORDER_TYPE_STYLES[getOrderProductType(order)]
            return (
              <TableRow
                key={order.id}
                onClick={() => onSelect(order)}
                className={cn("cursor-pointer border-b", typeStyle.row)}
              >
                <TableCell className="w-8">
                  {order.deadline ? (
                    <span className={cn("block h-2 w-2 rounded-full", getDeadlinePriorityColor(order.deadline))} />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 text-destructive" title="Sin fecha límite" />
                  )}
                </TableCell>
                <TableCell className="font-mono font-medium">
                  {order.order_number}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded border border-border bg-muted">
                      {thumb ? (
                        <Image
                          src={thumb || "/placeholder.svg"}
                          alt=""
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <ImageIcon className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                    <span className="truncate">{order.customer_name || "—"}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {order.country || "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {order.product || "—"}
                </TableCell>
                <TableCell
                  className={cn(
                    "text-muted-foreground",
                    isDeadlineOverdue(order.deadline) &&
                      "font-medium text-destructive",
                  )}
                >
                  {formatDate(order.deadline)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {designCount}/3
                </TableCell>
                <TableCell>
                  <StatusBadge status={order.status} />
                </TableCell>
                <TableCell className="text-right font-medium text-positive">
                  {formatCurrency(order.revenue)}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
