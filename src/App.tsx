import { useState } from "react";
import { createInitialState, tripLength, getDriver, type StoreState } from "./store";
import { Registry } from "./components/Registry";
import { CarForm } from "./components/CarForm";
import { CAR_STATE_LABEL } from "./types";

export function App() {
  const [state, setState] = useState<StoreState>(createInitialState);
  const [formOpen, setFormOpen] = useState(false);
  const [historyCarId, setHistoryCarId] = useState<string | null>(null);

  const historyCar = historyCarId
    ? state.cars.find((c) => c.id === historyCarId) ?? null
    : null;

  return (
    <div className="app">
      <header>
        <h1>Автопарк — MVP</h1>
        <button onClick={() => setFormOpen(true)}>Добавить автомобиль</button>
      </header>

      <Registry state={state} onApply={setState} />

      {formOpen && (
        <CarForm state={state} onApply={setState} onClose={() => setFormOpen(false)} />
      )}

      <section className="history">
        <h2>История</h2>
        <select
          value={historyCarId ?? ""}
          onChange={(e) => setHistoryCarId(e.target.value || null)}
        >
          <option value="">Выберите автомобиль</option>
          {state.cars.map((c) => (
            <option key={c.id} value={c.id}>{c.plate} — {c.model}</option>
          ))}
        </select>

        {historyCar && (
          <div>
            <h3>{historyCar.plate} · {CAR_STATE_LABEL[historyCar.state]}</h3>
            <h4>Поездки</h4>
            <ul>
              {state.trips
                .filter((t) => t.carId === historyCar.id)
                .map((t) => {
                  const driver = getDriver(state, t.driverId);
                  return (
                    <li key={t.id}>
                      {driver?.fullName ?? t.driverId} · {new Date(t.issuedAt).toLocaleString("ru-RU")}
                      {t.returnedAt
                        ? ` → ${new Date(t.returnedAt).toLocaleString("ru-RU")} · ${tripLength(t)} км`
                        : " (открыта)"}
                    </li>
                  );
                })}
            </ul>
            <h4>История состояний</h4>
            <ul>
              {state.history
                .filter((h) => h.carId === historyCar.id)
                .map((h) => (
                  <li key={h.id}>
                    {h.prevState ? CAR_STATE_LABEL[h.prevState] : "—"} → {CAR_STATE_LABEL[h.newState]}
                    {" · "}{new Date(h.at).toLocaleString("ru-RU")}
                    {h.comment ? ` · ${h.comment}` : ""}
                  </li>
                ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}