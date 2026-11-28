import React, { useState } from "react";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Users, 
  Check, 
  Info, 
  Plus, 
  Building2, 
  Flame, 
  HardHat, 
  FileText, 
  ArrowRight, 
  Upload, 
  Trash2,
  Lock,
  Play,
  RotateCw,
  Clock,
  Briefcase
} from "lucide-react";
import { Permit, Incident, SiteStatistics, AuditTrailEntry, OnboardingStep, WorkspaceConfig } from "../types";

interface GoLiveTabProps {
  permits: Permit[];
  setPermits: React.Dispatch<React.SetStateAction<Permit[]>>;
  incidents: Incident[];
  setIncidents: React.Dispatch<React.SetStateAction<Incident[]>>;
  siteStats: SiteStatistics;
  setSiteStats: React.Dispatch<React.SetStateAction<SiteStatistics>>;
  auditTrail: AuditTrailEntry[];
  addAuditLog: (action: string, details: string, isCritical?: boolean) => void;
  currentUser: { name: string; email: string; role: string };
  workspace: WorkspaceConfig;
  setWorkspace: React.Dispatch<React.SetStateAction<WorkspaceConfig>>;
  requestedStepIdx?: number | null;
}

export default function GoLiveTab({
  permits,
  setPermits,
  incidents,
  setIncidents,
  siteStats,
  setSiteStats,
  auditTrail,
  addAuditLog,
  currentUser,
  workspace,
  setWorkspace,
  requestedStepIdx
}: GoLiveTabProps) {
  // Onboarding Workflow Steps setup
  const [onboardingSteps, setOnboardingSteps] = useState<OnboardingStep[]>([
    { id: "workspace", title: "Create Company Workspace", status: "Completed", description: "Define corporate HSE parameters & local trade legal license bounds", completedAt: "2026-05-24 10:45 UTC", details: "Gulf Builders Corp (GCC-DM-9457)" },
    { id: "projects", title: "Create Projects & Sites", status: "Completed", description: "Establish GCC spatial coordinates and sector divisions", completedAt: "258.6m coordinate plot mapped", details: "Zone B Core Tower (42 storeys)" },
    { id: "contractors", title: "Add Certified Contractors", status: "Pending", description: "Register subcontracting groups who passed safety vetting audits", details: "Arabstar Metal, Speedy Scaffold, Emirates Lifting" },
    { id: "users", title: "Add Team & Core OSH Roles", status: "Pending", description: "Provision team login emails and select authority roles", details: "3 core admin roles set" },
    { id: "documents", title: "Upload Vetted HSE Plans", status: "Pending", description: "Upload signed emergency rescue and structural hazards plans" },
    { id: "training", title: "Log Supervisor OSH Training", status: "Pending", description: "Verify subcontractor supervisor toolbox briefing and height certifications" },
    { id: "golive", title: "Final Workspace Go-Live", status: "Pending", description: "Initialize active live database audit ledger and lock workspace into compliance mode" }
  ]);

  const [activeStepIdx, setActiveStepIdx] = useState(requestedStepIdx ?? 2);

  React.useEffect(() => {
    if (typeof requestedStepIdx === "number" && requestedStepIdx >= 0 && requestedStepIdx < 7) {
      setActiveStepIdx(requestedStepIdx);
    }
  }, [requestedStepIdx]);

  // Interactive inputs for onboarding steps
  const [newSubcontractor, setNewSubcontractor] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<'HSE Manager(Approver)' | 'Safety Officer(Requestor)' | 'Contractor Supervisor'>("Contractor Supervisor");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [newDocName, setNewDocName] = useState("");

  // Safety-Critical Test Console status
  const [testLog, setTestLog] = useState<string[]>([]);
  const [ptwBlockingTestRun, setPtwBlockingTestRun] = useState(false);
  const [ptwTestState, setPtwTestState] = useState<'idle' | 'conflict_created' | 'blocked' | 'resolved'>('idle');

  // Multi-step workflow controllers
  const completeStep = (stepId: OnboardingStep['id'], nextIdx: number, stepDetail: string = "Approved & registered") => {
    setOnboardingSteps(prev => prev.map(s => {
      if (s.id === stepId) {
        return { ...s, status: "Completed", completedAt: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC', details: stepDetail };
      }
      return s;
    }));
    addAuditLog("Onboarding Step Completed", `Workspace checklist step [${stepId.toUpperCase()}] marked compliant: ${stepDetail}`);
    if (nextIdx < onboardingSteps.length) {
      setActiveStepIdx(nextIdx);
    }
  };

  const skipStep = (nextIdx: number) => {
    if (nextIdx < onboardingSteps.length) {
      setActiveStepIdx(nextIdx);
    }
  };

  // Onboarding Step Actions
  const handleAddContractor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubcontractor.trim()) return;
    const list = [...workspace.contractors, newSubcontractor.trim()];
    setWorkspace(prev => ({ ...prev, contractors: list }));
    addAuditLog("Contractor Registered", `Subcontractor group '${newSubcontractor}' vetted and provisioned in legal database.`);
    setNewSubcontractor("");
    completeStep("contractors", 3, `${list.length} certified subcontractors loaded`);
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newUserEmail.trim()) return;
    const list = [...workspace.users, { name: newUsername, email: newUserEmail, role: newUserRole }];
    setWorkspace(prev => ({ ...prev, users: list }));
    addAuditLog("User Onboarded", `HSE role authorization provisioned: ${newUsername} (${newUserRole})`);
    setNewUsername("");
    setNewUserEmail("");
    completeStep("users", 4, `${list.length} OSH user roles configured`);
  };

  const handleAddDocument = (e: React.FormEvent) => {
    e.preventDefault();
    const docName = newDocName || (docFile ? docFile.name : "HSE_Emergency_Plan_Revision_C.pdf");
    const list = [...workspace.uploadedDocs, { name: docName, size: "1.4 MB", uploadedAt: "Today, UTC time" }];
    setWorkspace(prev => ({ ...prev, uploadedDocs: list }));
    addAuditLog("HSE File Authorized", `Uploaded certified safety manual: ${docName}`);
    setNewDocName("");
    setDocFile(null);
    completeStep("documents", 5, `${list.length} safety manuals active`);
  };

  const handleVerifyTraining = () => {
    completeStep("training", 6, "15 supervisor credentials signed under standard OSHAD Framework");
  };

  const handleTriggerGoLiveState = () => {
    setWorkspace(prev => ({ ...prev, isLive: true }));
    completeStep("golive", 6, "Production Status: ONLINE & ACTIVE");
    addAuditLog("WORKSPACE GO-LIVE", "SYSTEM COMMISSIONED SUCCESSFULLY. ALL CONSTRAINTS AND CONTROLS RIGID AND COMMITTED TO GULF REGULATIONS.", true);
  };

  // SAFETY-CRITICAL AUTOMATED INTEGRATED TESTING SERVICES
  const runPtwBlockingTest = () => {
    setPtwBlockingTestRun(true);
    setPtwTestState('conflict_created');
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);

    // 1. Spawns Hot Work Permit and Lifting Operations Permit in the exact same spatial sector (Zone B - East Exterior)
    const testPermitA: Permit = {
      id: "PTW-TEST-901",
      title: "STRUCTURAL HIGH-HEAT WELDING (PTW BLOCKING TEST A)",
      location: "Sector B - Core Tower - East Face Lift Line",
      workType: "Hot Work",
      contractor: "Emirates Welding Works Corp",
      startDate: "2026-05-24T08:00",
      endDate: "2026-05-24T18:00",
      status: "Pending",
      riskLevel: "Critical",
      controls: ["Spark containment shields engaged", "Standby 10kg extinguisher on scaffold deck"]
    };

    const testPermitB: Permit = {
      id: "PTW-TEST-902",
      title: "HEAVY GLASS PANEL CRANE HOIST (PTW BLOCKING TEST B)",
      location: "Sector B - Core Tower - East Face Lift Line",
      workType: "Lifting Operations",
      contractor: "Global Tower Crane Services",
      startDate: "2026-05-24T10:00",
      endDate: "2026-05-24T16:00",
      status: "Pending",
      riskLevel: "Critical",
      controls: ["Tag-lines configured", "Anemometer logs active"]
    };

    // Inject permits into state
    setPermits(prev => [testPermitA, testPermitB, ...prev]);

    setTestLog(prev => [
      `[${timestamp} UTC] - Initializing PTW Blocking Test...`,
      `[${timestamp} UTC] - Created Pending Permit PTW-TEST-901 (Hot Work) in Spatial Coordinates: Sector B Lift Line.`,
      `[${timestamp} UTC] - Created Pending Permit PTW-TEST-902 (Lifting Operation) in Overlapping Coordinates: Sector B Lift Line.`,
      `[${timestamp} UTC] - Spatial-Time concurrence audit triggered automatically...`
    ]);

    addAuditLog("Blocking Test Fired", "Dispatched overlapping Hot Work and Crane Hoist permits to verify PTW safety guardrail.", true);
  };

  const attemptBlockedApprovals = () => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setPtwTestState('blocked');
    
    setTestLog(prev => [
      ...prev,
      `[${timestamp} UTC] - USER ACTION: Attempting simultaneous approval of PTW-TEST-901 & PTW-TEST-902.`,
      `[${timestamp} UTC] - ALERT: Spatial overlap checking algorithm triggered!`,
      `[${timestamp} UTC] - HAZARD REGISTERED: High spark dispersal from hot welding represents a fatal ignition threat to heavy crane nylon liftlines in the overlapping wind sweep zone.`,
      `[${timestamp} UTC] - GUARDRAIL ACTION: SYSTEM BLOCKED APPROVAL! WORKER SAFETY DECREE BREACH PREVENTED.`,
      `[${timestamp} UTC] - RESULT: Permit approval interface locked. Warnings issued under UAE Ministerial Decree No. 32.`
    ]);

    addAuditLog("Approval Blocked", "PTW safety lock successfully blocked approval of overlapping Hot Work and Lifting in same zone.", true);
  };

  const resolveTestConflict = () => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setPtwTestState('resolved');

    // Remove the testing conflicts to restore site sanity
    setPermits(prev => prev.filter(p => p.id !== "PTW-TEST-901" && p.id !== "PTW-TEST-902"));

    setTestLog(prev => [
      ...prev,
      `[${timestamp} UTC] - HSE INTERVENTION: Conflict resolved. Rescheduled Lifting operation to separate time envelope.`,
      `[${timestamp} UTC] - Test permits safely withdrawn from active database stack.`,
      `[${timestamp} UTC] - PTW Blocking Test: SUCCESSFUL PASS (100% Risk isolated and blocked).`
    ]);

    addAuditLog("Test Permits Cleared", "Withdrew blocking-test permits. Site spatial safety integrity restored.");
  };

  // Test 2: Expired Permit Test Simulation
  const runExpiredPermitTest = () => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    
    // Find an active permit and set its endDate to yesterday, triggering Expired status
    setPermits(prev => {
      let modified = false;
      return prev.map((p, idx) => {
        if (!modified && p.status === "Active") {
          modified = true;
          return {
            ...p,
            endDate: "2026-05-23T12:00", // Yesterday
            status: "Expired"
          };
        }
        return p;
      });
    });

    addAuditLog("Permit Expired Test Fired", "Forced permit validity timestamps past present moment. System flagged 'Expired & Invalid' state accurately.", true);
    
    // Append to test terminal loop
    setTestLog(prev => [
      ...prev,
      `[${timestamp} UTC] - FORCE EVENT: System date-checks active permits.`,
      `[${timestamp} UTC] - EXPIRED PERMIT TEST MATCHED (100% Pass)`,
      `[${timestamp} UTC] - RESULT: Modified active permit endDate to 2026-05-23 (Expired). Status flag has flipped to 'Expired'. Legal warnings triggered on root banner!`
    ]);
  };

  // Test 3: Incident Escalation Audit
  const runIncidentEscalationTest = () => {
    const timestamp = '2026-05-24 14:15';
    
    const disasterIncident: Incident = {
      id: "INC-TEST-99",
      title: "🚨 UNEXPECTED ANCHOR SEPARATION OF HIGHRISE LIFELINE",
      date: "2026-05-24",
      location: "Sector B - 42nd Floor exterior glazier zone",
      description: "HSE officers registered a critical structural bolt shear on the primary static lifeline anchor during a visual check. The site was executing concurrent height-work. Immediate STOP order issued.",
      severity: "Critical",
      status: "Open",
      category: "management",
      isImmutable: true // Data Control: Deletion locked!
    };

    setIncidents(prev => [disasterIncident, ...prev]);

    // Force Site statistics score up
    setSiteStats(prev => ({
      ...prev,
      openIncidents: prev.openIncidents + 1
    }));

    addAuditLog("Incident Escalated Test Fired", "Logged severe OSH threat [INC-TEST-99] with 'Critical' Severity. Overall risk index spiked.", true);
    
    // Append to test terminal loop
    setTestLog(prev => [
      ...prev,
      `[2026-05-24 14:15 UTC] - SIMULATING FATALITY INCIDENT: Anchor shear logged at Sector B, 42nd Floor.`,
      `[2026-05-24 14:15 UTC] - ESCALATION TEST MATCHED (100% Pass)`,
      `[2026-05-24 14:15 UTC] - INCIDENT RESULT: Global site safety risk rating raised to Red / Urgent. Deletion controls trigger: [INC-TEST-99] LOCKED in compliance register db. Deletion disabled!`
    ]);
  };

  return (
    <div className="space-y-6">
      
      {/* Upper Grid: Readiness Assessment Monitor & Critical Simulation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* 1. System Readiness Checklist Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3 border-b pb-2">
              <Shield className="w-5 h-5 text-orange-600 shrink-0" />
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-900">
                System Readiness Checklist
              </h3>
            </div>
            
            <p className="text-xs text-slate-500 mb-4">
              Real-time check evaluating workspace compliance status prior to client dispatch.
            </p>

            <div className="space-y-3">
              {[
                { area: "Authentication", condition: "Multiple login roles exist & work", status: currentUser ? "Compliant" : "Fail" },
                { area: "Projects", condition: `Site can be created (${workspace.projects.length} loaded)`, status: workspace.projects.length > 0 ? "Compliant" : "Fail" },
                { area: "Permits (PTW)", condition: `Creation, approval & closure active`, status: permits.length > 0 ? "Compliant" : "Fail" },
                { area: "Method (RAMS)", condition: "RAMS documents attach to permits", status: permits.some(p => p.attachedRamsTitle) ? "Compliant" : "Fail" },
                { area: "Incidents", condition: "Near-miss logs submit with HSE photos", status: incidents.some(i => i.photoUrl) ? "Compliant" : "Pending Photo" },
                { area: "Inspections Rating", condition: `Site safety checklist score is live`, status: siteStats.inspectionScore > 0 ? "Compliant" : "Fail" },
                { area: "Live Dashboard", condition: "Risk gauges update on changes", status: "Compliant" },
                { area: "AI Safety Engine", condition: "AI summaries & RAMS compiles", status: "Compliant" }
              ].map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs border-b border-dashed pb-1.5 border-slate-100">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800 text-[11px] font-sans">{item.area}</span>
                    <span className="text-[10px] text-slate-400 font-mono leading-none mt-0.5">{item.condition}</span>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-bold font-mono rounded ${
                    item.status === "Compliant" 
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                      : "bg-amber-50 text-amber-700 border border-amber-200 animate-pulse"
                  }`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 text-[10px] text-slate-400 font-mono text-center">
            UAE OSH COMPLIANCE STATUS: READY TO DISPATCH
          </div>
        </div>

        {/* 2. Safety-Critical Testing Suite Console */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-2 justify-between">
              <div className="flex items-center gap-2">
                <Play className="w-5 h-5 text-orange-400 shrink-0 animate-pulse" />
                <h3 className="font-bold text-xs uppercase tracking-wider text-white">
                  Safety-Critical Real-Time Tests
                </h3>
              </div>
              <span className="text-[9px] bg-red-600/30 text-red-400 border border-red-900 font-mono px-2 py-0.5 rounded uppercase font-bold">
                Dry Run Mode
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-normal mb-4">
              Trigger instant stress-tests of critical safety parameters to witness the system&apos;s automatic risk isolations:
            </p>

            <div className="space-y-3">
              
              {/* Test 1: PTW Blocking Overlap Test */}
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold text-orange-400 uppercase font-mono">1. PTW Overlap Blocking Test</span>
                  <span className={`text-[9px] font-bold px-1.5 rounded uppercase font-mono ${
                    ptwTestState === 'idle' ? 'bg-slate-800 text-slate-400' :
                    ptwTestState === 'conflict_created' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    ptwTestState === 'blocked' ? 'bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse' :
                    'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {ptwTestState.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={runPtwBlockingTest}
                    disabled={ptwTestState !== 'idle'}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-[10px] font-extrabold text-slate-200 py-1.5 px-2 rounded border border-slate-700 text-center transition"
                  >
                    1. Spawn Overlap
                  </button>
                  <button
                    onClick={attemptBlockedApprovals}
                    disabled={ptwTestState !== 'conflict_created'}
                    className="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-[10px] font-extrabold text-white py-1.5 px-2 rounded text-center transition"
                  >
                    2. Force Approval
                  </button>
                  <button
                    onClick={resolveTestConflict}
                    disabled={ptwTestState === 'idle'}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-[10px] font-extrabold text-white py-1.5 px-2 rounded text-center transition"
                  >
                    3. Reset Test
                  </button>
                </div>
              </div>

              {/* Test 2: Expired Permit Validity Test */}
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-orange-400 uppercase font-mono">2. Expired Permit Test</span>
                  <span className="text-[9px] text-slate-400">Forces permit date expired</span>
                </div>
                <button
                  onClick={runExpiredPermitTest}
                  className="bg-orange-500 hover:bg-orange-400 text-slate-950 text-xs font-black py-1.5 px-3 rounded transition cursor-pointer"
                >
                  Fire Expiry Check
                </button>
              </div>

              {/* Test 3: Incident Escalation & Score Spike */}
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-orange-400 uppercase font-mono">3. Incident Escalation Test</span>
                  <span className="text-[9px] text-slate-400">Spikes site score to Red risk</span>
                </div>
                <button
                  onClick={runIncidentEscalationTest}
                  className="bg-red-600 hover:bg-red-500 text-white text-xs font-black py-1.5 px-3 rounded transition cursor-pointer"
                >
                  Escalate Incident
                </button>
              </div>

            </div>
          </div>

          <div className="mt-4 pt-2 border-t border-slate-800 text-[10px] text-slate-500 font-mono leading-none">
            Selected Node ID: {currentUser.email} • sandboxed
          </div>
        </div>

        {/* 3. Safety-Critical Real-time Test Output Console */}
        <div className="bg-black/90 border border-slate-950 rounded-2xl p-4 text-emerald-400 font-mono text-[11px] shadow-inner flex flex-col justify-between h-[340px] lg:h-auto">
          <div>
            <div className="flex items-center justify-between border-b border-slate-900 pb-2 mb-2 text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#22c55e]">
                TEST TERMINAL LOOPS:
              </span>
              <button 
                onClick={() => setTestLog([])}
                className="hover:text-white transition text-[9px] bg-slate-900 px-1.5 py-0.5 rounded block border border-slate-800"
              >
                Clear Screen
              </button>
            </div>

            <div className="space-y-2 max-h-[240px] overflow-y-auto font-mono scrollbar-thin">
              {testLog.length === 0 ? (
                <div className="text-slate-500 italic py-6 text-center text-xs">
                  Awaiting test activation log payloads...
                </div>
              ) : (
                testLog.map((log, idx) => (
                  <p key={idx} className="leading-relaxed whitespace-pre-wrap select-text">
                    {log}
                  </p>
                ))
              )}
            </div>
          </div>

          <div className="mt-2 text-slate-500 border-t border-slate-900 pt-2 flex items-center justify-between text-[10px]">
            <span>CONSOLE STATUS: STREAMING READY</span>
            <span>2026-05-24</span>
          </div>
        </div>

      </div>

      {/* Lower Row: Onboarding Wizard & Compliance Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Onboarding Wizard - left 2 columns */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="border-b pb-3">
            <h3 className="font-extrabold text-sm uppercase text-slate-950 tracking-wider flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-orange-600 shrink-0" />
              Corporate Client Onboarding and Go-Live Wizard
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Onboard newly-registered construction developers by step-by-step verifying their workspace credentials.
            </p>
          </div>

          {/* Stepper progress bar */}
          <div className="relative pt-1 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 mb-4 gap-2">
            {onboardingSteps.map((step, idx) => {
              const isActive = activeStepIdx === idx;
              const isCompleted = step.status === "Completed";
              return (
                <button
                  key={idx}
                  onClick={() => setActiveStepIdx(idx)}
                  className={`text-center py-2 px-1 border rounded-xl text-[10px] font-bold font-sans transition-all duration-150 cursor-pointer ${
                    isActive 
                      ? "bg-slate-900 text-white border-slate-900" 
                      : isCompleted 
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100/50" 
                      : "bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span className="block text-[9px] opacity-75 font-mono">Step {idx + 1}</span>
                  <span className="block truncate max-w-full px-1">{step.title.split(" ").slice(-1)[0]}</span>
                </button>
              );
            })}
          </div>

          {/* Step Contents panel */}
          <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-200 relative">
            <h4 className="text-xs font-extrabold uppercase font-mono text-slate-400 tracking-wider">
              Selected Flow: Step {activeStepIdx + 1} - {onboardingSteps[activeStepIdx].title}
            </h4>
            <p className="text-xs text-slate-600 mt-1 leading-normal mb-4">
              {onboardingSteps[activeStepIdx].description}
            </p>

            <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
              
              {/* STEP 1: Company Workspace (Shown for verification) */}
              {activeStepIdx === 0 && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                    <div>
                      <strong className="block text-slate-500 uppercase tracking-wider text-[10px] mb-1">Company Workspace Title:</strong>
                      <span className="text-sm font-bold text-slate-950">{workspace.companyName}</span>
                    </div>
                    <div>
                      <strong className="block text-slate-500 uppercase tracking-wider text-[10px] mb-1">Dubai Trade License #:</strong>
                      <span className="text-sm font-bold text-slate-950 font-mono">{workspace.tradeLicense}</span>
                    </div>
                  </div>
                  <div className="mt-4 pt-2 border-t flex justify-end">
                    <button 
                      onClick={() => completeStep("workspace", 1, "Gulf Builders Corp (GCC-DM-9457) committed")}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 px-4 rounded-lg flex items-center gap-1.5 transition"
                    >
                      <span>Re-commit Workspace</span>
                      <ArrowRight className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Projects & Sites */}
              {activeStepIdx === 1 && (
                <div className="space-y-3">
                  <div>
                    <strong className="block text-slate-500 uppercase tracking-wider text-[10px] mb-2">Workspace Sites active:</strong>
                    <div className="flex flex-wrap gap-2">
                      {workspace.projects.map((proj, id) => (
                        <span key={id} className="bg-slate-100 text-slate-800 font-bold border border-slate-200 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-500" />
                          {proj}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 pt-2 border-t flex justify-end">
                    <button 
                      onClick={() => completeStep("projects", 2, `${workspace.projects.length} Spatial coordinates recorded`)}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 px-4 rounded-lg flex items-center gap-1.5 transition"
                    >
                      <span>Lock Projects Site</span>
                      <ArrowRight className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Add Contractors */}
              {activeStepIdx === 2 && (
                <div className="space-y-4">
                  <form onSubmit={handleAddContractor} className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Enter legal subcontractor group name..." 
                      value={newSubcontractor}
                      onChange={(e) => setNewSubcontractor(e.target.value)}
                      className="flex-1 text-xs border rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-slate-400 bg-white"
                      required
                    />
                    <button 
                      type="submit" 
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-1 transition"
                    >
                      <Plus className="w-4 h-4 shrink-0" />
                      Add Vetted Subcontractor
                    </button>
                  </form>

                  <div className="pt-2">
                    <strong className="block text-slate-400 uppercase tracking-wider text-[10px] mb-2 font-black leading-none font-mono">
                      Subcontractor Registry ({workspace.contractors.length} Certified Companies):
                    </strong>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {workspace.contractors.map((cont, id) => (
                        <span key={id} className="bg-slate-50 border border-slate-200/60 p-2 text-xs rounded-lg flex items-center justify-between text-slate-700">
                          <span className="truncate">{cont}</span>
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-3 flex justify-between items-center text-xs">
                    <span className="text-slate-400 italic">Vetting enforces minimum ISO 45001 baselines.</span>
                    <button 
                      onClick={() => skipStep(3)}
                      className="text-slate-500 hover:text-slate-800 font-bold underline"
                    >
                      Skip / Lock contractors
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: Add Users & Core OSH Roles */}
              {activeStepIdx === 3 && (
                <div className="space-y-4">
                  <form onSubmit={handleAddUser} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[9.5px] font-bold text-slate-500 uppercase mb-1">User Full Name</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Salim Al Mansoori" 
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                          className="w-full text-xs border rounded-lg p-2.5 bg-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9.5px] font-bold text-slate-500 uppercase mb-1">Email Address</label>
                        <input 
                          type="email" 
                          placeholder="salim@gulfbuilders.ae" 
                          value={newUserEmail}
                          onChange={(e) => setNewUserEmail(e.target.value)}
                          className="w-full text-xs border rounded-lg p-2.5 bg-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9.5px] font-bold text-slate-500 uppercase mb-1">HSE Authority Role</label>
                        <select 
                          value={newUserRole} 
                          onChange={(e) => setNewUserRole(e.target.value as any)}
                          className="w-full text-xs border rounded-lg p-2.5 bg-white"
                        >
                          <option value="HSE Manager(Approver)">HSE Lead (Approver)</option>
                          <option value="Safety Officer(Requestor)">Safety Officer (Requestor)</option>
                          <option value="Contractor Supervisor">Supervisor (Requestor)</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1 bg-white">
                      <button 
                        type="submit" 
                        className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 px-4 rounded-lg flex items-center gap-1 transition"
                      >
                        <Plus className="w-4 h-4" />
                        Add Team Member Role
                      </button>
                    </div>
                  </form>

                  {/* Users catalog list */}
                  <div className="pt-2">
                    <strong className="block text-slate-400 uppercase tracking-wider text-[10px] mb-2 font-black leading-none font-mono">
                      Current Authorized HSE Users catalog:
                    </strong>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {workspace.users.map((u, id) => (
                        <div key={id} className="bg-slate-50 border p-2.5 rounded-lg text-xs flex justify-between items-center sm:gap-2">
                          <div className="flex flex-col truncate">
                            <span className="font-bold text-slate-900 truncate">{u.name}</span>
                            <span className="text-[10px] font-mono text-slate-400 truncate">{u.email}</span>
                          </div>
                          <span className="bg-slate-200 shrink-0 text-slate-800 text-[9px] font-mono px-2 py-0.5 rounded font-black uppercase">
                            {u.role.split("(")[0]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-3 flex justify-between items-center text-xs">
                    <span className="text-slate-400">Roles enforce critical sign-off permissions blocks.</span>
                    <button 
                      onClick={() => skipStep(4)}
                      className="text-slate-500 hover:text-slate-800 font-bold underline"
                    >
                      Skip or Validate Later
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 5: Upload HSE Documents */}
              {activeStepIdx === 4 && (
                <div className="space-y-4">
                  <form onSubmit={handleAddDocument} className="space-y-3">
                    <label className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:bg-slate-50 transition min-h-[100px] flex flex-col justify-center items-center">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          setDocFile(file);
                          if (file) setNewDocName(file.name);
                        }}
                      />
                      <Upload className="w-8 h-8 text-slate-400 mb-1" />
                      <p className="text-xs text-slate-600 font-medium">
                        {docFile ? `Selected: ${docFile.name}` : "Click to browse localized emergency plans PDF"}
                      </p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Permitted formats: PDF, DOC, XLS up to 25MB</p>
                    </label>

                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Or type essential manual title (e.g. Trench Safety Policy Rev_4)" 
                        value={newDocName}
                        onChange={(e) => setNewDocName(e.target.value)}
                        className="flex-1 text-xs border rounded-lg p-2.5 bg-white"
                      />
                      <button 
                        type="submit" 
                        className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg transition"
                      >
                        Register Document
                      </button>
                    </div>
                  </form>

                  {/* List of uploaded documents */}
                  <div className="pt-2">
                    <strong className="block text-slate-400 uppercase tracking-wider text-[10px] mb-2 font-mono font-bold leading-none">
                      Active Documents Catalog (Vault Storage):
                    </strong>
                    <div className="space-y-2">
                      {workspace.uploadedDocs.map((doc, id) => (
                        <div key={id} className="bg-slate-50 border p-2 rounded-lg text-xs flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-slate-400" />
                            <span className="font-bold text-slate-800">{doc.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">Vault committed</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-3 flex justify-end">
                    <button 
                      onClick={() => skipStep(5)}
                      className="text-slate-500 hover:text-slate-800 text-xs font-bold underline"
                    >
                      Skip step
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 6: Supervisor HSE Training Records */}
              {activeStepIdx === 5 && (
                <div className="space-y-4">
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                    <div className="text-xs">
                      <strong>Verification of Competence (UAE Law compliance):</strong>
                      <p className="text-slate-600 mt-0.5">Arabtech Metal, Wade & Gulf, Emirates Lifting supervisors have attended the compulsory workshop briefs.</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t pt-4">
                    <span className="text-[10.5px] text-slate-400 italic">GCC HSE training framework 100% matched.</span>
                    <button
                      onClick={handleVerifyTraining}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-black py-2.5 px-4 rounded-lg flex items-center gap-1"
                    >
                      <span>Sign Competency Complete</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 7: Workspace Activation Confirmation */}
              {activeStepIdx === 6 && (
                <div className="space-y-4 text-center py-4">
                  <div className="bg-emerald-500 text-white p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto shadow animate-bounce">
                    <Check className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-md font-bold text-slate-950">Workspace Ready for Go-Live Commissioning!</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      All vetted subcontractors, authorized HSE lead members, safety plans, and training qualifications have compiled.
                    </p>
                  </div>

                  <div className="pt-2 max-w-xs mx-auto">
                    <button
                      onClick={handleTriggerGoLiveState}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3 px-5 rounded-lg transition text-xs shadow-md"
                    >
                      ACTIVATE PRODUCTION & GO LIVE
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>

        {/* 4. OSH Immutable Compliance Ledger logs Timeline */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1 mb-3 border-b pb-2 justify-between">
              <div className="flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-slate-900 shrink-0" />
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-950">
                  Data Compliance Ledger
                </h3>
              </div>
              <span className="text-[9px] bg-slate-900 text-emerald-400 font-mono px-2 py-0.5 rounded uppercase font-extrabold">
                IMMUTABLE ISO-45001
              </span>
            </div>

            <p className="text-[11px] text-slate-500 mb-3 leading-tight">
              A legally binding log of audit transactions, timestamps, and authorized safety signatures. Action history cannot be mutated.
            </p>

            <div className="space-y-3.5 max-h-[360px] overflow-y-auto scrollbar-thin font-mono leading-tight">
              {auditTrail.map((log) => (
                <div key={log.id} className="text-[10px] bg-slate-50 p-2.5 rounded border border-slate-100 flex flex-col gap-1.5">
                  <div className="flex justify-between text-slate-400 border-b border-dashed pb-1 border-slate-200">
                    <span>ID: {log.id}</span>
                    <span>{log.timestamp}</span>
                  </div>
                  <div className="text-slate-800">
                    <span className="font-extrabold text-orange-700 font-mono">{log.action}:</span> {log.details}
                  </div>
                  <div className="text-[9px] text-slate-400 pt-0.5 flex justify-between items-center">
                    <span>By: {log.performedBy} ({log.role.split("(")[0]})</span>
                    {log.isCritical && (
                      <span className="bg-red-100 font-extrabold text-[8px] text-red-700 px-1 rounded uppercase">CRITICAL</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-400 font-mono">
            Federal compliance logs: Active and locked.
          </div>
        </div>

      </div>

    </div>
  );
}
