// Google Drive API configuration and utilities

declare global {
  interface Window {
    gapi: any
    google: any
  }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''
const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_API_KEY || ''
const SCOPES = 'https://www.googleapis.com/auth/drive.file'

// Limpiar tokens (útil para debugging)
export function clearTokens() {
  cachedAccessToken = null
  tokenExpiryTime = null
  if (typeof window !== 'undefined' && window.gapi?.client) {
    window.gapi.client.setToken(null)
  }
}

let tokenClient: any = null
let gapiInited = false
let gisInited = false
let cachedAccessToken: string | null = null
let tokenExpiryTime: number | null = null

// Initialize GAPI (Google API Platform Library)
export async function initGapi() {
  if (gapiInited) return

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://apis.google.com/js/api.js'
    script.async = true
    script.defer = true
    script.onload = () => {
      window.gapi.load('client', async () => {
        try {
          await window.gapi.client.init({
            apiKey: API_KEY,
            discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
          })
          gapiInited = true
          resolve()
        } catch (err) {
          reject(err)
        }
      })
    }
    script.onerror = reject
    document.body.appendChild(script)
  })
}

// Initialize GIS (Google Identity Services)
export async function initGis() {
  if (gisInited) return

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => {
      tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: '', // defined at request time
      })
      gisInited = true
      resolve()
    }
    script.onerror = reject
    document.body.appendChild(script)
  })
}

// Request access token
function getAccessToken(): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      // Si tenemos un token cacheado y no ha expirado, usarlo
      if (cachedAccessToken && tokenExpiryTime && Date.now() < tokenExpiryTime) {
        resolve(cachedAccessToken)
        return
      }

      // Verificar si ya hay un token en gapi
      const existingToken = window.gapi.client.getToken()
      if (existingToken && existingToken.access_token) {
        cachedAccessToken = existingToken.access_token
        // Los tokens de Google suelen durar 3600 segundos (1 hora)
        tokenExpiryTime = Date.now() + (3600 * 1000) - (5 * 60 * 1000) // Restar 5 minutos de margen
        resolve(existingToken.access_token)
        return
      }

      tokenClient.callback = (response: any) => {
        if (response.error) {
          reject(response)
          return
        }
        
        // Cachear el token
        cachedAccessToken = response.access_token
        tokenExpiryTime = Date.now() + (3600 * 1000) - (5 * 60 * 1000)
        
        // Guardar en gapi para reutilizar
        window.gapi.client.setToken({
          access_token: response.access_token
        })
        
        resolve(response.access_token)
      }

      // Siempre usar prompt: '' para no forzar el consentimiento cada vez
      tokenClient.requestAccessToken({ prompt: '' })
    } catch (err) {
      reject(err)
    }
  })
}

// Upload file to Google Drive
export async function uploadFileToDrive(
  file: File,
  folderId: string,
  onProgress?: (progress: number) => void
): Promise<{ id: string; url: string }> {
  await initGapi()
  await initGis()

  // Get access token
  const accessToken = await getAccessToken()

  // Create metadata
  const metadata = {
    name: file.name,
    mimeType: file.type,
    parents: [folderId],
  }

  // Create form data
  const form = new FormData()
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }))
  form.append('file', file)

  // Upload with progress
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        const progress = (e.loaded / e.total) * 100
        onProgress(progress)
      }
    })

    xhr.addEventListener('load', async () => {
      if (xhr.status === 200) {
        const response = JSON.parse(xhr.responseText)
        const fileId = response.id
        
        // Hacer el archivo público para que se pueda ver como thumbnail
        try {
          await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              role: 'reader',
              type: 'anyone',
            })
          })
        } catch (err) {
          console.warn('No se pudo hacer el archivo p\u00fablico:', err)
        }
        
        const url = `https://drive.google.com/file/d/${fileId}/view`
        resolve({ id: fileId, url })
      } else {
        reject(new Error(`Upload failed: ${xhr.statusText}`))
      }
    })

    xhr.addEventListener('error', () => {
      reject(new Error('Upload failed'))
    })

    xhr.open('POST', 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart')
    xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`)
    xhr.send(form)
  })
}

// Extract folder ID from Google Drive URL
export function extractFolderIdFromUrl(url: string): string | null {
  const match = url.match(/folders\/([a-zA-Z0-9_-]+)/)
  return match ? match[1] : null
}

// Convert Drive URL to direct image URL
export function getDriveImageUrl(url: string): string {
  // Si ya es una URL directa, devolverla
  if (url.includes('uc?id=') || url.includes('thumbnail')) {
    return url
  }
  
  // Extraer el ID del archivo de diferentes formatos de URL
  let fileId: string | null = null
  
  // Formato: https://drive.google.com/file/d/FILE_ID/view
  const viewMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)
  if (viewMatch) {
    fileId = viewMatch[1]
  }
  
  // Formato: https://drive.google.com/open?id=FILE_ID
  const openMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/)
  if (openMatch) {
    fileId = openMatch[1]
  }
  
  // Si encontramos el ID, devolver URL directa de thumbnail
  if (fileId) {
    return `https://drive.google.com/thumbnail?id=${fileId}&sz=w400`
  }
  
  // Si no se pudo convertir, devolver la URL original
  return url
}
