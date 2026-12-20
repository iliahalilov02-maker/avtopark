import { useMemo, useState } from "react";
import { CAR_STATE_LABEL, type Car } from "../types";
import { normalizePlate } from "../normalize";
import { getDriver, tripLength, type StoreState } from "../store";
import { IssueModal } from "./IssueModal";
import { ReturnModal } from "./ReturnModal";
import { ReleaseModal } from "./ReleaseModal";

interface Props {
  state: StoreState;
  onApply: (next: StoreState) => void;
}

export function Registry({ state, onApply }: Props) {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [carState, setCarState] = useState("");
  const [active, setActive] = useState<
    | { kind: "issue"; carId: string }
    | { kind: "return"; tripId: string }
    | { kind: "release"; carId: string }
    | null
  >(null);

  const cities = useMemo(
    () => Array.from(new Set(state.cars.map((c) => c.city))).sort(),
    [state.cars],
  );

  const cars = useMemo(() => {
    const q = query.trim() ? normalizePlate(query) : "";
    return state.cars.filter((c) => {
      if (q && !c.plateNorm.includes(q)) return false;
      if (city && c.city !== city) return false;
      if (carState && c.state !== carState) return false;
      return true;
    });
  }, [state.cars, query, city, carState]);

  function openTripFor(carId: string) {
    return state.trips.find((t) => t.carId === carId && !t.returnedAt) ?? null;
  }

  return (
    <div>
      <div className="filters">
        <input placeholder="Поиск по госномеру" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">Все города</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={carState} onChange={(e) => setCarState(e.target.value)}>
          <option value="">Все состояния</option>
          {(Object.keys(CAR_STATE_LABEL) as Car["state"][]).map((s) => (
            <option key={s} value={s}>{CAR_STATE_LABEL[s]}</option>
          ))}
        </select>
      </div>

      <table>
        <thead>
          <tr>
            <th>Госномер</th>
            <th>Модель</th>
            <th>Город</th>
            <th>Состояние</th>
            <th>Пробег, км</th>
            <th>Водитель</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {cars.map((car) => {
            const driver = getDriver(state, car.currentDriverId);
            const trip = openTripFor(car.id);
            return (
              <tr key={car.id}>
                <td><strong>{car.plate}</strong></td>
                <td>{car.model}</td>
                <td>{car.city}</td>
                <td>{CAR_STATE_LABEL[car.state]}</td>
                <td>{car.odometer.toLocaleString("ru-RU")}</td>
                <td>{driver ? driver.fullName : "—"}</td>
                <td>
                  {car.state === "free" && (
                    <button onClick={() => setActive({ kind: "issue", carId: car.id })}>Выдать</button>
                  )}
                  {car.state === "issued" && trip && (
                    <button onClick={() => setActive({ kind: "return", tripId: trip.id })}>Вернуть</button>
                  )}
                  {car.state === "maintenance" && (
                    <button onClick={() => setActive({ kind: "release", carId: car.id })}>Вернуть в доступные</button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {active?.kind === "issue" && (
        <IssueModal
          state={state} carId={active.carId}
          onApply={onApply} onClose={() => setActive(null)}
        />
      )}
      {active?.kind === "return" && (
        <ReturnModal
          state={state} tripId={active.tripId}
          onApply={onApply} onClose={() => setActive(null)}
        />
      )}
      {active?.kind === "release" && (
        <ReleaseModal
          state={state} carId={active.carId}
          onApply={onApply} onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}