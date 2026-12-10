export type SearchDestinationType = 'city' | 'region' | 'landmark' | 'unknown'

export interface SearchDestination {
  id: string
  label: string
  type: SearchDestinationType
  countryCode?: string
  source: 'google' | 'internal' | 'freeform'
  googlePlaceId?: string
  latLng?: { lat: number; lng: number }
  viewport?: {
    ne: { lat: number; lng: number }
    sw: { lat: number; lng: number }
  }
}

const CITY_TYPES = new Set([
  'locality',
  'postal_town',
  'sublocality',
  'sublocality_level_1',
  'neighborhood',
])
const LANDMARK_TYPES = new Set([
  'tourist_attraction',
  'point_of_interest',
  'landmark',
  'premise',
  'subpremise',
])
const REGION_TYPES = new Set([
  'administrative_area_level_1',
  'administrative_area_level_2',
  'administrative_area_level_3',
  'administrative_area_level_4',
  'administrative_area_level_5',
  'administrative_area_level_6',
  'administrative_area_level_7',
  'country',
  'colloquial_area',
  'natural_feature',
  'park',
  'national_park',
])

export function coarseDestinationType(types?: string[] | null): SearchDestinationType {
  const list = types ?? []
  if (list.some((t) => CITY_TYPES.has(t))) return 'city'
  if (list.some((t) => LANDMARK_TYPES.has(t))) return 'landmark'
  if (list.some((t) => REGION_TYPES.has(t))) return 'region'
  return 'unknown'
}

const DESTINATION_TYPES = new Set([
  ...CITY_TYPES,
  ...REGION_TYPES,
  'tourist_attraction',
  'landmark',
  'amusement_park',
  'ski_resort',
  'zoo',
  'aquarium',
])

export function isDestinationPlace(types?: string[] | null): boolean {
  const list = types ?? []
  return list.some((t) => DESTINATION_TYPES.has(t))
}
