"use client"

import { useEffect, useState, useTransition } from "react"
import { Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ImageUpload } from "@/components/image-upload"
import {
  ORDER_STATUSES,
  STATUS_LABELS,
  type Order,
  type OrderStatus,
} from "@/lib/orders"
import { createOrder, updateOrder, type OrderInput } from "@/app/actions"
import { toast } from "sonner"

const PRODUCT_OPTIONS = [
  "Custom Funko",
  "Palworld",
  "Stalker Detector",
  "Breach Funko",
  "Peak",
  "Otros",
]

interface OrderFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order?: Order | null
  onSaved: () => void
}

const empty: OrderInput = {
  order_number: "",
  customer_name: "",
  country: "",
  product: "",
  details: "",
  box_data: "",
  design_2d_url: null,
  design_3d_url: null,
  design_box_url: null,
  revenue: 0,
  status: "pendiente",
  deadline: null,
}

export function OrderForm({ open, onOpenChange, order, onSaved }: OrderFormProps) {
  const [form, setForm] = useState<OrderInput>(empty)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (open) {
      setForm(
        order
          ? {
              order_number: order.order_number,
              customer_name: order.customer_name,
              country: order.country,
              product: order.product,
              details: order.details,
              box_data: order.box_data,
              design_2d_url: order.design_2d_url,
              design_3d_url: order.design_3d_url,
              design_box_url: order.design_box_url,
              revenue: order.revenue,
              status: order.status,
              deadline: order.deadline,
            }
          : empty,
      )
    }
  }, [open, order])

  function set<K extends keyof OrderInput>(key: K, value: OrderInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit() {
    if (!form.order_number.trim()) {
      toast.error("El número de pedido es obligatorio")
      return
    }
    startTransition(async () => {
      const res = order
        ? await updateOrder(order.id, form)
        : await createOrder(form)
      if (res.error) {
        toast.error(res.error)
        return
      }
      toast.success(order ? "Pedido actualizado" : "Pedido creado")
      onOpenChange(false)
      onSaved()
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-border px-6 py-4">
          <DialogTitle>{order ? "Editar pedido" : "Nuevo pedido"}</DialogTitle>
          <DialogDescription>
            Completa los datos del pedido y los diseños asociados.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 px-6 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Número de pedido" required>
              <Input
                value={form.order_number}
                onChange={(e) => set("order_number", e.target.value)}
                placeholder="#0001"
              />
            </Field>
            <Field label="Estado">
              <Select
                value={form.status}
                onValueChange={(v) => set("status", v as OrderStatus)}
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
            </Field>
            <Field label="Nombre del cliente">
              <Input
                value={form.customer_name}
                onChange={(e) => set("customer_name", e.target.value)}
                placeholder="Juan Pérez"
              />
            </Field>
            <Field label="País">
              <Input
                value={form.country}
                onChange={(e) => set("country", e.target.value)}
                placeholder="España"
              />
            </Field>
            <Field label="Producto">
              <Select
                value={form.product}
                onValueChange={(v) => set("product", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar producto..." />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCT_OPTIONS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Fecha límite">
              <Input
                type="date"
                value={form.deadline ?? ""}
                onChange={(e) =>
                  set("deadline", e.target.value ? e.target.value : null)
                }
              />
            </Field>
            <Field label="Dinero generado (€)">
              <Input
                type="number"
                min={0}
                step="0.01"
                value={form.revenue}
                onChange={(e) => set("revenue", Number(e.target.value))}
                placeholder="0.00"
              />
            </Field>
          </div>

          <Field label="Detalles">
            <Textarea
              value={form.details}
              onChange={(e) => set("details", e.target.value)}
              placeholder="Notas, especificaciones, requisitos del cliente..."
              rows={3}
            />
          </Field>

          <Field label="Datos de la caja">
            <Textarea
              value={form.box_data}
              onChange={(e) => set("box_data", e.target.value)}
              placeholder="Dimensiones, peso, material, etiquetado..."
              rows={2}
            />
          </Field>

          <div className="grid grid-cols-3 gap-3">
            <ImageUpload
              label="Diseño 2D"
              value={form.design_2d_url}
              onChange={(v) => set("design_2d_url", v)}
            />
            <ImageUpload
              label="Diseño 3D"
              value={form.design_3d_url}
              onChange={(v) => set("design_3d_url", v)}
            />
            <ImageUpload
              label="Diseño Caja"
              value={form.design_box_url}
              onChange={(v) => set("design_box_url", v)}
            />
          </div>
        </div>

        <DialogFooter className="border-t border-border px-6 py-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {order ? "Guardar cambios" : "Crear pedido"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Field({
  label,
  required,
  className,
  children,
}: {
  label: string
  required?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className || ''}`}>
      <Label className="text-sm">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      {children}
    </div>
  )
}




