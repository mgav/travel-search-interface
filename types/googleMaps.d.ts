/// <reference types="@types/google.maps" />

declare module '@/utils/googleMaps' {
  export function loadGoogleMapsScript(): Promise<void>
}
