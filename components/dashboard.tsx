"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { AlertTriangle, Columns3, CalendarDays, LayoutGrid, Plus, Search, Table2, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { KanbanView } from "@/components/kanban-view"
import { TableView } from "@/components/table-view"
import { CalendarView } from "@/components/calendar-view"
import { OrderForm } from "@/components/order-form"
import { OrderDetail } from "@/components/order-detail"
import {
  ORDER_STATUSES,
  STATUS_LABELS,
  formatCurrency,
  type Order,
} from "@/lib/orders"
import {
  endOfWeek,
  ordersInRange,
  ordersWithDeadline,
  startOfWeek,
} from "@/lib/calendar"
import { daysUntilDeadline } from "@/lib/deadline-utils"

export function Dashboard({ initialOrders }: { initialOrders: Order[] }) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [view, setView] = useState("kanban")
  const [formOpen, setFormOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [editing, setEditing] = useState<Order | null>(null)
  const [selected, setSelected] = useState<Order | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return initialOrders.filter((o) => {
      const matchesStatus = statusFilter === "all" || o.status === statusFilter
      const matchesQuery =
        !q ||
        [o.order_number, o.customer_name, o.country, o.product]
          .join(" ")
          .toLowerCase()
          .includes(q)
      return matchesStatus && matchesQuery
    })
  }, [initialOrders, query, statusFilter])

  const totalRevenue = initialOrders.reduce(
    (sum, o) => sum + Number(o.revenue || 0),
    0,
  )
  const activeCount = initialOrders.filter((o) => o.status !== "enviado").length
  const weeklyDeadlineCount = useMemo(() => {
    const now = new Date()
    return ordersInRange(
      ordersWithDeadline(initialOrders),
      startOfWeek(now),
      endOfWeek(now),
    ).length
  }, [initialOrders])

  const urgentCount = useMemo(() => 
    initialOrders.filter(o => {
      const days = daysUntilDeadline(o.deadline)
      return days !== null && days <= 2
    }).length,
  [initialOrders])

  const noDeadlineCount = useMemo(() => 
    initialOrders.filter(o => !o.deadline).length,
  [initialOrders])

  function refresh() {
    router.refresh()
  }

  function openNew() {
    setEditing(null)
    setFormOpen(true)
  }

  function selectOrder(order: Order) {
    setSelected(order)
    setDetailOpen(true)
  }

  function editFromDetail(order: Order) {
    setDetailOpen(false)
    setEditing(order)
    setFormOpen(true)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <LayoutGrid className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-semibold leading-tight">
                  Gestión de Pedidos
                </h1>
                <p className="text-xs text-muted-foreground">
                  Diseño, producción y envío
                </p>
              </div>
            </div>
            <Button onClick={openNew}>
              <Plus className="h-4 w-4" />
              Nuevo pedido
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <Stat label="Total pedidos" value={String(initialOrders.length)} />
            <Stat label="En proceso" value={String(activeCount)} />
            <Stat
              label="Esta semana"
              value={String(weeklyDeadlineCount)}
              icon={<CalendarDays className="h-3.5 w-3.5" />}
            />
            <Stat
              label="Enviados"
              value={String(initialOrders.length - activeCount)}
            />
            <Stat
              label="Ingresos"
              value={formatCurrency(totalRevenue)}
              icon={<Wallet className="h-3.5 w-3.5" />}
              accent
            />
          </div>

          {(urgentCount > 0 || noDeadlineCount > 0) && (
            <div className="flex flex-wrap gap-2">
              {urgentCount > 0 && (
                <div className="flex items-center gap-1.5 rounded-md border border-red-400/30 bg-red-500/10 px-3 py-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  <span className="text-xs font-medium text-red-600">
                    {urgentCount} urgente{urgentCount > 1 ? "s" : ""} (≤2 días)
                  </span>
                </div>
              )}
              {noDeadlineCount > 0 && (
                <div className="flex items-center gap-1.5 rounded-md border border-amber-400/30 bg-amber-500/10 px-3 py-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                  <span className="text-xs font-medium text-amber-600">
                    {noDeadlineCount} pedido{noDeadlineCount > 1 ? "s" : ""} sin fecha límite
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <div className="relative min-w-48 flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por pedido, cliente, país o producto..."
              className="pl-9"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Estado">
                {statusFilter === "all"
                  ? "Todos los estados"
                  : STATUS_LABELS[statusFilter as keyof typeof STATUS_LABELS]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              {ORDER_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Tabs value={view} onValueChange={setView}>
            <TabsList>
              <TabsTrigger value="kanban" className="gap-1.5">
                <Columns3 className="h-4 w-4" />
                <span className="hidden sm:inline">Kanban</span>
              </TabsTrigger>
              <TabsTrigger value="table" className="gap-1.5">
                <Table2 className="h-4 w-4" />
                <span className="hidden sm:inline">Tabla</span>
              </TabsTrigger>
              <TabsTrigger value="calendar" className="gap-1.5">
                <CalendarDays className="h-4 w-4" />
                <span className="hidden sm:inline">Calendario</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {view === "kanban" ? (
          <KanbanView
            orders={filtered}
            onSelect={selectOrder}
            onChanged={refresh}
          />
        ) : view === "table" ? (
          <TableView orders={filtered} onSelect={selectOrder} />
        ) : (
          <CalendarView orders={filtered} onSelect={selectOrder} />
        )}
      </main>

      <OrderForm
        open={formOpen}
        onOpenChange={setFormOpen}
        order={editing}
        onSaved={refresh}
      />
      <OrderDetail
        order={selected}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onEdit={editFromDetail}
        onChanged={refresh}
      />
    </div>
  )
}

function Stat({
  label,
  value,
  icon,
  accent,
}: {
  label: string
  value: string
  icon?: React.ReactNode
  accent?: boolean
}) {
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        {label}
      </p>
      <p
        className={
          accent
            ? "mt-1 text-xl font-semibold text-positive"
            : "mt-1 text-xl font-semibold"
        }
      >
        {value}
      </p>
    </div>
  )
}
