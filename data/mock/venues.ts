import type { Venue } from '@/types';

export const VENUES: Record<string, Venue> = {
  metlife: { id: 'metlife', name: 'MetLife Stadium', city: 'East Rutherford', country: 'USA', capacity: 82500 },
  azteca: { id: 'azteca', name: 'Estadio Azteca', city: 'Mexico City', country: 'MEX', capacity: 87523 },
  bmo: { id: 'bmo', name: 'BMO Field', city: 'Toronto', country: 'CAN', capacity: 45736 },
  sofi: { id: 'sofi', name: 'SoFi Stadium', city: 'Los Angeles', country: 'USA', capacity: 70240 },
  att: { id: 'att', name: 'AT&T Stadium', city: 'Arlington', country: 'USA', capacity: 80000 },
};

export function getVenue(id: string): Venue {
  return VENUES[id] ?? { id, name: id, city: 'TBD', country: 'USA' };
}
