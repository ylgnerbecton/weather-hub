export interface ILocationCandidate {
  id: string;
  name: string;
  state: string | null;
  country: string;
  lat: number;
  lon: number;
  label: string;
}

export interface ILocationsResponse {
  items: ILocationCandidate[];
}
