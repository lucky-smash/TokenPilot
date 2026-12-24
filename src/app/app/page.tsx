import type { Metadata } from "next";
import Link from "next/link";
import WorkloadCalculator from "../workload-calculator";

export const metadata: Metadata = {
  title: "Cost planner | TokenPilot",
  description: "Manage workload inputs and review estimated monthly and annualized LLM token costs.",
};

export default function AppDashboard() {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Link className="brand sidebar-brand" href="/" aria-label="TokenPilot public website">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span>TokenPilot</span>
        </Link>

        <div className="workspace-label">COST PLANNING</div>
        <nav className="app-nav" aria-label="Application navigation">
          <a className="app-nav-link active" href="#overview"><span aria-hidden="true">◫</span> Overview</a>
          <a className="app-nav-link" href="#workloads"><span aria-hidden="true">▤</span> Workloads</a>
        </nav>

        <div className="sidebar-bottom">
          <Link className="back-to-site" href="/">← Back to website</Link>
          <div className="sidebar-footnote">Manual cost estimates<br />No account required</div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span><strong>Cost planner</strong></div>
          <span className="session-badge"><span className="status-dot" /> Local session</span>
        </header>
        <main className="dashboard-content">
          <WorkloadCalculator />
          <footer className="dashboard-footer">TokenPilot · Estimates reflect the values and rates entered in this session.</footer>
        </main>
      </div>
    </div>
  );
}
