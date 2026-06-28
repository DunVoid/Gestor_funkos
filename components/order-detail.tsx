"use client"

import { useEffect, useState, useTransition } from "react"
import { Globe, CalendarClock, CalendarCheck, Package, Pencil, Trash2, User, FolderOpen } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { StatusBadge } from "@/components/status-badge"
import { cn } from "@/lib/utils"
import { DriveDesignUpload } from "@/components/drive-design-upload"
import {
  DESIGN_FIELDS,
  ORDER_STATUSES,
  STATUS_LABELS,
  formatCurrency,
  formatDate,
  type DesignField,
  type Order,
  type OrderStatus,
} from "@/lib/orders"
import { deleteOrder, updateOrder, updateOrderStatus } from "@/app/actions"
import { isDeadlineOverdue } from "@/lib/calendar"
import { toast } from "sonner"

interface OrderDetailProps {
  order: Order | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (order: Order) => void
  onChanged: () => void
}

export function OrderDetail({
  order,
  open,
  onOpenChange,
  onEdit,
  onChanged,
}: OrderDetailProps) {
  const [isPending, startTransition] = useTransition()
  const [editingDeadline, setEditingDeadline] = useState(false)
  const [deadlineValue, setDeadlineValue] = useState("")
  const [designs, setDesigns] = useState<
    Record<DesignField, string | null>
  >({
    design_2d_url: null,
    design_3d_url: null,
    design_box_url: null,
  })
  
  const [validations, setValidations] = useState({
    design_2d_validated: false,
    design_3d_validated: false,
    design_box_validated: false,
  })

  useEffect(() => {
    if (order) {
      setDesigns({
        design_2d_url: order.design_2d_url,
        design_3d_url: order.design_3d_url,
        design_box_url: order.design_box_url,
      })
      setValidations({
        design_2d_validated: order.design_2d_validated,
        design_3d_validated: order.design_3d_validated,
        design_box_validated: order.design_box_validated,
      })
      setDeadlineValue(order.deadline || "")
      setEditingDeadline(false)
    }
  }, [order])

  if (!order) return null

  function handleDesignChange(key: DesignField, url: string | null) {
    const previous = designs[key]
    setDesigns((prev) => ({ ...prev, [key]: url }))
    startTransition(async () => {
      const res = await updateOrder(order.id, { [key]: url })
      if (res.error) {
        setDesigns((prev) => ({ ...prev, [key]: previous }))
        toast.error(res.error)
        return
      }
      toast.success(url ? "Diseño guardado" : "Diseño eliminado")
      onChanged()
    })
  }
  
  function handleValidationChange(key: string, validated: boolean) {
    const previous = validations[key as keyof typeof validations]
    setValidations((prev) => ({ ...prev, [key]: validated }))
    startTransition(async () => {
      const res = await updateOrder(order.id, { [key]: validated })
      if (res.error) {
        setValidations((prev) => ({ ...prev, [key]: previous }))
        toast.error(res.error)
        return
      }
      
      // Verificar si los 3 están validados
      const newValidations = { ...validations, [key]: validated }
      const allValidated = newValidations.design_2d_validated && 
                          newValidations.design_3d_validated && 
                          newValidations.design_box_validated
      
      if (allValidated && order.status === "pendiente") {
        // Cambiar automáticamente al siguiente estado
        const res2 = await updateOrderStatus(order.id, "diseñado feedback ok")
        if (res2.error) {
          toast.error(res2.error)
        } else {
          toast.success("¡Todos los diseños validados! Estado actualizado automáticamente")
        }
      } else {
        toast.success(validated ? "Diseño validado" : "Validación eliminada")
      }
      onChanged()
    })
  }

  function handleDeadlineSave() {
    if (!order) return
    startTransition(async () => {
      const res = await updateOrder(order.id, { deadline: deadlineValue || null })
      if (res.error) {
        toast.error(res.error)
        return
      }
      toast.success("Fecha límite actualizada")
      setEditingDeadline(false)
      onChanged()
    })
  }

  function handleStatus(status: OrderStatus) {
    if (!order) return
    startTransition(async () => {
      const res = await updateOrderStatus(order.id, status)
      if (res.error) return toast.error(res.error)
      toast.success("Estado actualizado")
      onChanged()
    })
  }

  function handleDelete() {
    if (!order) return
    if (!confirm("¿Eliminar este pedido? Esta acción no se puede deshacer.")) return
    startTransition(async () => {
      const res = await deleteOrder(order.id)
      if (res.error) return toast.error(res.error)
      toast.success("Pedido eliminado")
      onOpenChange(false)
      onChanged()
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex flex-col gap-0 p-0 sm:max-w-4xl h-[90vh]">
        <DialogHeader className="border-b border-border px-6 py-4">
          <div className="flex items-center justify-between gap-3 pr-6">
            <DialogTitle className="font-mono text-base">
              {order.order_number}
            </DialogTitle>
            <StatusBadge status={order.status} />
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="grid gap-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <Info icon={User} label="Cliente" value={order.customer_name || "—"} />
            <Info icon={Globe} label="País" value={order.country || "—"} />
            <Info icon={Package} label="Producto" value={order.product || "—"} />
            <div className={cn(
              "rounded-lg border border-border bg-card p-3 cursor-pointer",
              isDeadlineOverdue(order.deadline) && !editingDeadline && "border-destructive/40"
            )}>
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarCheck className="h-3.5 w-3.5" />
                  Fecha límite
                </p>
                {!editingDeadline && (
                  <button 
                    onClick={() => setEditingDeadline(true)}
                    className="text-[10px] text-primary hover:underline"
                  >
                    Editar
                  </button>
                )}
              </div>
              {editingDeadline ? (
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="date"
                    value={deadlineValue}
                    onChange={(e) => setDeadlineValue(e.target.value)}
                    className="flex h-8 w-full rounded-md border border-border bg-background px-2 text-sm"
                    autoFocus
                  />
                  <Button size="sm" onClick={handleDeadlineSave} disabled={isPending}>
                    Guardar
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => {
                    setEditingDeadline(false)
                    setDeadlineValue(order.deadline || "")
                  }}>
                    Cancelar
                  </Button>
                </div>
              ) : (
                <p className={cn(
                  "mt-0.5 truncate font-medium",
                  isDeadlineOverdue(order.deadline) && "text-destructive"
                )}>
                  {formatDate(order.deadline)}
                </p>
              )}
            </div>
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">Dinero generado</p>
              <p className="mt-0.5 text-lg font-semibold text-positive">
                {formatCurrency(order.revenue)}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {order.details && (
              <Block title="Detalles">{order.details}</Block>
            )}
            {order.box_data && (
              <Block title="Datos de la caja">{order.box_data}</Block>
            )}
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">Diseños</p>
            <p className="mb-3 text-xs text-muted-foreground">
              Sube las imágenes aquí temporalmente y marca como validado cuando estén en Drive.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {DESIGN_FIELDS.map((f) => (
                <DriveDesignUpload
                  key={f.key}
                  label={f.label}
                  value={designs[f.key]}
                  validated={validations[f.validatedKey as keyof typeof validations]}
                  folderUrl={order.folder_url}
                  onChange={(url) => handleDesignChange(f.key, url)}
                  onValidateChange={(validated) => handleValidationChange(f.validatedKey, validated)}
                />
              ))}
            </div>
          </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">Cambiar estado</span>
              <Select
                value={order.status}
                onValueChange={(v) => handleStatus(v as OrderStatus)}
                disabled={isPending}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border px-6 py-4">
          <Button
            variant="ghost"
            onClick={handleDelete}
            disabled={isPending}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            Eliminar
          </Button>
          <div className="flex gap-2">
            {order.folder_url && order.folder_url.trim() && (
              <Button
                variant="outline"
                onClick={() => window.open(order.folder_url!, "_blank")}
              >
                <FolderOpen className="h-4 w-4" />
                Abrir carpeta
              </Button>
            )}
            <Button onClick={() => onEdit(order)}>
              <Pencil className="h-4 w-4" />
              Editar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Info({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: typeof User
  label: string
  value: string
  className?: string
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </p>
      <p className={cn("mt-0.5 truncate font-medium", className)}>{value}</p>
    </div>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <p className="text-xs text-muted-foreground">{title}</p>
      <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{children}</p>
    </div>
  )
}
