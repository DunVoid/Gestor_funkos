"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import type { OrderStatus } from "@/lib/orders"

export interface OrderInput {
  order_number: string
  customer_name: string
  country: string
  product: string
  details: string
  box_data: string
  design_2d_url: string | null
  design_3d_url: string | null
  design_box_url: string | null
  folder_url?: string | null
  revenue: number
  status: OrderStatus
  deadline: string | null
}

export async function createOrder(input: OrderInput) {
  const supabase = await createClient()
  const { error } = await supabase.from("orders").insert(input)
  if (error) return { error: error.message }
  revalidatePath("/")
  return { error: null }
}

export async function updateOrder(id: string, input: Partial<OrderInput>) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("orders")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/")
  return { error: null }
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/")
  return { error: null }
}

export async function deleteOrder(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("orders").delete().eq("id", id)
  if (error) return { error: error.message }
  revalidatePath("/")
  return { error: null }
}

