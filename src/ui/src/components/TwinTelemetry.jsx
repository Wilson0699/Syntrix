import { useEffect, useState } from "react";
import { getTelemetry, getEvents } from "../services/twin";

export default function TwinTelemetry({ assetId }) {
  const [telemetry, setTelemetry] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    getTelemetry(assetId).then(setTelemetry);
    getEvents(assetId).then(setEvents);
  }, [assetId]);

  return (
    <div className="twin-telemetry">
      <h3>Telemetry</h3>
      <pre>{JSON.stringify(telemetry.slice(0, 50), null, 2)}</pre>

      <h3>Events</h3>
      <ul>
        {events.map(e => (
          <li key={e.id}>
            {e.ts} — {e.type} ({e.severity}) — {e.message}
          </li>
        ))}
      </ul>
    </div>
  );
}