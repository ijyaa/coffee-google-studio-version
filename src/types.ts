export interface Venue {
  id: string;
  name: string;
  address: string;
  rating?: number;
  description?: string;
  hours?: string;
  type: 'coffee' | 'diner' | 'hotel' | 'other';
  imageUrl?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  mapsUrl?: string;
}

export type ViewMode = 'list' | 'map';
export type Page = 'home' | 'search' | 'detail' | 'saved';
