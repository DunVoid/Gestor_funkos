import { createClient } from "@/lib/supabase/server"
import { Dashboard } from "@/components/dashboard"
import type { Order } from "@/lib/orders"

export const dynamic = "force-dynamic"

export default async function Page() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })

  return <Dashboard initialOrders={(data as Order[]) ?? []} />
}
