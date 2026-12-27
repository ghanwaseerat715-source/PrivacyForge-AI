
import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

import {
  ShieldCheck,
  LockKeyhole,
  Activity,
  BrainCircuit,
  ChartNoAxesCombined,
  RefreshCw,
  Download,
  FlaskConical
} from 'lucide-react';


const API = 'http://127.0.0.1:8000';

type Dashboard = {
  computations: number;
  successful_computations: number;
  proofs_generated: number;
  verified_proofs: number;
  rejected_proofs: number;
  average_recent_duration_ms: number | null;
  recent_events: {
    kind: string;
    status: string;
    duration_ms: number | null;
    created_at: string;
  }[];
};

const navigation = [
  { id: 'overview', label: 'Overview', Icon: ChartNoAxesCombined },
  { id: 'he', label: 'Homomorphic Lab', Icon: LockKeyhole },
  { id: 'zk', label: 'ZK Verification', Icon: ShieldCheck },
  { id: 'benchmark', label: 'Benchmark Arena', Icon: FlaskConical },
  { id: 'assistant', label: 'AI Assistant', Icon: BrainCircuit }
];

export default function App() {
  const [dash, setDash] = useState<Dashboard | null>(null);
  const [values, setValues] = useState('12, 25, 31, 44');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [question, setQuestion] = useState('Explain CKKS precision');
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [activeNav, setActiveNav] = useState('overview');

  async function refresh() {
    try {
      const r = await fetch(API + '/api/dashboard');

      if (!r.ok) {
        throw new Error('Backend unavailable');
      }

      setDash(await r.json());
      setError('');
    } catch {
      setError('Connect the FastAPI backend to load live metrics.');
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function navigateTo(id: string) {
    setActiveNav(id);

    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  async function runHE() {
    setBusy(true);
    setError('');
    setResult(null);

    try {
      const nums = values.split(',').map(x => Number(x.trim()));

      if (
        nums.length === 0 ||
        nums.some(x => !Number.isFinite(x))
      ) {
        throw new Error('Enter comma-separated numbers.');
      }

      const r = await fetch(API + '/api/he/sum', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ values: nums })
      });

      const data = await r.json();

      if (!r.ok) {
        throw new Error(data.detail || 'Computation failed');
      }

      setResult(data);
      await refresh();
    } catch (e: any) {
      setError(e.message || 'Computation failed.');
    } finally {
      setBusy(false);
    }
  }

  async function ask() {
    try {
      setError('');

      const r = await fetch(API + '/api/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          question,
          experiment: result || {}
        })
      });

      const data = await r.json();

      if (!r.ok) {
        throw new Error(data.detail || 'Assistant request failed');
      }

      setAnswer(data.answer || 'No answer returned.');
    } catch {
      setAnswer('Start the backend to use the local assistant.');
    }
  }

  const chart = (dash?.recent_events || [])
    .slice()
    .reverse()
    .map((e, i) => ({
      run: i + 1,
      ms: e.duration_ms || 0,
      kind: e.kind
    }));

  const pie = [
    {
      name: 'Verified',
      value: dash?.verified_proofs || 0
    },
    {
      name: 'Rejected',
      value: dash?.rejected_proofs || 0
    },
    {
      name: 'Pending/other',
      value: Math.max(
        0,
        (dash?.proofs_generated || 0) -
        (dash?.verified_proofs || 0) -
        (dash?.rejected_proofs || 0)
      )
    }
  ];

  return (
    <div className="shell">

      <aside className="sidebar">

        <div className="brand">
          <div className="logo">
            <ShieldCheck />
          </div>

          <div>
            <b>PRIVACYFORGE</b>
            <small>AI INTELLIGENCE SUITE</small>
          </div>
        </div>

        <nav>
          {navigation.map(({ id, label, Icon }) => (
            <a
              key={id}
              href={`#${id}`}
              className={activeNav === id ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault();
                navigateTo(id);
              }}
            >
              <Icon />
              {label}
            </a>
          ))}
        </nav>

        <div className="sidefoot">
          RESEARCH BUILD · v1.0
        </div>

      </aside>

      <main>

        <header id="overview">

          <div>
            <span className="eyebrow">
              PRIVACY ENGINEERING PLATFORM
            </span>

            <h1>Privacy Intelligence Dashboard</h1>

            <p>
              Compute on encrypted data. Verify claims without
              exposing private attributes.
            </p>
          </div>

          <button className="ghost" onClick={refresh}>
            <RefreshCw size={16} />
            Refresh data
          </button>

        </header>

        <section className="hero">

          <div>
            <span className="pill">
              CRYPTOGRAPHIC RESEARCH ENVIRONMENT
            </span>

            <h2>
              Trust the mathematics.
              <br />
              <em>Protect the information.</em>
            </h2>

            <p>
              Explore homomorphic computation and zero-knowledge
              verification through independently testable labs.
            </p>
          </div>

          <div className="hero-art">
            <div className="orbit o1"></div>
            <div className="orbit o2"></div>

            <div className="core">
              <LockKeyhole size={38} />
            </div>
          </div>

        </section>

        <section className="metrics">

          {[
            [
              'Encrypted computations',
              dash?.computations ?? '—',
              Activity
            ],
            [
              'Successful HE runs',
              dash?.successful_computations ?? '—',
              LockKeyhole
            ],
            [
              'Proofs generated',
              dash?.proofs_generated ?? '—',
              ShieldCheck
            ],
            [
              'Verified proofs',
              dash?.verified_proofs ?? '—',
              ShieldCheck
            ]
          ].map(([label, val, Icon]: any) => (

            <article className="metric" key={label}>

              <div className="metric-top">
                <span>{label}</span>
                <Icon size={18} />
              </div>

              <strong>{val}</strong>

              <small>Recorded application events</small>

            </article>

          ))}

        </section>

        <section className="grid">

          <article className="panel wide" id="benchmark">

            <div className="panelhead">

              <div>
                <span className="eyebrow">
                  LIVE EVENT TELEMETRY
                </span>

                <h3>Recent execution timings</h3>
              </div>

              <span className="tag">
                DATABASE-DRIVEN
              </span>

            </div>

            {chart.length ? (

              <ResponsiveContainer width="100%" height={230}>

                <AreaChart data={chart}>

                  <defs>
                    <linearGradient
                      id="fill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#39b9ff"
                        stopOpacity={0.35}
                      />

                      <stop
                        offset="100%"
                        stopColor="#39b9ff"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#20324b"
                    strokeDasharray="3 3"
                  />

                  <XAxis dataKey="run" stroke="#8292aa" />
                  <YAxis stroke="#8292aa" />

                  <Tooltip
                    contentStyle={{
                      background: '#101d31',
                      border: '1px solid #2b4160'
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="ms"
                    stroke="#48c5ff"
                    fill="url(#fill)"
                  />

                </AreaChart>

              </ResponsiveContainer>

            ) : (

              <div className="empty">
                No measured events yet. Run an experiment
                to populate the chart.
              </div>

            )}

          </article>

          <article className="panel">

            <div className="panelhead">

              <div>
                <span className="eyebrow">
                  PROOF OUTCOMES
                </span>

                <h3>Verification distribution</h3>
              </div>

            </div>

            <ResponsiveContainer width="100%" height={190}>

              <PieChart>

                <Pie
                  data={pie}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={4}
                >

                  {pie.map((_, i) => (
                    <Cell
                      key={i}
                      fill={[
                        '#37c6a0',
                        '#ff7188',
                        '#697b98'
                      ][i]}
                    />
                  ))}

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

            <div className="legend">
              <span>Verified {pie[0].value}</span>
              <span>Rejected {pie[1].value}</span>
            </div>

          </article>

        </section>

        <section className="grid labs">

          <article className="panel" id="he">

            <div className="panelhead">

              <div>
                <span className="eyebrow">
                  MODULE 01 · TENSEAL CKKS
                </span>

                <h3>Homomorphic computation lab</h3>
              </div>

              <LockKeyhole />

            </div>

            <p className="muted">
              Submit numeric values for a real CKKS encrypted sum.
              TenSEAL must be installed on the backend.
            </p>

            <label>Numeric dataset</label>

            <input
              value={values}
              onChange={e => setValues(e.target.value)}
              placeholder="Example: 12, 25, 31, 44"
            />

            <button
              className="primary"
              disabled={busy}
              onClick={runHE}
            >
              {busy ? 'Executing…' : 'Encrypt & calculate sum'}
            </button>

            {result && (

              <div className="result">

                <b>
                  Measured CKKS result: {
                    Number(result.result).toFixed(6)
                  }
                </b>

                <span>
                  Plaintext reference: {result.plaintext_result}
                </span>

                <span>
                  Precision error: {result.precision_error}
                </span>

                <span>
                  Encrypt {result.encryption_ms.toFixed(3)} ms
                  · Compute {result.operation_ms.toFixed(3)} ms
                  · Decrypt {result.decryption_ms.toFixed(3)} ms
                </span>

              </div>

            )}

          </article>

          <article className="panel" id="zk">

            <div className="panelhead">

              <div>
                <span className="eyebrow">
                  MODULE 02 · GROTH16
                </span>

                <h3>Zero-knowledge lab status</h3>
              </div>

              <ShieldCheck />

            </div>

            <p className="muted">
              Age threshold circuit source is included.
              Proof generation is performed by Circom/snarkjs CLI,
              not simulated in the browser.
            </p>

            <div className="zkstatus">

              <span className="statusdot"></span>

              <b>External circuit workflow</b>

            </div>

            <p className="smallnote">
              Run the documented local trusted-setup and proof
              commands in circuits/age_verification/README.md.
            </p>

            <button
              className="ghost"
              onClick={() => {
                window.open(API + '/api/zk/status', '_blank');
              }}
            >
              View circuit status
            </button>

          </article>

        </section>

        <section className="panel assistant" id="assistant">

          <div className="panelhead">

            <div>
              <span className="eyebrow">
                MODULE 03 · LOCAL AI FALLBACK
              </span>

              <h3>Privacy intelligence assistant</h3>
            </div>

            <BrainCircuit />

          </div>

          <div className="askrow">

            <input
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="Ask about cryptography..."
            />

            <button
              className="primary"
              onClick={ask}
            >
              Ask assistant
            </button>

          </div>

          {answer && (
            <p className="answer">{answer}</p>
          )}

        </section>

        <footer>

          <span>
            PRIVACYFORGE AI · EDUCATIONAL RESEARCH BUILD
          </span>

          <a href={API + '/api/reports/events.csv'}>
            <Download size={14} />
            Export event CSV
          </a>

        </footer>

        {error && (

          <div
            className="toast"
            onClick={() => setError('')}
          >
            {error} ×
          </div>

        )}

      </main>

    </div>
  );
}
