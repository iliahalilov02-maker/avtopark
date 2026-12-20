import type { Car, CarState, Driver, HistoryItem, Trip } from "./types";
import { normalizePlate } from "./normalize";

export interface StoreState {
  cars: Car[];
  trips: Trip[];
  history: HistoryItem[];
  drivers: Driver[];
  seq: number;
}

export function createInitialState(): StoreState {
  return {
    cars: [],
    trips: [],
    history: [],
    drivers: [
      { id: "emp-1", fullName: "Иван Петров", position: "Водитель" },
      { id: "emp-2", fullName: "Мария Сидорова", position: "Менеджер" },
      { id: "emp-3", fullName: "Алексей Кузнецов", position: "Курьер" },
    ],
    seq: 1,
  };
}

export class DomainError extends Error {}

function nextId(s: StoreState, prefix: string) {
  return `${prefix}-${s.seq++}`;
}

function nowIso() {
  return new Date().toISOString();
}

export function registerCar(
  s: StoreState,
  input: { plate: string; model: string; city: string; odometer: number },
): { state: StoreState; car: Car } {
  const plateNorm = normalizePlate(input.plate);
  if (s.cars.some((c) => c.plateNorm === plateNorm)) {
    throw new DomainError("Автомобиль с таким госномером уже существует");
  }
  if (input.odometer < 0 || !Number.isInteger(input.odometer)) {
    throw new DomainError("Пробег должен быть целым неотрицательным числом");
  }
  const id = nextId(s, "car");
  const car: Car = {
    id,
    plate: input.plate,
    plateNorm,
    model: input.model,
    city: input.city,
    state: "free",
    odometer: input.odometer,
    currentDriverId: null,
  };
  const history: HistoryItem = {
    id: nextId(s, "hist"),
    carId: id,
    prevState: null,
    newState: "free",
    author: "coordinator",
    at: nowIso(),
    comment: "Регистрация",
  };
  return {
    state: { ...s, cars: [...s.cars, car], history: [...s.history, history] },
    car,
  };
}

export function issueCar(
  s: StoreState,
  input: { carId: string; driverId: string; issuedAt: string },
): { state: StoreState; trip: Trip } {
  const car = s.cars.find((c) => c.id === input.carId);
  if (!car) throw new DomainError("Автомобиль не найден");
  if (car.state !== "free") throw new DomainError("Автомобиль уже занят или недоступен");
  if (!s.drivers.some((d) => d.id === input.driverId)) {
    throw new DomainError("Водитель не найден в справочнике");
  }

  const trip: Trip = {
    id: nextId(s, "trip"),
    carId: car.id,
    driverId: input.driverId,
    issuedAt: input.issuedAt,
    returnedAt: null,
    odoStart: car.odometer,
    odoEnd: null,
  };

  const nextCars = s.cars.map((c) =>
    c.id === car.id ? { ...c, state: "issued" as CarState, currentDriverId: input.driverId } : c,
  );
  const history: HistoryItem = {
    id: nextId(s, "hist"),
    carId: car.id,
    prevState: "free",
    newState: "issued",
    author: "coordinator",
    at: nowIso(),
    tripId: trip.id,
  };
  return {
    state: { ...s, cars: nextCars, trips: [...s.trips, trip], history: [...s.history, history] },
    trip,
  };
}

export function returnCar(
  s: StoreState,
  input: {
    tripId: string;
    returnedAt: string;
    odoEnd: number;
    newState: "free" | "maintenance";
    comment?: string;
  },
): { state: StoreState; trip: Trip } {
  const trip = s.trips.find((t) => t.id === input.tripId);
  if (!trip) throw new DomainError("Поездка не найдена");
  if (trip.returnedAt) throw new DomainError("Поездка уже закрыта");
  if (input.returnedAt < trip.issuedAt) {
    throw new DomainError("Время возврата раньше времени выдачи");
  }
  if (input.odoEnd < trip.odoStart) {
    throw new DomainError("Конечный пробег меньше начального");
  }
  if (!Number.isInteger(input.odoEnd) || input.odoEnd < 0) {
    throw new DomainError("Пробег должен быть целым неотрицательным числом");
  }

  const nextTrips = s.trips.map((t) =>
    t.id === trip.id ? { ...t, returnedAt: input.returnedAt, odoEnd: input.odoEnd } : t,
  );
  const nextCars = s.cars.map((c) =>
    c.id === trip.carId
      ? { ...c, odometer: input.odoEnd, state: input.newState, currentDriverId: null }
      : c,
  );
  const history: HistoryItem = {
    id: nextId(s, "hist"),
    carId: trip.carId,
    prevState: "issued",
    newState: input.newState,
    author: "coordinator",
    at: nowIso(),
    comment: input.comment,
    tripId: trip.id,
  };
  return {
    state: { ...s, cars: nextCars, trips: nextTrips, history: [...s.history, history] },
    trip: nextTrips.find((t) => t.id === trip.id)!,
  };
}

export function releaseFromMaintenance(
  s: StoreState,
  input: { carId: string; comment: string },
): { state: StoreState; car: Car } {
  const car = s.cars.find((c) => c.id === input.carId);
  if (!car) throw new DomainError("Автомобиль не найден");
  if (car.state !== "maintenance") {
    throw new DomainError("Автомобиль не на обслуживании");
  }
  if (!input.comment.trim()) {
    throw new DomainError("Комментарий обязателен");
  }
  const nextCars = s.cars.map((c) =>
    c.id === car.id ? { ...c, state: "free" as CarState } : c,
  );
  const history: HistoryItem = {
    id: nextId(s, "hist"),
    carId: car.id,
    prevState: "maintenance",
    newState: "free",
    author: "coordinator",
    at: nowIso(),
    comment: input.comment,
  };
  return {
    state: { ...s, cars: nextCars, history: [...s.history, history] },
    car: nextCars.find((c) => c.id === car.id)!,
  };
}

export function tripLength(trip: Trip): number | null {
  return trip.odoEnd === null ? null : trip.odoEnd - trip.odoStart;
}

export function getDriver(s: StoreState, id: string | null): Driver | null {
  return s.drivers.find((d) => d.id === id) ?? null;
}