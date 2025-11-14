// Austrian Road Signs Data
// This file contains all Austrian road signs data used throughout the application

export interface RoadSign {
  id: number;
  name: string;
  germanName: string;
  category: string;
  description: string;
  image: string;
  color: string;
}

export const austrianRoadSigns: RoadSign[] = [
  {
    id: 1,
    name: 'Stop',
    germanName: 'Halt',
    category: 'Priority',
    description: 'Stop sign. Driver must stop completely before the stop line or intersection and yield to all traffic.',
    image: '/assets/signs/at/Vorrangzeichen/halt.png',
    color: 'red',
  },
  {
    id: 2,
    name: 'Give way',
    germanName: 'Vorrang geben',
    category: 'Priority',
    description: 'Yield sign. Driver must give priority to traffic on the priority road.',
    image: '/assets/signs/at/Vorrangzeichen/vorrang_geben.png',
    color: 'red',
  },
  {
    id: 3,
    name: 'No entry',
    germanName: 'Einfahrt verboten',
    category: 'Prohibition',
    description: 'Entry prohibited. No vehicles may enter in this direction.',
    image: '/assets/signs/at/Vorschriftszeichenein/einfahrt_verboten.png',
    color: 'red',
  },
  {
    id: 4,
    name: 'Speed limit 30',
    germanName: 'Höchstgeschwindigkeit 30',
    category: 'Prohibition',
    description: 'Maximum speed limit of 30 km/h.',
    image: '/assets/signs/at/Vorschriftszeichen/hochstgeschwindigkeit.png',
    color: 'red',
  },
  {
    id: 5,
    name: 'No parking',
    germanName: 'Parken verboten',
    category: 'Prohibition',
    description: 'Parking is prohibited in this area.',
    image: '/assets/signs/at/Vorschriftszeichen/parken_verboten.png',
    color: 'red',
  },
  {
    id: 6,
    name: 'Priority road',
    germanName: 'Beginn der Vorrangstraße',
    category: 'Priority',
    description: 'Indicates that you are on a priority road. Traffic from side roads must yield.',
    image: '/assets/signs/at/Vorrangzeichen/beginn_der_vorrangstrasse.png',
    color: 'yellow',
  },
  {
    id: 7,
    name: 'End of priority road',
    germanName: 'Ende der Vorrangstraße',
    category: 'Priority',
    description: 'The priority road ends ahead.',
    image: '/assets/signs/at/Vorrangzeichen/ende_der_vorrangstrasse.png',
    color: 'yellow',
  },
  {
    id: 8,
    name: 'Dangerous curve to the right',
    germanName: 'Gefährliche Rechtskurve',
    category: 'Warning',
    description: 'Warning of a dangerous curve to the right.',
    image: '/assets/signs/at/Gefahrenzeichen/gefährliche_rechtskurve.png',
    color: 'yellow',
  },
  {
    id: 9,
    name: 'Roundabout',
    germanName: 'Kreuzung mit Kreisverkehr',
    category: 'Warning',
    description: 'Roundabout ahead. Traffic in the circle has priority.',
    image: '/assets/signs/at/Gefahrenzeichen/kreuzung_mit_kreisverkehr.png',
    color: 'yellow',
  },
  {
    id: 10,
    name: 'Pedestrian crossing',
    germanName: 'Fußgängerübergang',
    category: 'Warning',
    description: 'Warning of a pedestrian crossing ahead.',
    image: '/assets/signs/at/Gefahrenzeichen/fußgängerübergang.png',
    color: 'yellow',
  },
  {
    id: 11,
    name: 'Highway',
    germanName: 'Autobahn',
    category: 'Informative',
    description: 'Beginning of highway (motorway). Minimum speed typically 60 km/h, maximum 130 km/h.',
    image: '/assets/signs/at/Hinweiszeichen/autobahn.png',
    color: 'green',
  },
  {
    id: 12,
    name: 'End of highway',
    germanName: 'Ende der Autobahn',
    category: 'Informative',
    description: 'End of highway.',
    image: '/assets/signs/at/Hinweiszeichen/ende_der_autobahn.png',
    color: 'green',
  },
];

// Helper function to get signs by category
export const getSignsByCategory = (category: string): RoadSign[] => {
  if (category === 'All') {
    return austrianRoadSigns;
  }
  return austrianRoadSigns.filter(sign => sign.category === category);
};

// Get all unique categories
export const getCategories = (): string[] => {
  const categories = austrianRoadSigns.map(sign => sign.category);
  return ['All', ...Array.from(new Set(categories))];
};

// Get total number of signs
export const getTotalSigns = (): number => {
  return austrianRoadSigns.length;
};

// Get sign by ID
export const getSignById = (id: number): RoadSign | undefined => {
  return austrianRoadSigns.find(sign => sign.id === id);
};
