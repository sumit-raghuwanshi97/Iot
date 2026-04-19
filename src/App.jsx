import { useMemo, useState } from 'react';

const metrics = {
  steadyState: 'Pₙ = (1 - ρ) ρⁿ / (1 - ρ^{K+1}), n = 0,1,...,K',
  utilization: 'ρ = λ / μ',
  blockingProb: 'P_loss = P_K = (1 - ρ) ρ^K / (1 - ρ^{K+1})',
  effectiveArrival: 'λ_eff = λ (1 - P_loss)',
  averageQueue: 'L = P₀ ρ [1 - (K+1) ρ^K + K ρ^{K+1}] / (1 - ρ)^2',
  averageQueueLength: 'L_q = P₀ ρ [1 - K ρ^{K-1} + (K-1) ρ^K] / (1 - ρ)^2',
  waitingTime: 'W = L / λ_eff',
  waitingTimeQueue: 'W_q = L_q / λ_eff',
  littleLaw: 'L = λ_eff W',
};

const cards = [
  {
    title: 'Steady-state probabilities',
    content: 'For M/M/1/K, probabilities follow a truncated geometric distribution. P₀ is the empty system probability, and P_K is the blocking probability.',
    equation: metrics.steadyState,
  },
  {
    title: 'Server utilization',
    content: 'Traffic intensity ρ = λ/μ. Effective utilization accounts for blocked arrivals in finite buffer systems.',
    equation: metrics.utilization,
  },
  {
    title: 'Blocking probability',
    content: 'P_loss is the probability that an arriving packet finds the system full and is blocked. Critical for finite buffer analysis.',
    equation: metrics.blockingProb,
  },
  {
    title: 'Effective arrival rate',
    content: 'λ_eff is the rate of packets that actually enter the system, reduced by blocking probability.',
    equation: metrics.effectiveArrival,
  },
  {
    title: 'Average queue length',
    content: 'L is the average number of packets in the system, including those in service. Grows with ρ and K.',
    equation: metrics.averageQueue,
  },
  {
    title: 'Average queue length (waiting)',
    content: 'L_q is the average number of packets waiting in queue, excluding those in service.',
    equation: metrics.averageQueueLength,
  },
  {
    title: 'Waiting times',
    content: 'W is total time in system, W_q is waiting time in queue. Both use Little\'s Law with effective arrival rate.',
    equation: metrics.waitingTimeQueue,
  },
];

function App() {
const [lambda, setLambda] = useState(0.8);
  const [mu, setMu] = useState(1.2);
  const [K, setK] = useState(10);

  // =========================
  // BASIC PARAMETER
  // =========================
  const rho = useMemo(() => (mu > 0 ? lambda / mu : 0), [lambda, mu]);

  // =========================
  // P0 (M/M/1/K)
  // =========================
  const p0 = useMemo(() => {
    if (Math.abs(rho - 1) < 1e-9) return 1 / (K + 1);

    return (1 - rho) / (1 - Math.pow(rho, K + 1));
  }, [rho, K]);

  // =========================
  // Blocking Probability PK
  // =========================
  const ploss = useMemo(() => {
    if (Math.abs(rho - 1) < 1e-9) return 1 / (K + 1);

    return ((1 - rho) * Math.pow(rho, K)) / (1 - Math.pow(rho, K + 1));
  }, [rho, K]);

  // =========================
  // Effective arrival rate
  // =========================
  const lambdaEff = useMemo(() => lambda * (1 - ploss), [lambda, ploss]);

  // =========================
  // Average system size L (correct form)
  // =========================
  const L = useMemo(() => {
    if (Math.abs(rho - 1) < 1e-9) return K / 2;

    const numerator =
      rho * (1 - (K + 1) * Math.pow(rho, K) + K * Math.pow(rho, K + 1));

    const denominator =
      (1 - rho) * (1 - Math.pow(rho, K + 1));

    return numerator / denominator;
  }, [rho, K]);

  // =========================
  // Average queue length Lq (correct form)
  // =========================
 const Lq = useMemo(() => {
  return L - (1 - p0);
      }, [L, p0]);

  // =========================
  // Little's Law
  // =========================
  const W = useMemo(
    () => (lambdaEff > 0 ? L / lambdaEff : 0),
    [L, lambdaEff]
  );

  const Wq = useMemo(
    () => (lambdaEff > 0 ? Lq / lambdaEff : 0),
    [Lq, lambdaEff]
  );

  // =========================
  // M/M/1 (simplest λ, μ form)
  // =========================

  const wMM1 = useMemo(() => {
    if (mu <= lambda) return Infinity;
    return 1 / (mu - lambda);
  }, [lambda, mu]);

  const wqMM1 = useMemo(() => {
    if (mu <= lambda) return Infinity;
    return lambda / (mu * (mu - lambda));
  }, [lambda, mu]);

  // =========================
  // M/D/1 (simplest form)
  // =========================

  const wqMD1 = useMemo(() => {
    if (mu <= lambda) return Infinity;

    const rhoLocal = lambda / mu;
    return (rhoLocal * rhoLocal) / (2 * mu * (1 - rhoLocal));
  }, [lambda, mu]);

  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">IoT</div>
          <div>
            <h1>Performance Analysis for Edge-Enabled IoT Networks</h1>
            <p className="subtitle">MTech research project | Antim Jain (2402101002) | Supervisor: Dr. Ayan Mondal</p>
          </div>
        </div>
        <nav className="nav-links">
          <a href="#introduction">Introduction</a>
          <a href="#problem">Problem</a>
          <a href="#objectives">Objectives</a>
          <a href="#model">M/M/1/K Model</a>
          <a href="#analysis">Analysis</a>
          <a href="#future">Future</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="hero">
          <div className="hero-copy">
            <span className="eyebrow">Edge Computing · Queueing Theory · IoT Performance</span>
            <h2>Reducing latency in IoT through edge-enabled analytics and service optimization.</h2>
            <p>Explore an MTech project that studies queueing models to improve latency, throughput, and stability in resource-constrained edge networks.</p>
            <div className="hero-buttons">
              <a className="button" href="#model">Explore Model</a>
              <a className="button button-secondary" href="#calculator">Calculator</a>
            </div>
          </div>
          <div className="hero-visual">
            <div className="icon-card device">IoT Devices</div>
            <div className="icon-card edge">Edge Servers</div>
            <div className="icon-card cloud">Cloud</div>
            <div className="flow-line line-1" />
            <div className="flow-line line-2" />
            <div className="flow-line line-3" />
          </div>
        </section>

        <section className="section-block" id="introduction">
          <div className="section-header">
            <span>Introduction</span>
            <h3>What are edge-enabled IoT networks?</h3>
          </div>
          <div className="section-grid">
            <div>
              <p>Edge-enabled IoT networks move computation closer to devices, enabling faster local decisions, reduced bandwidth usage, and lower latency. This architecture is ideal for smart cities, industrial IoT, and time-sensitive monitoring.</p>
              <ul>
                <li>Reduced latency for real-time inference</li>
                <li>Lower cloud bandwidth and response times</li>
                <li>Faster, more reliable edge-driven decisions</li>
              </ul>
            </div>
            <div className="info-box">
              <h4>Architecture diagram</h4>
              <p>IoT devices send packets to edge servers for processing; the edge can forward aggregated updates to the cloud for deeper analytics.</p>
            </div>
          </div>
        </section>

        <section className="section-block accent" id="problem">
          <div className="section-header">
            <span>Problem Statement</span>
            <h3>Balancing resources, latency, and stability at the edge</h3>
          </div>
          <div className="problem-grid">
            <div className="problem-card">
              <h4>Limited edge resources</h4>
              <p>Edge nodes have constrained processing power, buffering capacity, and bandwidth compared to the cloud.</p>
            </div>
            <div className="problem-card">
              <h4>Key questions</h4>
              <ul>
                <li>How to minimize latency and packet loss?</li>
                <li>How to balance traffic across servers?</li>
                <li>How to preserve system stability under load?</li>
              </ul>
            </div>
            <div className="problem-card">
              <h4>Analysis focus</h4>
              <p>Queueing theory is used to model arrivals, service, and congestion to recommend efficient parameter choices for edge deployments.</p>
            </div>
          </div>
        </section>

        <section className="section-block" id="model">
          <div className="section-header">
            <span>M/M/1/K Queueing Model</span>
            <h3>Finite buffer single-server queue for edge service nodes</h3>
          </div>
          <div className="model-copy">
            <p>The M/M/1/K model extends M/M/1 with finite buffer capacity K. It assumes Markovian arrivals, exponential service times, single server, and finite queue capacity. This is more realistic for edge devices with limited memory.</p>
            <div className="model-diagram">
              <div className="queue-icon">IoT Devices</div>
              <div className="server-icon">Edge Server</div>
              <div className="output-icon">Processed</div>
            </div>
            <div className="model-params">
              <div><strong>λ</strong> = arrival rate (Poisson)</div>
              <div><strong>μ</strong> = service rate (exponential)</div>
              <div><strong>K</strong> = buffer capacity</div>
              <div><strong>ρ</strong> = traffic intensity (λ/μ)</div>
            </div>
          </div>
        </section>

        <section className="section-block" id="objectives">
          <div className="section-header">
            <span>Objectives</span>
            <h3>Research goals and system optimization</h3>
          </div>
          <div className="objectives-list">
            <div className="objective-card">
              <h4>Minimize packet loss and waiting time</h4>
              <p>Derive appropriate equations using probability models to reduce overall system delay and blocking.</p>
            </div>
            <div className="objective-card">
              <h4>Analyze system bottlenecks</h4>
              <p>Understand and identify performance limitations in edge-enabled IoT queuing systems.</p>
            </div>
            <div className="objective-card">
              <h4>Improve efficiency and resource allocation</h4>
              <p>Optimize parameters like arrival rate, service rate, and buffer sizes for better resource utilization.</p>
            </div>
            <div className="objective-card">
              <h4>Design mathematical models for real scenarios</h4>
              <p>Apply queueing theory to practical IoT edge computing deployments.</p>
            </div>
          </div>
        </section>

        <section className="section-block" id="analysis">
          <div className="section-header">
            <span>Key Mathematical Results</span>
            <h3>Core equations for M/M/1/K queue performance</h3>
          </div>
          <div className="cards-grid">
            {cards.map((card) => (
              <details key={card.title} className="metric-card">
                <summary>{card.title}</summary>
                <p>{card.content}</p>
                <div className="equation">{card.equation}</div>
              </details>
            ))}
          </div>

          <div className="comparison-block">
            <h4>Comparative analysis: M/M/1 vs M/D/1</h4>
            <p>For similar traffic intensity, deterministic service reduces waiting time compared to exponential service.</p>
            <table>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Waiting time Wq</th>
                  <th>Observation</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>M/M/1</td>
                  <td>ρ / (μ (1 - ρ))</td>
                  <td>Higher variance, longer queues</td>
                </tr>
                <tr>
                  <td>M/D/1</td>
                  <td>ρ² / [2 μ (1 - ρ)]</td>
                  <td>Lower waiting time for same ρ</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="section-block accent" id="calculator">
          <div className="section-header">
            <span>Interactive Calculator</span>
            <h3>Estimate M/M/1/K edge queue performance</h3>
          </div>
          <div className="calculator-grid">
            <div className="calc-panel">
              <label>
                λ (arrival rate)
                <input type="number" min="0" step="0.05" value={lambda} onChange={(e) => setLambda(Number(e.target.value))} />
              </label>
              <label>
                μ (service rate)
                <input type="number" min="0" step="0.05" value={mu} onChange={(e) => setMu(Number(e.target.value))} />
              </label>
              <label>
                K (buffer capacity)
                <input type="number" min="1" step="1" value={K} onChange={(e) => setK(Number(e.target.value))} />
              </label>
            </div>
            <div className="calc-results">
              <div className="result-card">
                <span>Traffic intensity ρ</span>
                <strong>{Number.isFinite(rho) ? rho.toFixed(3) : '—'}</strong>
              </div>
              <div className="result-card">
                <span>Empty system prob P₀</span>
                <strong>{p0 ? p0.toFixed(4) : '—'}</strong>
              </div>
              <div className="result-card">
                <span>Blocking prob P_loss</span>
                <strong>{ploss ? ploss.toFixed(4) : '—'}</strong>
              </div>
              <div className="result-card">
                <span>Effective arrival λ_eff</span>
                <strong>{lambdaEff ? lambdaEff.toFixed(3) : '—'}</strong>
              </div>
              <div className="result-card">
                <span>Average in system L</span>
                <strong>{L ? L.toFixed(3) : '—'}</strong>
              </div>
              <div className="result-card">
                <span>Average queue L_q</span>
                <strong>{Lq ? Lq.toFixed(3) : '—'}</strong>
              </div>
              <div className="result-card">
                <span>Total time W</span>
                <strong>{W ? W.toFixed(3) : '—'}</strong>
              </div>
              <div className="result-card">
                <span>Waiting time W_q</span>
                <strong>{Wq ? Wq.toFixed(3) : '—'}</strong>
              </div>
              <div className="result-card">
                <span>W_q (M/M/1 infinite)</span>
                <strong>{wqMM1 ? wqMM1.toFixed(3) : '∞'}</strong>
              </div>
              <div className="result-card">
                <span>W_q (M/D/1 infinite)</span>
                <strong>{wqMD1 ? wqMD1.toFixed(3) : '∞'}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="section-block" id="future">
          <div className="section-header">
            <span>Future Scope</span>
            <h3>Extending the analysis for robust edge systems</h3>
          </div>
          <ul className="future-list">
            <li>Optimize parameters such as arrival rate (λ), service rate (μ), and buffer sizes (K) for better efficiency.</li>
            <li>Ensure results are reproducible and systematically analyzed to guide future extensions of the system.</li>
            <li>Develop and simulate the proposed queueing models (M/M/1/K and extended variants) using tools such as Python or MATLAB to validate analytical results.</li>
          </ul>
        </section>
      </main>

      <footer className="footer">
        <div>
          <strong>References</strong>
          <p>1. Stallings, William. Queuing analysis. WilliamStallings.com/StudentSupport.html, 2000.<br/>
          2. Kleinrock, Leonard. Queueing systems, volume 1: Theory. Wiley Interscience, 1975.<br/>
          3. Gross, Donald, et al. Fundamentals of Queueing Theory. John Wiley & Sons, 2008.<br/>
          4. Kalashnikov, V.V. Mathematical Methods in Queuing Theory. Springer, 2013.<br/>
          5. Atzori, Luigi, et al. "The internet of things: A survey." Computer Networks, 2010.<br/>
          6. Vilaplana, Jose. "Queuing theory for network systems." International Journal of Computer Networks, 2014.<br/>
          7. Dr. N.V.R. Naidu, Queueing Theory — Module 4, ACSCE, 2020.</p>
        </div>
        <div>
          <strong>Contact</strong>
          <p><a href="https://github.com/">GitHub</a></p>
        </div>
      </footer>
    </div>
  );
}

export default App;
