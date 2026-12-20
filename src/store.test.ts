import { describe, expect, it } from "vitest";
import {
  createInitialState, registerCar, issueCar, returnCar,
  releaseFromMaintenance, DomainError, tripLength,
} from "./store";

describe("П-01…П-04", () => {
  it("П-01: выдача с 12 000 км — авто уходит из свободных", () => {
    let s = createInitialState();
    const r = registerCar(s, { plate: "А123ВС77", model: "Lada", city: "Москва", odometer: 12000 });
    s = r.state;
    const issued = issueCar(s, {
      carId: r.car.id,
      driverId: "emp-1",
      issuedAt: new Date().toISOString(),
    });
    s = issued.state;
    const car = s.cars.find((c) => c.id === r.car.id)!;
    expect(car.state).toBe("issued");
    expect(car.currentDriverId).toBe("emp-1");
    expect(s.cars.filter((c) => c.state === "free").length).toBe(0);
  });

  it("П-02: возврат с 12 045 км — пробег 12 045, длина 45", () => {
    let s = createInitialState();
    const r = registerCar(s, { plate: "А123ВС77", model: "Lada", city: "Москва", odometer: 12000 });
    s = r.state;
    const issued = issueCar(s, {
      carId: r.car.id, driverId: "emp-1", issuedAt: "2026-12-20T10:00:00.000Z",
    });
    s = issued.state;
    const returned = returnCar(s, {
      tripId: issued.trip.id,
      returnedAt: "2026-12-20T11:00:00.000Z",
      odoEnd: 12045,
      newState: "free",
    });
    s = returned.state;
    const car = s.cars.find((c) => c.id === r.car.id)!;
    expect(car.odometer).toBe(12045);
    expect(tripLength(returned.trip)).toBe(45);
  });

  it("П-03: меньший одометр или время раньше выдачи — поездка открыта", () => {
    let s = createInitialState();
    const r = registerCar(s, { plate: "А123ВС77", model: "Lada", city: "Москва", odometer: 12000 });
    s = r.state;
    const issued = issueCar(s, {
      carId: r.car.id, driverId: "emp-1", issuedAt: "2026-12-20T10:00:00.000Z",
    });
    s = issued.state;

    expect(() =>
      returnCar(s, {
        tripId: issued.trip.id,
        returnedAt: "2026-12-20T11:00:00.000Z",
        odoEnd: 11999,
        newState: "free",
      }),
    ).toThrow(DomainError);

    expect(() =>
      returnCar(s, {
        tripId: issued.trip.id,
        returnedAt: "2026-12-20T09:00:00.000Z",
        odoEnd: 12010,
        newState: "free",
      }),
    ).toThrow(DomainError);

    const trip = s.trips.find((t) => t.id === issued.trip.id)!;
    expect(trip.returnedAt).toBeNull();
  });

  it("П-04: обслуживание — выдача недоступна до ручного возврата", () => {
    let s = createInitialState();
    const r = registerCar(s, { plate: "А123ВС77", model: "Lada", city: "Москва", odometer: 12000 });
    s = r.state;
    const issued = issueCar(s, {
      carId: r.car.id, driverId: "emp-1", issuedAt: "2026-12-20T10:00:00.000Z",
    });
    s = issued.state;
    const returned = returnCar(s, {
      tripId: issued.trip.id,
      returnedAt: "2026-12-20T11:00:00.000Z",
      odoEnd: 12045,
      newState: "maintenance",
    });
    s = returned.state;

    expect(() =>
      issueCar(s, { carId: r.car.id, driverId: "emp-2", issuedAt: "2026-12-20T12:00:00.000Z" }),
    ).toThrow(DomainError);

    const released = releaseFromMaintenance(s, { carId: r.car.id, comment: "ТО выполнено" });
    s = released.state;
    expect(released.car.state).toBe("free");

    const again = issueCar(s, {
      carId: r.car.id, driverId: "emp-2", issuedAt: "2026-12-20T12:30:00.000Z",
    });
    expect(again.trip.driverId).toBe("emp-2");
  });

  it("Дубль госномера после нормализации (латиница/кириллица, пробелы)", () => {
    let s = createInitialState();
    const r = registerCar(s, { plate: "А123ВС77", model: "Lada", city: "Москва", odometer: 1000 });
    s = r.state;
    expect(() =>
      registerCar(s, { plate: "a 123 bc 77", model: "Kia", city: "Москва", odometer: 500 }),
    ).toThrow(DomainError);
  });
});