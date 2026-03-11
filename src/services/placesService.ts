import { GoogleGenAI } from "@google/genai";
import { Venue } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function searchVenues(query: string): Promise<Venue[]> {
  try {
    // Step 1: Find venues using Google Maps grounding
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find late-night work-friendly spaces in Seattle for the query: "${query}". 
      CRITICAL: DO NOT include bars, clubs, or loud music venues (e.g., avoid places like Percy's & Co). 
      ONLY include coffee shops, diners, hotel lobbies, or quiet libraries/study spaces that are open past 10 PM.
      Return a list of these venues. For each venue, provide a name and a custom 1-2 sentence description explaining exactly why it is a good, quiet spot for working late.`,
      config: {
        tools: [{ googleMaps: {} }],
      },
    });

    const text = response.text;
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    const venues: Venue[] = [];
    
    if (chunks) {
      chunks.forEach((chunk: any, index: number) => {
        if (chunk.maps) {
          // Try to find a description in the text that matches this venue name
          const venueName = chunk.maps.title || "";
          // Create a stable ID based on the name to ensure "Saved" works across searches
          const stableId = `venue-${venueName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
          let customDescription = "A quiet, productive space for late-night work in Seattle.";
          
          // Simple heuristic to find the description in the generated text
          if (text) {
            const lines = text.split('\n');
            for (let i = 0; i < lines.length; i++) {
              if (lines[i].toLowerCase().includes(venueName.toLowerCase())) {
                // If the next line or the current line has a description-like sentence
                const potentialDesc = lines[i].split(':').pop()?.trim() || lines[i+1]?.trim();
                if (potentialDesc && potentialDesc.length > 20) {
                  customDescription = potentialDesc;
                  break;
                }
              }
            }
          }

          venues.push({
            id: stableId,
            name: venueName || "Unknown Venue",
            address: "Seattle, WA", 
            type: venueName.toLowerCase().includes('coffee') ? 'coffee' : 
                  venueName.toLowerCase().includes('diner') ? 'diner' : 
                  venueName.toLowerCase().includes('hotel') ? 'hotel' : 'other',
            mapsUrl: chunk.maps.uri,
            description: customDescription,
          });
        }
      });
    }

    // Filter out anything that might still be a bar based on name
    const filteredVenues = venues.filter(v => 
      !v.name.toLowerCase().includes('bar') && 
      !v.name.toLowerCase().includes('tavern') &&
      !v.name.toLowerCase().includes('pub') &&
      !v.name.toLowerCase().includes('cocktail')
    );

    // Deduplicate by ID to prevent React key errors
    const uniqueVenues = Array.from(new Map(filteredVenues.map(v => [v.id, v])).values());

    if (uniqueVenues.length === 0) {
      return getCuratedSeattleVenues().filter(v => 
        v.name.toLowerCase().includes(query.toLowerCase()) || 
        v.description?.toLowerCase().includes(query.toLowerCase())
      );
    }

    return uniqueVenues;
  } catch (error) {
    console.error("Error searching venues:", error);
    return getCuratedSeattleVenues();
  }
}

export function getCuratedSeattleVenues(): Venue[] {
  return [
    {
      id: 'venue-bauhaus-strong-coffee',
      name: 'Bauhaus Strong Coffee',
      address: '2001 6th Ave, Seattle, WA 98121',
      rating: 4.5,
      description: 'Classic Seattle coffee house with a great atmosphere and plenty of seating. Open until 10 PM or later most nights.',
      hours: '7 AM - 10 PM',
      type: 'coffee',
      imageUrl: 'https://picsum.photos/seed/bauhaus/800/600',
      coordinates: { lat: 47.6141, lng: -122.3375 }
    },
    {
      id: 'venue-lost-lake-cafe-lounge',
      name: 'Lost Lake Cafe & Lounge',
      address: '1505 10th Ave, Seattle, WA 98122',
      rating: 4.2,
      description: 'Retro diner in Capitol Hill. Open 24/7. Can get busy, but great for late-night fuel and booth-working.',
      hours: 'Open 24 Hours',
      type: 'diner',
      imageUrl: 'https://picsum.photos/seed/lostlake/800/600',
      coordinates: { lat: 47.6148, lng: -122.3194 }
    },
    {
      id: 'venue-the-fairmont-olympic-hotel-lobby',
      name: 'The Fairmont Olympic Hotel Lobby',
      address: '411 University St, Seattle, WA 98101',
      rating: 4.8,
      description: 'Grand, quiet, and sophisticated. The lobby lounge is perfect for a quiet evening of work in a luxurious setting.',
      hours: 'Open 24 Hours (Lobby)',
      type: 'hotel',
      imageUrl: 'https://picsum.photos/seed/fairmont/800/600',
      coordinates: { lat: 47.6078, lng: -122.3344 }
    },
    {
      id: 'venue-uptown-espresso',
      name: 'Uptown Espresso',
      address: '2504 4th Ave, Seattle, WA 98121',
      rating: 4.3,
      description: 'The "Home of the Velvet Foam". Spacious with a classic feel, often open until 10 PM.',
      hours: '6 AM - 10 PM',
      type: 'coffee',
      imageUrl: 'https://picsum.photos/seed/uptown/800/600',
      coordinates: { lat: 47.6167, lng: -122.3456 }
    },
    {
      id: 'venue-5-point-cafe',
      name: '5 Point Cafe',
      address: '415 Cedar St, Seattle, WA 98121',
      rating: 4.0,
      description: 'Legendary 24-hour diner. Gritty but reliable for a late-night booth and coffee.',
      hours: 'Open 24 Hours',
      type: 'diner',
      imageUrl: 'https://picsum.photos/seed/5point/800/600',
      coordinates: { lat: 47.6178, lng: -122.3450 }
    }
  ];
}
