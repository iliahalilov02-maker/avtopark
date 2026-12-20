export type CarState = "free" | "issued" | "maintenance" | "unavailable";

export interface Car {
  id: string;
  plate: string;
  plateNorm: string;
  model: string;
  city: string;
  state: CarState;
  odometer: number;
  currentDriverId: string | null;
}

export interface Driver {
  id: string;
  fullName: string;
  position: string;
}

export interface Trip {
  id: string;
  carId: string;
  driverId: string;
  issuedAt: string;
  returnedAt: string | null;
  odoStart: number;
  odoEnd: number | null;
}

export interface HistoryItem {
  id: string;
  carId: string;
  prevState: CarState | null;
  newState: CarState;
  author: string;
  at: string;
  comment?: string;
  tripId?: string;
}

export const CAR_STATE_LABEL: Record<CarState, string> = {
  free: "Свободен",
  issued: "Выдан",
  maintenance: "На обслуживании",
  unavailable: "Недоступен",
};