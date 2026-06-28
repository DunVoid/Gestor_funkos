"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { Loader2, Upload, X, Check } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface DesignUploadProps {
  label: string
  value: string | null
  validated: boolean
  onChange: (url: string | null) => void
  onValidateChange: (validated: boolean) => void
}

export function DesignUpload({ 
  label, 
  value, 
  validated,
  onChange,
  onValidateChange 
}: DesignUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("El archivo debe ser una imagen")
      return
    }
    setUploading(true)
    try {
      const supabase = createClient()
      const ext = file.name.split(".").pop()
      const path = `${crypto.randomUUID()}.${ext}`
      const { error } = await supabase.storage
        .from("designs")
        .upload(path, file, { upsert: true })
      if (error) throw error
      const { data } = supabase.storage.from("designs").getPublicUrl(path)
      onChange(data.publicUrl)
      toast.success("Archivo subido (recuerda moverlo a Drive)")
    } catch (err) {
      console.log("[v0] upload error:", err)
      toast.error("No se pudo subir la imagen")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <label className="flex cursor-pointer items-center gap-1.5">
          <Checkbox 
            checked={validated}
            onCheckedChange={(checked) => onValidateChange(checked === true)}
            className={cn(
              "h-4 w-4",
              validated && "border-positive bg-positive data-[state=checked]:bg-positive"
            )}
          />
          <span className={cn(
            "text-xs",
            validated ? "font-medium text-positive" : "text-muted-foreground"
          )}>
            {validated ? "Validado" : "Validar"}
          </span>
        </label>
      </div>
      
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
          e.target.value = ""
        }}
      />
      
      {value ? (
        <div className={cn(
          "group relative aspect-square w-full overflow-hidden rounded-lg border bg-muted",
          validated ? "border-positive/50 ring-2 ring-positive/20" : "border-border"
        )}>
          <Image
            src={value || "/placeholder.svg"}
            alt={label}
            fill
            sizes="200px"
            className="object-cover"
          />
          {validated && (
            <div className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-positive text-white shadow-lg">
              <Check className="h-4 w-4" />
            </div>
          )}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-background/70 text-foreground opacity-0 backdrop-blur transition-opacity group-hover:opacity-100"
            aria-label={`Cambiar ${label}`}
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Upload className="h-5 w-5" />
            )}
            <span className="text-xs">{uploading ? "Subiendo..." : "Cambiar"}</span>
          </button>
          <button
            type="button"
            onClick={() => onChange(null)}
            disabled={uploading}
            className="absolute left-1.5 top-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-md bg-background/80 text-foreground opacity-0 backdrop-blur transition-opacity group-hover:opacity-100"
            aria-label={`Eliminar ${label}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={cn(
            "flex aspect-square h-auto w-full flex-col items-center justify-center gap-2 border-dashed text-muted-foreground hover:bg-muted",
            validated ? "border-positive/50 bg-positive/5" : "bg-muted/40"
          )}
        >
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Upload className="h-5 w-5" />
          )}
          <span className="text-xs">{uploading ? "Subiendo..." : "Subir"}</span>
        </Button>
      )}
    </div>
  )
}
