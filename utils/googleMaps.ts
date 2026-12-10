/// <reference types="@types/google.maps" />
import { useRuntimeConfig } from '#imports'
import { createScriptElement } from './csp'

let googleMapsPromise: Promise<void> | null = null

export const loadGoogleMapsScript = (): Promise<void> => {
  if (googleMapsPromise) {
    return googleMapsPromise
  }

  const config = useRuntimeConfig()
  const apiKey = config.public.googleMapsApiKey

  if (!apiKey) {
    throw new Error('Google Maps API key is not configured')
  }

  googleMapsPromise = new Promise((resolve, reject) => {
    const callbackName = `googleMapsCallback_${Date.now()}`
    window[callbackName] = () => {
      resolve()
      delete window[callbackName]
    }

    const script = createScriptElement(
      `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&callback=${callbackName}&loading=async`,
      {
        async: true,
        defer: true,
        onerror: () => reject(new Error('Failed to load Google Maps script')),
      },
    )
    document.head.appendChild(script)
  })

  return googleMapsPromise
}
