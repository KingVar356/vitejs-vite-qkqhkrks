import React, { useMemo, useState } from "react";

/* ------------------ Tiny UI primitives (Card & Badge) ------------------ */
function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`card ${className}`}>{children}</div>;
}
function CardContent({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`card-content ${className}`}>{children}</div>;
}
function Badge({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <span className={`badge ${className}`}>{children}</span>;
}

/* ------------------ Toxic Food Alert (adapted) ------------------ */
type ToxicFood = {
  food_name: string;
  severity_level: "fatal" | "severe" | "moderate" | "moderate_to_severe" | "mild";
  symptoms: string;
  safe_alternatives: string;
};

function ToxicFoodAlert({ foods }: { foods: ToxicFood[] }) {
  const getSeverityClass = (sev: ToxicFood["severity_level"]) => {
    if (sev === "fatal" || sev === "severe") return "badge-danger";
    if (sev === "moderate" || sev === "moderate_to_severe") return "badge-warn";
    return "badge-muted";
  };

  return (
    <Card className="danger-soft">
      <CardContent>
        <div className="row gap">
          <div className="icon danger">⚠️</div>
          <div>
            <h3 className="h3">Toxic Foods Warning</h3>
            <p className="muted">These foods are TOXIC to dogs. Keep them out of reach.</p>
          </div>
        </div>
        <div className="col gap">
          {foods.slice(0, 5).map((f, i) => (
            <div key={i} className="item">
              <div className="row space">
                <h4 className="h4">{f.food_name}</h4>
                <Badge className={getSeverityClass(f.severity_level)}>
                  {f.severity_level.replaceAll("_", " ").toUpperCase()}
                </Badge>
              </div>
              <p className="small muted"><strong>Symptoms:</strong> {f.symptoms}</p>
              <p className="small success"><strong>Safe alternatives:</strong> {f.safe_alternatives}</p>
            </div>
          ))}
        </div>
        <div className="note">
          <p className="small muted">
            <strong>Emergency:</strong> If your dog eats any toxic food, contact your vet immediately.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------ Health Tracker (basic MVP) ------------------ */
type HealthLog = { date: string; weightKg?: number; energy?: "High"|"Normal"|"Low"; notes?: string; };
function HealthTracker() {
  const [logs, setLogs] = useState<HealthLog[]>([]);
  const [form, setForm] = useState<HealthLog>({ date: new Date().toISOString().slice(0,10), energy: "Normal" });

  const avgWeight = useMemo(() => {
    const w = logs.map(l => l.weightKg).filter(Boolean) as number[];
    return w.length ? (w.reduce((a,b)=>a+b,0)/w.length).toFixed(1) : "-";
  }, [logs]);

  return (
    <Card>
      <CardContent>
        <h3 className="h3">Health Tracker</h3>
        <div className="grid2 gap">
          <div className="col gap">
            <label className="label">Date
              <input className="input" type="date" value={form.date}
                onChange={e=>setForm(f=>({...f, date:e.target.value}))}/>
            </label>
            <label className="label">Weight (kg)
              <input className="input" type="number" step="0.1" placeholder="e.g., 15.2"
                onChange={e=>setForm(f=>({...f, weightKg: e.target.value ? Number(e.target.value) : undefined}))}/>
            </label>
            <label className="label">Energy
              <select className="input" value={form.energy}
                onChange={e=>setForm(f=>({...f, energy: e.target.value as HealthLog["energy"]}))}>
                <option>High</option><option>Normal</option><option>Low</option>
              </select>
            </label>
            <label className="label">Notes
              <textarea className="input" rows={3}
                onChange={e=>setForm(f=>({...f, notes:e.target.value}))}/>
            </label>
            <button className="btn" onClick={()=>{ setLogs(l=>[form, ...l]); }}>Add Log</button>
          </div>
          <div className="col gap">
            <div className="stat">Average weight: <strong>{avgWeight} kg</strong></div>
            <ul className="list">
              {logs.map((l, i)=>(
                <li key={i} className="list-item">
                  <div className="row space">
                    <span>{l.date}</span>
                    <Badge className={l.energy==="High"?"badge-good":l.energy==="Low"?"badge-warn":"badge-muted"}>
                      {l.energy}
                    </Badge>
                  </div>
                  <div className="small muted">Wt: {l.weightKg ?? "-"} kg • {l.notes || "—"}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------ Nutrition Planner (simple calculator) ------------------ */
function NutritionPlanner() {
  const [weight, setWeight] = useState<number>(15);
  const [activity, setActivity] = useState<"Low"|"Moderate"|"High">("Moderate");

  // very simple kcal formula: 30*kg + 70 then activity factor
  const RER = 30 * weight + 70;
  const factor = activity === "Low" ? 1.2 : activity === "Moderate" ? 1.6 : 2.0;
  const kcal = Math.round(RER * factor);
  const proteinPct = 24, fatPct = 14, fiberPct = 4;
  const proteinG = Math.round((kcal * (proteinPct/100)) / 4);

  return (
    <Card>
      <CardContent>
        <h3 className="h3">Nutrition Planner</h3>
        <div className="row gap wrap">
          <label className="label">Weight (kg)
            <input className="input" type="number" value={weight} min={2} max={60}
              onChange={e=>setWeight(Number(e.target.value || 0))}/>
          </label>
          <label className="label">Activity
            <select className="input" value={activity} onChange={e=>setActivity(e.target.value as any)}>
              <option>Low</option><option>Moderate</option><option>High</option>
            </select>
          </label>
        </div>
        <div className="grid3 gap mt">
          <div className="metric"><div className="metric-title">Daily Calories</div><div className="metric-value">{kcal} kcal</div></div>
          <div className="metric"><div className="metric-title">Protein Target</div><div className="metric-value">{proteinPct}% (~{proteinG}g)</div></div>
          <div className="metric"><div className="metric-title">Fat / Fiber</div><div className="metric-value">{fatPct}% / {fiberPct}%</div></div>
        </div>
        <p className="small muted mt">
          Tip: Split into 2 meals • Adjust +10% in winter / −5–10% in summer.
        </p>
      </CardContent>
    </Card>
  );
}

/* ------------------ Vaccination Tracker (India 2025) ------------------ */
const PUPPY_SCHEDULE = [
  { age: "6–8 wks", vaccine: "DHP (1st)", note: "Start deworming" },
  { age: "8–10 wks", vaccine: "DHPPiL (2nd)", note: "Add Lepto" },
  { age: "10–12 wks", vaccine: "DHPP (3rd) + optional Bordetella", note: "" },
  { age: "12–14 wks", vaccine: "Rabies + DHPP booster", note: "Mandatory in India" },
  { age: "14–16 wks", vaccine: "Rabies booster", note: "Prefer ≥16 weeks" },
  { age: "6 months", vaccine: "DHPPiL booster", note: "" },
  { age: "12 months", vaccine: "Rabies booster + DHPP annual", note: "Adult schedule next" },
];
const ADULT_SCHEDULE = [
  { freq: "Annual", vaccine: "Leptospirosis + Rabies (1-yr)" },
  { freq: "Every 3 yrs", vaccine: "DHPP (+ Rabies if 3-yr)" },
  { freq: "Lifestyle", vaccine: "Bordetella 6–12 mo, Influenza, Lyme" },
];

function VaccinationTracker() {
  return (
    <Card>
      <CardContent>
        <h3 className="h3">Vaccination Tracker (India 2025)</h3>
        <div className="grid2 gap">
          <div>
            <h4 className="h4">Puppy (6 wks – 1 yr)</h4>
            <ul className="list">
              {PUPPY_SCHEDULE.map((r,i)=>(
                <li key={i} className="list-item">
                  <div className="row space"><strong>{r.age}</strong><Badge className="badge-muted">{r.vaccine}</Badge></div>
                  <div className="small muted">{r.note || "—"}</div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="h4">Adult (1+ yr)</h4>
            <ul className="list">
              {ADULT_SCHEDULE.map((r,i)=>(
                <li key={i} className="list-item">
                  <div className="row space"><strong>{r.freq}</strong><Badge className="badge-muted">{r.vaccine}</Badge></div>
                </li>
              ))}
            </ul>
            <p className="small muted mt">Rabies boosters are typically annual in most Indian states — confirm locally.</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------ Dashboard ------------------ */
function Dashboard() {
  return (
    <Card>
      <CardContent>
        <div className="row space">
          <div>
            <h2 className="h2">PawPal 🐾</h2>
            <p className="muted">Your dog’s health & nutrition, simplified.</p>
          </div>
          <Badge className="badge-good">Free</Badge>
        </div>
        <div className="grid3 gap mt">
          <div className="metric"><div className="metric-title">Today</div><div className="metric-value">Walk, 2 meals</div></div>
          <div className="metric"><div className="metric-title">Next Vaccine</div><div className="metric-value">Rabies in 3d</div></div>
          <div className="metric"><div className="metric-title">Weight</div><div className="metric-value">15.2 kg</div></div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------ Sample toxic foods ------------------ */
const TOXIC_FOODS: ToxicFood[] = [
  { food_name: "Chocolate", severity_level: "fatal", symptoms: "Vomiting, seizures, arrhythmias", safe_alternatives: "Carob treats" },
  { food_name: "Grapes / Raisins", severity_level: "severe", symptoms: "Acute kidney failure", safe_alternatives: "Blueberries" },
  { food_name: "Onion/Garlic", severity_level: "moderate_to_severe", symptoms: "Hemolytic anemia", safe_alternatives: "Pumpkin, carrot" },
  { food_name: "Xylitol (sweetener)", severity_level: "fatal", symptoms: "Hypoglycemia, liver failure", safe_alternatives: "Xylitol-free treats" },
  { food_name: "Macadamia nuts", severity_level: "moderate", symptoms: "Weakness, tremors", safe_alternatives: "Peanut-butter (xylitol-free)" },
];

/* ------------------ App root ------------------ */
export default function App() {
  return (
    <div className="container">
      <Dashboard />
      <div className="grid2 gap mt">
        <HealthTracker />
        <NutritionPlanner />
      </div>
      <div className="grid2 gap mt">
        <VaccinationTracker />
        <ToxicFoodAlert foods={TOXIC_FOODS} />
      </div>
      <footer className="footer small muted mt">
        © {new Date().getFullYear()} PawPal — Not medical advice. Consult your veterinarian.
      </footer>
    </div>
  );
}
