"use client"

import { useRef, useState } from "react"
import { Loader2, Upload, ExternalLink, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { uploadFileToDrive, extractFolderIdFromUrl } from "@/lib/google-drive"

interface DriveDesignUploadProps {
  label: string
  value: string | null
  validated: boolean
  folderUrl: string | null
  onChange: (url: string | null) => void
  onValidateChange: (validated: boolean) => void
}

export function DriveDesignUpload({ 
  label, 
  value, 
  validated,
  folderUrl,
  onChange,
  onValidateChange 
}: DriveDesignUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  async function handleFile(file: File) {
    if (!folderUrl) {
      toast.error("No hay carpeta de Drive asignada a este pedido")
      return
    }

    const folderId = extractFolderIdFromUrl(folderUrl)
    if (!folderId) {
      toast.error("URL de carpeta de Drive inválida")
      return
    }

    setUploading(true)
    setProgress(0)

    try {
      const result = await uploadFileToDrive(file, folderId, (p) => {
        setProgress(Math.round(p))
      })
      
      onChange(result.url)
      toast.success("Archivo subido a Drive correctamente")
    } catch (err: any) {
      console.error("Error uploading to Drive:", err)
      toast.error(err.message || "Error al subir archivo a Drive")
    } finally {
      setUploading(false)
      setProgress(0)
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
        accept="image/*,video/*,.pdf,.stl,.obj,.blend"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
          e.target.value = ""
        }}
      />
      
      <div className={cn(
        "relative flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-4 transition-colors",
        validated ? "border-positive/50 bg-positive/5" : "border-border bg-muted/40",
        uploading && "pointer-events-none opacity-60"
      )}>
        {uploading ? (
          <>
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground">Subiendo a Drive...</p>
            <Progress value={progress} className="w-full" />
            <p className="text-xs font-medium">{progress}%</p>
          </>
        ) : value ? (
          <>
            {validated && (
              <div className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-positive text-white shadow-lg">
                <Check className="h-4 w-4" />
              </div>
            )}
            <ExternalLink className="h-8 w-8 text-primary" />
            <p className="text-xs text-center text-muted-foreground">Archivo en Drive</p>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => window.open(value, "_blank")}
              >
                Abrir
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => inputRef.current?.click()}
              >
                Cambiar
              </Button>
            </div>
          </>
        ) : (
          <>
            <Upload className="h-8 w-8 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">
              {folderUrl ? "Arrastra o haz clic para subir" : "Sin carpeta asignada"}
            </p>
            {folderUrl && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => inputRef.current?.click()}
              >
                Seleccionar archivo
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
