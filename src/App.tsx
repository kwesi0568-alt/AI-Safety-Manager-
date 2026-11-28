import React, { useState, useEffect, useRef } from "react";
import { 
  Shield, 
  AlertTriangle, 
  FileText, 
  CheckCircle, 
  Flame, 
  Compass, 
  Users, 
  Activity, 
  Plus, 
  Trash2, 
  LayoutDashboard, 
  RefreshCw, 
  Clock, 
  Building2, 
  HardHat, 
  FileWarning, 
  ChevronRight, 
  Check, 
  Info, 
  Printer, 
  AlertCircle,
  Camera,
  ShieldAlert,
  FileCheck,
  Bell,
  Settings,
  Search,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  User,
  MapPin,
  Calendar,
  ArrowUpRight,
  CheckSquare,
  Brain,
  ShieldCheck,
  Zap,
  HelpCircle,
  Volume2,
  Menu,
  X
} from "lucide-react";
import { Permit, Incident, SiteStatistics, RamsReport, PTWConflictResult, IncidentAnalysisResult, SiteRiskScoreResult, ExecutiveSummaryResult, AuditTrailEntry, WorkspaceConfig } from "./types";
import { INITIAL_PERMITS, INITIAL_INCIDENTS, INITIAL_SITE_STATISTICS, MOCK_PREBUILT_RAMS } from "./mockData";
import GoLiveTab from "./components/GoLiveTab";

export default function App() {
  // Session & Workspace states
  const [currentUser, setCurrentUser] = useState({
    name: "Kwesi Mensah",
    email: "kwesi0568@gmail.com",
    role: "HSE Manager(Approver)" as 'HSE Manager(Approver)' | 'Safety Officer(Requestor)' | 'Contractor Supervisor'
  });

  const [workspace, setWorkspace] = useState<WorkspaceConfig>({
    companyName: "Gulf Builders Corp",
    tradeLicense: "GCC-DM-9457",
    selectedProject: "Zone B Core Tower",
    projects: ["Zone B Core Tower", "Al Maryah Heights Sector C", "Marina Grouting Channel 3"],
    contractors: ["Arabstar Metal Contracting", "Speedy Scaffold UAE", "Emirates Lifting Partners", "Wade & Gulf Foundations"],
    users: [
      { name: "Kwesi Mensah", email: "kwesi0568@gmail.com", role: "HSE Manager(Approver)" },
      { name: "Suresh Kumar", email: "officer.safety@gulfcon.ae", role: "Safety Officer(Requestor)" },
      { name: "Hamad Al Jaber", email: "supervisor.arabtec@gulfcon.ae", role: "Contractor Supervisor" }
    ],
    uploadedDocs: [
      { name: "HSE_Plan_Al_Maryah_v1.2.pdf", size: "2.4 MB", uploadedAt: "2026-05-18" },
      { name: "Emergency_Evacuation_Route_v2.0.pdf", size: "1.1 MB", uploadedAt: "2026-05-20" }
    ],
    isLive: false
  });

  const [auditTrail, setAuditTrail] = useState<AuditTrailEntry[]>([
    {
      id: "LOG-1001",
      action: "Workspace Initiated",
      performedBy: "kwesi0568@gmail.com",
      role: "HSE Manager(Approver)",
      timestamp: "2026-05-24 07:00:15 UTC",
      details: "Workspace Gulf Builders Corp provisioned under Dubai Municipality license GCC-DM-9457.",
      isCritical: false
    },
    {
      id: "LOG-1002",
      action: "HSE Plan Uploaded",
      performedBy: "kwesi0568@gmail.com",
      role: "HSE Manager(Approver)",
      timestamp: "2026-05-24 07:05:42 UTC",
      details: "HSE_Plan_Al_Maryah_v1.2.pdf committed to immutable vault.",
      isCritical: false
    },
    {
      id: "LOG-1003",
      action: "Permit Created",
      performedBy: "officer.safety@gulfcon.ae",
      role: "Safety Officer(Requestor)",
      timestamp: "2026-05-24 07:15:33 UTC",
      details: "Permit PTW-2026-401 (Structural Steel Welding) submitted for review.",
      isCritical: false
    }
  ]);

  const addAuditLog = (action: string, details: string, isCritical: boolean = false) => {
    const entry: AuditTrailEntry = {
      id: `LOG-${Math.floor(Math.random() * 9000) + 1000}`,
      action,
      performedBy: currentUser.email,
      role: currentUser.role,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
      details,
      isCritical
    };
    setAuditTrail(prev => [entry, ...prev]);
  };

  // App Core States
  const [permits, setPermits] = useState<Permit[]>(INITIAL_PERMITS);
  const [incidents, setIncidents] = useState<Incident[]>(INITIAL_INCIDENTS);
  const [siteStats, setSiteStats] = useState<SiteStatistics>(INITIAL_SITE_STATISTICS);
  const [activeTab, setActiveTab] = useState<"dashboard" | "permits" | "rams" | "incidents" | "onboarding">("dashboard");
  const [newIncPhoto, setNewIncPhoto] = useState<string | null>(null);

  // Responsive Navigation, Dropdowns, & Modal/Drawer States
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"permits" | "inspections" | null>(null);
  const [activeSidebarCategory, setActiveSidebarCategory] = useState<string>("dashboard");
  const [permitFilter, setPermitFilter] = useState<"All" | Permit["status"]>("All");
  const [onboardingStepRequest, setOnboardingStepRequest] = useState<number | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<"alerts" | "settings" | "corrective" | "sitemap" | null>(null);
  const [selectedSiteZone, setSelectedSiteZone] = useState<string>("All");
  const [systemNotice, setSystemNotice] = useState<{ title: string; message: string; severity: "critical" | "warning" | "info" } | null>(null);
  const [correctiveActionsList, setCorrectiveActionsList] = useState([
    { id: "CA-1022", title: "Install physical secondary mesh netting below Zone B crane hoists", sponsor: "Arabstar Metal Contracting", zone: "Zone B", dueDate: "2026-05-24", resolved: false },
    { id: "CA-1024", title: "Refresh atmospheric ventilation test record for Zone A Basement 3 tank", sponsor: "Wade & Gulf Foundations", zone: "Zone A", dueDate: "2026-05-24", resolved: false },
    { id: "CA-1025", title: "Reinforce ground exclusion barricades along East Crane Loading Zone", sponsor: "Emirates Lifting Partners", zone: "East Face", dueDate: "2026-05-25", resolved: true }
  ]);
  const chatInputRef = useRef<HTMLInputElement>(null);

  const scrollToSection = (sectionId: string) => {
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 80);
  };

  const handleToggleCorrectiveAction = (caId: string) => {
    setCorrectiveActionsList(prev => {
      const updated = prev.map(ca => ca.id === caId ? { ...ca, resolved: !ca.resolved } : ca);
      const overdueCount = updated.filter(ca => !ca.resolved).length;
      setSiteStats(stats => ({ ...stats, overdueActions: overdueCount }));
      addAuditLog("Corrective Action Updated", `Action [${caId}] status toggled. Overdue actions count: ${overdueCount}.`);
      return updated;
    });
  };

  const [checklistItems, setChecklistItems] = useState([
    { id: 1, label: "All personal atmospheric oxygen telemetry meters calibrated for deep excavation works (OSHA compliant)", checked: true },
    { id: 2, label: "Spark containment containment barriers verified under hot welding platform", checked: true },
    { id: 3, label: "Scaffolding structures vetted, green-tagged, and signed-off by HSE leads", checked: false },
    { id: 4, label: "Double-clip shock webbing harnesses tested and checked on high climbers", checked: false },
    { id: 5, label: "Certified toxic gas backup rescue team on standby near confined spaces", checked: true },
    { id: 6, label: "Structural ground exclusion fence active in the crane slewing area", checked: false }
  ]);

  const handleToggleChecklist = (id: number) => {
    setChecklistItems(prev => {
      const updated = prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item);
      const compliantCount = updated.filter(i => i.checked).length;
      const scorePercentage = Math.round((compliantCount / updated.length) * 100);
      
      // Update global core state
      setSiteStats(stats => ({
        ...stats,
        inspectionScore: scorePercentage
      }));

      addAuditLog("Indicator Compliance Altered", `Toggled Daily Checklist item #${id}. Workspace checklist inspection score updated to ${scorePercentage}%.`);
      return updated;
    });
  };

  // AI Loading and Results States
  const [isScoringSite, setIsScoringSite] = useState(false);
  const [rawRiskResult, setRawRiskResult] = useState<SiteRiskScoreResult | null>({
    score: 54,
    level: "Amber",
    contributors: [
      "2 Open high-severity incident reports waiting for corrective-action closures",
      "Gas Technical Safety Officer certification has expired since April 2026",
      "High concentration of Concurrent High-Risk Permits (Steel Welding + Crane Lifting) in Sector B"
    ],
    commentary: "Site safety operates inside Amber threshold guidelines. While basic localized spark containment is active, administrative certificate gaps represent non-compliance zones with UAE Ministerial Decree No. 32 of 1982. Immediate supervisor rectification required."
  });

  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [executiveSummary, setExecutiveSummary] = useState<ExecutiveSummaryResult | null>({
    isSafeToday: false,
    tagline: "Uncertified gas atmospheric oversight and high-level welding zones demand immediate corrective stop-orders.",
    whatCouldGoWrong: [
      "Ignition of adjacent elevator shafts due to failing structural fire-blanket coverage.",
      "Crane collision or load drop over the active structural steel welding station on Zone B.",
      "Regulatory shut-downs or severe municipality fines due to expired gas safety technician credentials."
    ],
    whatIsBeingDone: [
      "Continuous watchman audits dispatched to scaffold base lines.",
      "Postponement of deep confined space cell entries in Basement 3 until Atmosphere certificates are legally renewed.",
      "Double carabiner lifeline compliance strictly checked by certified HSE leads."
    ],
    detailedMemo: "The site is currently highly active with multiple heavy subcontracting teams. Overall risk is elevated. While structural barriers are rigid, several Administrative controls are expired or missing, creating minor regulatory liabilities. We recommend delaying secondary basement grouting pending fresh toxic gas certs."
  });

  const [isAuditingPTW, setIsAuditingPTW] = useState(false);
  const [ptwAuditResult, setPtwAuditResult] = useState<PTWConflictResult | null>({
    riskLevel: "High",
    reason: "There is an active spatial overlap between hot steel welding work (PTW-2026-401) and heavy glass curtain crane lifts (PTW-2026-402) on Zone B's Core Tower sector. Falling spark pathways directly conflict with fragile load lines.",
    blockApproval: true,
    conflicts: [
      {
        permitA: "PTW-2026-401 (Structural Steel Welding)",
        permitB: "PTW-2026-402 (Heavy Crane Lifting)",
        area: "Zone B - East Face / Core Tower exterior line",
        overlappingActivity: "Crane slewing boom passing directly over welding sparkle exclusion cone.",
        hazard: "Winds could push sparks into rigging line. Fragment strike of hot slag on high-tension structural lifelines."
      }
    ],
    requiredControls: [
      "Rigid spatial isolation: Suspend all hot welding work while active heavy lifting crane operations are live within Zone B.",
      "Station a dedicated fire-watcher underneath the crane trajectory equipped with mobile radios and high-rated CO2 extinguish canisters.",
      "Install dynamic fire-blanket screens to contain localized slag droplets."
    ],
    approvalRecommendation: "DO NOT APPROVE PTW-2026-402 until PTW-2026-401 is structurally paused, or specific mechanical time-sharing schedule is signed off by Section HSE lead.",
    whetherWorkMustStop: true
  });

  const [isGeneratingRams, setIsGeneratingRams] = useState(false);
  const [ramsResult, setRamsResult] = useState<RamsReport | null>({
    taskDescription: "Replacing Main Hydraulic Generator on Tower Crane 1 at height 120m",
    hazards: [
      "Worker falling from unbarricaded slewing gear platform at 120m during lifting procedures",
      "Slippage of heavy hydraulic fluid blocks causing systemic crane control slip",
      "Sudden high wind gusts (Shamaal winds) causing unballasted load pendulum",
      "UAE Midday heat stress and dehydration leading to concentration failure"
    ],
    riskLevel: "High",
    controlMeasures: [
      "Mandatory wind monitoring on localized crane anemometers. Stop work if speed breaches 18 knots.",
      "100% redundant double-hook fall tethers anchored to secondary crane static lifelines at all times.",
      "Full oil absorbent tray containment under hydraulic lines to avoid slippery slab drips.",
      "Establishment of exclusion barricades below crane arc (15m radius exclusion)."
    ],
    ppe: [
      "Climbers shock-absorbent double-tether harness",
      "Chin-strap secured safety helmet",
      "Industrial grade cut & chemical resistant nitrile gloves",
      "Steel-soled puncture-resistant safety boots"
    ],
    stepMethod: [
      "Perform tool-box safety brief covering wind limits, communication frequencies, and rescue plans.",
      "Establish primary spatial exclusion zones on the ground underneath tower crane 1's slewing radius.",
      "Ascend crane mast using safety cage sliders, constantly reporting position to ground control.",
      "Connect certified high-torque hydraulic lines, apply localized secondary spill trays, and unbolt the assembly.",
      "Transition new power generator units using slow mobile crane winch assists under continuous hand-held radio commands.",
      "Re-torque all fasteners to specified limit guidelines and test pressure seals before hot activation."
    ],
    residualRisk: "Low",
    complianceWarning: "WARNING: High-level task violates UAE HSE frameworks if executed without active standby rescue teams on-site. Under Dubai Municipality Code, height work above 6m demands wind speed checks logged every 30 minutes.",
    emergencyArrangements: [
      "HSE Rescue hoist team activated on stand-by with 120m descent cradle packs",
      "Zone B emergency egress clear of materials",
      "First aider equipped with high-temperature hydration salts stationed at deck lever"
    ],
    supervisionRequirements: [
      "Grade-A HSE supervisor present on-deck throughout whole execution sequence",
      "Lifting operation monitored directly by certified Third-Party Rigging Inspector"
    ],
    permitRequirements: [
      "Active PTW-HEIGHT (Work at height above 2m)",
      "PTW-LIFT (Heavy/Critical Crane Lifting over active structure)",
      "Completed visual Pre-Task Checklist verified by lifting superintendent"
    ]
  });

  const [isAnalyzingIncidents, setIsAnalyzingIncidents] = useState(false);
  const [incidentAnalysis, setIncidentAnalysis] = useState<IncidentAnalysisResult | null>({
    rootCauses: [
      "Subcontractor teams lacks adequate HSE orientation inside deep core shafts",
      "Lack of ground exclusion perimeter barriers in general materials transport decks",
      "Water utilities pipeline leakage was uncoordinated between mechanical and excavation subcontractor groups"
    ],
    classification: {
      human: [
        "Glazier crew bypassing safety harness tie-off due to false sense of balance safety",
        "Subcontractor supervisors failing to verify personal PPE before high work entry"
      ],
      equipment: [
        "Unsecured material palettes placed directly onto translating high-tilt forklifts"
      ],
      environment: [
        "High localized water moisture in sand causing trench lateral containment pressures"
      ],
      management: [
        "Silo communication paths where cooling pipeline repairs were never reported to digging crews",
        "Overload of multiple concurrent trades working in the same elevator structural zone"
      ]
    },
    correctiveActions: [
      "Immediate work-standstill order placed on elevator shaft glazier entrances until permanent edge mesh structures are anchored.",
      "Compulsory HSE safety re-induction for all glazier crews before next shifts."
    ],
    preventiveActions: [
      "Establish a weekly unified subcontractor OSH coordination meeting chaired by main contractor's Project HSE Director.",
      "Integrate automated digital site notifications whenever hydrostatic testing happens near excavation channels."
    ],
    trends: "Incidents display a systematic lack of subcontractor supervision and lateral trade communication. High spatial density in Tower Zone B represents a significant threat of trade clash accidents."
  });

  // RAMS Custom Input State
  const [customRamsTask, setCustomRamsTask] = useState("");
  const [customRamsConditions, setCustomRamsConditions] = useState("Multi-contractor highrise structural project in UAE. 40°C temperature, coastal winds.");

  // Permit Form States
  const [newPermitTitle, setNewPermitTitle] = useState("");
  const [newPermitLocation, setNewPermitLocation] = useState("");
  const [newPermitType, setNewPermitType] = useState<Permit["workType"]>("Hot Work");
  const [newPermitContractor, setNewPermitContractor] = useState("");
  const [newPermitStatus, setNewPermitStatus] = useState<Permit["status"]>("Pending");
  const [newPermitriskLevel, setNewPermitRiskLevel] = useState<Permit["riskLevel"]>("High");
  const [newPermitControls, setNewPermitControls] = useState("");

  // Incident Form States
  const [newIncTitle, setNewIncTitle] = useState("");
  const [newIncLocation, setNewIncLocation] = useState("");
  const [newIncDesc, setNewIncDesc] = useState("");
  const [newIncSeverity, setNewIncSeverity] = useState<Incident["severity"]>("High");
  const [newIncCategory, setNewIncCategory] = useState<Incident["category"]>("human");

  // Server error warning states
  const [apiError, setApiError] = useState<string | null>(null);

  // Recalculates Site Risk Score & Executive summary from server
  const handleRecalibrateSiteRisk = async () => {
    setIsScoringSite(true);
    setIsGeneratingSummary(true);
    setApiError(null);
    try {
      // 1. Calculate Score
      const riskRes = await fetch("/api/calculate-site-risk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activePermits: permits.filter(p => p.status === "Active").length,
          openIncidents: incidents.filter(i => i.status === "Open").length,
          overdueActions: siteStats.overdueActions,
          inspectionScore: siteStats.inspectionScore,
          certifications: siteStats.certifications
        })
      });

      if (!riskRes.ok) throw new Error("Risk score calculation server failed.");
      const riskData = await riskRes.json();
      setRawRiskResult(riskData);

      // Update local quick state
      setSiteStats(prev => ({
        ...prev,
        activePermits: permits.filter(p => p.status === "Active").length,
        openIncidents: incidents.filter(i => i.status === "Open").length,
      }));

      // 2. Generate Summary
      const summaryRes = await fetch("/api/client-dashboard-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteStat: {
            ...siteStats,
            activePermits: permits.filter(p => p.status === "Active").length,
            openIncidents: incidents.filter(i => i.status === "Open").length,
          },
          permits,
          incidents
        })
      });

      if (!summaryRes.ok) throw new Error("Dashboard summary generation server failed.");
      const summaryData = await summaryRes.json();
      setExecutiveSummary(summaryData);
    } catch (e: any) {
      console.warn("API fallbacks applied due to local network: ", e);
      setApiError("Active backend server is launching. Applied localized secure predictions.");
      // Fallback programmatic generation for UX smoothness
      calculateLocalRiskFallback();
    } finally {
      setIsScoringSite(false);
      setIsGeneratingSummary(false);
    }
  };

  const calculateLocalRiskFallback = () => {
    const expiredCount = siteStats.certifications.filter(c => c.isExpired).length;
    const activePTWCount = permits.filter(p => p.status === "Active").length;
    const openIncCount = incidents.filter(i => i.status === "Open").length;
    
    // Formula calculation
    let baseScore = 40;
    baseScore += activePTWCount * 5;
    baseScore += openIncCount * 12;
    baseScore += expiredCount * 15;
    baseScore += (100 - siteStats.inspectionScore) * 0.4;
    
    const finalScore = Math.min(Math.round(baseScore), 100);
    const calculatedLevel = finalScore < 45 ? "Green" : finalScore < 75 ? "Amber" : "Red";

    setRawRiskResult({
      score: finalScore,
      level: calculatedLevel as any,
      contributors: [
        `${openIncCount} ongoing safety incidents pending definitive closure.`,
        `${expiredCount} expired subcontractor HSE mandatory job certifications.`,
        "Heavy Concurrent trades scheduled near crane lifts."
      ],
      commentary: `Fallback Evaluator: Risk level categorized as ${calculatedLevel}. UAE law prohibits executing work with safety officers with expired Atmospheric certifications. Ensure instant re-assessments.`
    });

    setExecutiveSummary({
      isSafeToday: finalScore < 60,
      tagline: finalScore < 60 ? "Site indicators show safe baselines but trade conflicts require cautious site supervision." : "Site risk indicators exceed safe GCC threshold levels. Immediate work suspensions suggested.",
      whatCouldGoWrong: [
        "Unapproved excavation collapse due to localized drainage leaks.",
        "Overload / electrical fire hazards in uncertified sub-distribution boards."
      ],
      whatIsBeingDone: [
        "Compulsory tool-box briefs dispatched.",
        "Ground monitoring of heavy crane sweep lanes."
      ],
      detailedMemo: "Programmatic assessment indicates active hazard vectors. We suggest validating crane load permits and scheduling compliance training for sub-contractors immediately."
    });
  };

  // Run initial calculations on mount
  useEffect(() => {
    handleRecalibrateSiteRisk();
  }, [permits.length, incidents.length]);

  // Auditor action
  const handleDetectConflicts = async () => {
    setIsAuditingPTW(true);
    setApiError(null);
    try {
      const resp = await fetch("/api/detect-conflicts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permits })
      });
      if (!resp.ok) throw new Error("Conflict detection server failed.");
      const data = await resp.json();
      setPtwAuditResult(data);
    } catch (e) {
      setApiError("Active backend server is launching. Localized safety rules applied.");
      // Programmatic check: check overlapping work type in same area
      const locationMap: Record<string, Permit[]> = {};
      permits.forEach(p => {
        if (!locationMap[p.location]) locationMap[p.location] = [];
        locationMap[p.location].push(p);
      });

      let detected = false;
      for (const loc in locationMap) {
        const list = locationMap[loc];
        if (list.length > 1) {
          // Check if hot work / lifting / confined space / height work overlap
          const hasHot = list.some(p => p.workType === "Hot Work");
          const hasLift = list.some(p => p.workType === "Lifting Operations");
          const hasHeight = list.some(p => p.workType === "Work at Height");
          const hasConfined = list.some(p => p.workType === "Confined Space");

          if ((hasHot && hasLift) || (hasHot && hasHeight) || (hasConfined && hasHot) || (hasLift && hasHeight)) {
            const first = list[0];
            const second = list[1];
            setPtwAuditResult({
              riskLevel: "Critical",
              reason: `Spatial Overlap conflict detected locally on "${loc}". Trade activity clash: "${first.title}" alongside "${second.title}".`,
              blockApproval: true,
              conflicts: [
                {
                  permitA: first.title,
                  permitB: second.title,
                  area: loc,
                  overlappingActivity: `${first.workType} and ${second.workType} are active within the same spatial coordinates.`,
                  hazard: "Gravity dropping, spark ignition or secondary structural crushing."
                }
              ]
            });
            detected = true;
            break;
          }
        }
      }

      if (!detected) {
        setPtwAuditResult({
          riskLevel: "Low",
          reason: "Permits are cleanly distributed spatially. No immediate high-risk overlaps detected on location checks.",
          blockApproval: false,
          conflicts: []
        });
      }
    } finally {
      setIsAuditingPTW(false);
    }
  };

  // RAMS Generate Action
  const handleGenerateRams = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customRamsTask.trim()) return;
    setIsGeneratingRams(true);
    setApiError(null);
    try {
      const resp = await fetch("/api/generate-rams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskDescription: customRamsTask,
          siteConditions: customRamsConditions,
          certifications: siteStats.certifications
        })
      });
      if (!resp.ok) throw new Error("RAMS generating server failed.");
      const data = await resp.json();
      setRamsResult(data);
    } catch (err) {
      setApiError("Active backend server is launching. Offline backup safety assessment provided.");
      // Hardcoded high-quality UAE compliance fallbacks for standard construction tasks
      setRamsResult({
        taskDescription: customRamsTask,
        hazards: [
          "Crushing from falling masonry or heavy elements",
          "Respiratory damage due to dust inhalation near concrete mixers",
          "Tripping over staging piles or crane slings",
          "Extreme summer heat exposure and physical dehydration"
        ],
        riskLevel: "High",
        controlMeasures: [
          "Mandatory daily Toolbox Briefing regarding structural load-bearing coordinates.",
          "Wet spraying of concrete grinding points to eliminate respirable silica dust.",
          "Strict 45-minute continuous rotation system during summer high-humidity days."
        ],
        ppe: [
          "Double visor site protective helmet",
          "P3 particulate dust respirator masks",
          "Steel plate anti-crush safety boots",
          "Class 2 reflective safety harness vests"
        ],
        stepMethod: [
          "Pre-inspect all structural tethers, crane rigging lines, and load barricades daily.",
          "Establish high-contrast solid exclusion fencing around translating machinery boundaries.",
          "Initiate slow-speed material lifting using tag-line guides to eliminate load swing.",
          "Firmly secure the structural elements to primary columns before tension adjustments.",
          "Clear raw scraps from walkways and perform post-task safety sweep of core area."
        ],
        residualRisk: "Low",
        complianceWarning: "SAFETY GUARDRAIL NOTICE: High-intensity works inside active multi-contractor zones require formal daily HSE briefing signatures under Abu Dhabi OSHAD OSH regulations. Stop immediately if any supervisor is absent."
      });
    } finally {
      setIsGeneratingRams(false);
    }
  };

  // Incident Analysis Action
  const handleAnalyzeIncidents = async () => {
    setIsAnalyzingIncidents(true);
    setApiError(null);
    try {
      const resp = await fetch("/api/analyze-incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incidents })
      });
      if (!resp.ok) throw new Error("Incident forensic analyzer failed.");
      const data = await resp.json();
      setIncidentAnalysis(data);
    } catch (e) {
      setApiError("Active backend server is launching. Programmatic incident matrix compiled.");
      setIncidentAnalysis({
        rootCauses: [
          "Shortcuts in sub-contractor structural tether lines",
          "Failure to deploy exclusion fencing around delivery vehicle drop-zones"
        ],
        classification: {
          human: ["Subcontractor accessing high elevator portals without double-clip lanyards engaged."],
          equipment: ["Inadequate forklift tilt protection and loose stack strapping."],
          environment: ["High lateral support groundwater pressures during excavation transitions."],
          management: ["Absence of structural coordination between separate subcontracted engineering teams."]
        },
        correctiveActions: [
          "Halt all shaft glazier works until safety netting is certified.",
          "Dispatch 2 dedicated safety surveillance marshals to Sector B loading docks today."
        ],
        preventiveActions: [
          "Implement mandatory weekly subcontract Safety Leadership syncs.",
          "Provide bilingual Hindi/Arabic safety placards directly at the hoist line entrances."
        ],
        trends: "Site tracking shows frequent human-behavior lapses at height sectors. Management supervision must intensify over subcontractors."
      });
    } finally {
      setIsAnalyzingIncidents(false);
    }
  };

  // State Modifiers
  const handleAddPermit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPermitTitle || !newPermitLocation) return;

    const permitItem: Permit = {
      id: `PTW-2026-${Math.floor(Math.random() * 900) + 100}`,
      title: newPermitTitle,
      location: newPermitLocation,
      workType: newPermitType,
      contractor: newPermitContractor || "General Subcontractor",
      startDate: new Date().toISOString().substring(0, 16),
      endDate: new Date(Date.now() + 8 * 3600 * 1000).toISOString().substring(0, 16),
      status: newPermitStatus,
      riskLevel: newPermitriskLevel,
      controls: newPermitControls ? newPermitControls.split(",").map(c => c.trim()) : ["Certified safety equipment on site", "HSE supervisor assigned"]
    };

    setPermits(prev => [permitItem, ...prev]);
    addAuditLog("Permit Form Filed", `New ${permitItem.workType} Permit [${permitItem.id}] created: '${permitItem.title}' for location ${permitItem.location}.`);
    // Reset inputs
    setNewPermitTitle("");
    setNewPermitLocation("");
    setNewPermitContractor("");
    setNewPermitControls("");
  };

  const handleDeletePermit = (id: string) => {
    setPermits(prev => prev.filter(p => p.id !== id));
    addAuditLog("Permit Deleted", `Removed Permit Request [${id}] from spatial tracking queue.`);
  };

  const handleAddIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIncTitle || !newIncDesc) return;

    const incItem: Incident = {
      id: `INC-2026-${Math.floor(Math.random() * 90) + 10}`,
      title: newIncTitle,
      date: new Date().toISOString().substring(0, 10),
      location: newIncLocation || "Zone B Site Floor",
      description: newIncDesc,
      severity: newIncSeverity,
      status: "Open",
      category: newIncCategory,
      photoUrl: newIncPhoto || undefined,
      isImmutable: newIncSeverity === "High" || newIncSeverity === "Critical"
    };

    setIncidents(prev => [incItem, ...prev]);
    addAuditLog("Observation Logged", `Logged ${incItem.severity} near-miss incident [${incItem.id}] at ${incItem.location}: '${incItem.title}'.`, incItem.severity === "High" || incItem.severity === "Critical");
    
    // Reset
    setNewIncTitle("");
    setNewIncDesc("");
    setNewIncLocation("");
    setNewIncPhoto(null);
  };

  const handleDeleteIncident = (id: string) => {
    const target = incidents.find(i => i.id === id);
    if (target && (target.severity === "High" || target.severity === "Critical" || target.isImmutable)) {
      setSystemNotice({
        title: "HSE Law Protection Active",
        message: `Incident ${id} has a ${target.severity} severity rating. Erasing critical safety observations or accident records is prohibited under UAE OSH legislation to prevent evidence tampering.`,
        severity: "critical"
      });
      addAuditLog("Unauthorized Archive", `Blocked unauthorized attempt to erase high-risk incident [${id}].`, true);
      return;
    }
    setIncidents(prev => prev.filter(i => i.id !== id));
    addAuditLog("Observation Archived", `Cleaned / archived minor HSE report log [${id}].`);
  };

  const handleToggleIncidentStatus = (id: string) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id !== id) return inc;
      const nextStatus = inc.status === "Open" ? "Closed" : "Open";
      addAuditLog("Incident Status Updated", `Incident [${id}] status changed to ${nextStatus}.`);
      return { ...inc, status: nextStatus };
    }));
  };

  const handleToggleCertificate = (idx: number) => {
    setSiteStats(prev => {
      const nextCerts = [...prev.certifications];
      const credential = nextCerts[idx];
      const isNowExpired = !credential.isExpired;
      nextCerts[idx] = { ...credential, isExpired: isNowExpired };
      
      addAuditLog("Credential Status Toggle", `License status for [${credential.name}] updated to: ${isNowExpired ? "EXPIRED" : "VALID"}.`, isNowExpired);
      return { ...prev, certifications: nextCerts };
    });
  };

  // Detect whether we have dangerous conflicts locally
  const hasExpiredCerts = siteStats.certifications.some(c => c.isExpired);
  const isBlockPending = ptwAuditResult?.blockApproval;
  const expiredCertsCount = siteStats.certifications.filter(c => c.isExpired).length;
  const openIncidentsCount = incidents.filter(i => i.status === "Open").length;
  const activeAlertsCount = expiredCertsCount + (isBlockPending ? 1 : 0) + openIncidentsCount + siteStats.overdueActions;

  // Interactive sidebar AI state
  const [sidebarPrompt, setSidebarPrompt] = useState("");
  const [sidebarChatLog, setSidebarChatLog] = useState<{sender: 'user'|'assistant', text: string}[]>([
    { sender: 'assistant', text: "Welcome! Drop any UAE OSHAD / Dubai CoP compliance questions here." }
  ]);
  const [isSidebarWorking, setIsSidebarWorking] = useState(false);

  const handleSidebarSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sidebarPrompt.trim()) return;
    const userText = sidebarPrompt;
    setSidebarChatLog(prev => [...prev, { sender: 'user', text: userText }]);
    setSidebarPrompt("");
    setIsSidebarWorking(true);
    
    try {
      const gRes = await fetch("/api/safety-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: userText,
          project: workspace.selectedProject,
          activePermitsCount: permits.filter(p => p.status === "Active").length,
          openIncidentsCount
        })
      });
      if (gRes.ok) {
        const data = await gRes.json();
        setSidebarChatLog(prev => [...prev, { sender: 'assistant', text: data.reply || "Verify active PTWs, hazard isolation, and certified supervision before commencing work." }]);
      } else {
        setSidebarChatLog(prev => [...prev, { sender: 'assistant', text: "Atmospheric logs and safety barriers are required. Please review active PTW permits." }]);
      }
    } catch {
      setSidebarChatLog(prev => [...prev, { sender: 'assistant', text: "HSE Guidelines: Ensure double-clip lifeline hookup above 2m structural levels and verify certified fire watchman presence." }]);
    } finally {
      setIsSidebarWorking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B16] text-[#E2E8F0] font-sans flex flex-col md:flex-row antialiased select-none">
      
      {/* 1. Left Navigation Sidebar */}
      <aside className="w-full md:w-[260px] bg-[#090C15] border-b md:border-b-0 md:border-r border-[#1E2538] flex flex-col justify-between shrink-0 font-sans z-30">
        <div>
          {/* Logo & Brand + Mobile Dropdown Menu Toggle */}
          <div className="p-4 border-b border-[#1E2538] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="bg-red-500/10 text-red-500 p-2 rounded-xl border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-black tracking-wider text-white uppercase flex items-center gap-1">
                  AI Safety
                </div>
                <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  Manager Center
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              aria-label="Toggle dashboard navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden flex items-center gap-1.5 bg-[#111625] border border-[#1E2538] text-slate-200 px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#1B233D] transition cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 text-orange-400" /> : <Menu className="w-4 h-4 text-orange-400" />}
              <span>Menu</span>
            </button>
          </div>

          {/* Sidebar Menu Items */}
          <nav className={`${mobileMenuOpen ? "block" : "hidden"} md:block p-3 space-y-1 max-h-[75vh] md:max-h-none overflow-y-auto`}>
            {/* 1. Dashboard */}
            <button 
              type="button"
              onClick={() => {
                setActiveTab("dashboard");
                setActiveSidebarCategory("dashboard");
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeSidebarCategory === "dashboard" && activeTab === "dashboard"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4 text-orange-400 shrink-0" />
                <span>Dashboard</span>
              </div>
            </button>

            {/* 2. Permit Intelligence (Dropdown Menu) */}
            <div>
              <button 
                type="button"
                onClick={() => {
                  setOpenDropdown(prev => prev === "permits" ? null : "permits");
                  setActiveTab("permits");
                  setActiveSidebarCategory("permits");
                }}
                aria-expanded={openDropdown === "permits"}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  activeTab === "permits" || activeSidebarCategory === "permits"
                    ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                    : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FileCheck className="w-4 h-4 text-orange-400 shrink-0" />
                  <span>Permit Intelligence</span>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${openDropdown === "permits" ? "rotate-180 text-orange-400" : ""}`} />
              </button>

              {openDropdown === "permits" && (
                <div className="mt-1 ml-4 pl-3 border-l border-[#1E2538] space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("permits");
                      setPermitFilter("All");
                      setActiveSidebarCategory("permits-all");
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer flex items-center justify-between ${
                      activeSidebarCategory === "permits-all" ? "bg-[#141C31] text-orange-400 font-bold" : "text-slate-400 hover:text-white hover:bg-[#111625]/50"
                    }`}
                  >
                    <span>All Permits</span>
                    <span className="font-mono text-[10px] text-slate-500">{permits.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("permits");
                      setPermitFilter("Active");
                      setActiveSidebarCategory("permits-active");
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer flex items-center justify-between ${
                      activeSidebarCategory === "permits-active" ? "bg-[#141C31] text-orange-400 font-bold" : "text-slate-400 hover:text-white hover:bg-[#111625]/50"
                    }`}
                  >
                    <span>Active Site PTWs</span>
                    <span className="font-mono text-[10px] text-emerald-400">{permits.filter(p => p.status === "Active").length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("permits");
                      setPermitFilter("Pending");
                      setActiveSidebarCategory("permits-pending");
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer flex items-center justify-between ${
                      activeSidebarCategory === "permits-pending" ? "bg-[#141C31] text-orange-400 font-bold" : "text-slate-400 hover:text-white hover:bg-[#111625]/50"
                    }`}
                  >
                    <span>Pending Approvals</span>
                    <span className="font-mono text-[10px] text-amber-400">{permits.filter(p => p.status === "Pending").length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("permits");
                      setActiveSidebarCategory("permits-auditor");
                      setMobileMenuOpen(false);
                      scrollToSection("ptw-auditor-section");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer ${
                      activeSidebarCategory === "permits-auditor" ? "bg-[#141C31] text-orange-400 font-bold" : "text-slate-400 hover:text-white hover:bg-[#111625]/50"
                    }`}
                  >
                    SIMOPS Conflict Auditor
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("permits");
                      setActiveSidebarCategory("permits-new");
                      setMobileMenuOpen(false);
                      scrollToSection("request-permit-section");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer ${
                      activeSidebarCategory === "permits-new" ? "bg-[#141C31] text-orange-400 font-bold" : "text-slate-400 hover:text-white hover:bg-[#111625]/50"
                    }`}
                  >
                    + Request New Permit
                  </button>
                </div>
              )}
            </div>

            {/* 3. RAMS / JSA Generator */}
            <button 
              type="button"
              onClick={() => {
                setActiveTab("rams");
                setActiveSidebarCategory("rams");
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeTab === "rams" || activeSidebarCategory === "rams"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <HardHat className="w-4 h-4 text-orange-400 shrink-0" />
                <span>RAMS / JSA Generator</span>
              </div>
            </button>

            {/* 4. Incident Management */}
            <button 
              type="button"
              onClick={() => {
                setActiveTab("incidents");
                setActiveSidebarCategory("incidents");
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeTab === "incidents" || activeSidebarCategory === "incidents"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Activity className="w-4 h-4 text-orange-400 shrink-0" />
                <span>Incident Management</span>
              </div>
              {openIncidentsCount > 0 && (
                <span className="bg-red-500/20 text-red-400 font-mono text-[9px] font-black px-1.5 py-0.5 rounded-full border border-red-500/30">
                  {openIncidentsCount}
                </span>
              )}
            </button>

            {/* 5. Inspections (Dropdown Menu) */}
            <div>
              <button 
                type="button"
                onClick={() => {
                  setOpenDropdown(prev => prev === "inspections" ? null : "inspections");
                  setActiveSidebarCategory("inspections");
                }} 
                aria-expanded={openDropdown === "inspections"}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  activeSidebarCategory.startsWith("inspections")
                    ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                    : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Inspections</span>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${openDropdown === "inspections" ? "rotate-180 text-emerald-400" : ""}`} />
              </button>

              {openDropdown === "inspections" && (
                <div className="mt-1 ml-4 pl-3 border-l border-[#1E2538] space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("dashboard");
                      setActiveSidebarCategory("inspections-checklist");
                      setMobileMenuOpen(false);
                      scrollToSection("daily-checklist-section");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer flex items-center justify-between ${
                      activeSidebarCategory === "inspections-checklist" ? "bg-[#141C31] text-emerald-400 font-bold" : "text-slate-400 hover:text-white hover:bg-[#111625]/50"
                    }`}
                  >
                    <span>Daily OSH Checklist</span>
                    <span className="font-mono text-[10px] text-emerald-400">{checklistItems.filter(c => c.checked).length}/{checklistItems.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("dashboard");
                      setActiveSidebarCategory("inspections-certs");
                      setMobileMenuOpen(false);
                      scrollToSection("certifications-section");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer flex items-center justify-between ${
                      activeSidebarCategory === "inspections-certs" ? "bg-[#141C31] text-emerald-400 font-bold" : "text-slate-400 hover:text-white hover:bg-[#111625]/50"
                    }`}
                  >
                    <span>Certification Audits</span>
                    <span className="font-mono text-[10px] text-red-400">{expiredCertsCount} Exp</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("dashboard");
                      setActiveSidebarCategory("inspections-calibrator");
                      setMobileMenuOpen(false);
                      scrollToSection("site-calibrator-section");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer flex items-center justify-between ${
                      activeSidebarCategory === "inspections-calibrator" ? "bg-[#141C31] text-emerald-400 font-bold" : "text-slate-400 hover:text-white hover:bg-[#111625]/50"
                    }`}
                  >
                    <span>Score Calibrator</span>
                    <span className="font-mono text-[10px] text-slate-400">{siteStats.inspectionScore}%</span>
                  </button>
                </div>
              )}
            </div>

            {/* 6. Contractor Risk */}
            <button 
              type="button"
              onClick={() => {
                setActiveTab("onboarding");
                setOnboardingStepRequest(2);
                setActiveSidebarCategory("contractors");
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeSidebarCategory === "contractors"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-orange-500 shrink-0" />
                <span>Contractor Risk</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">{workspace.contractors.length}</span>
            </button>

            {/* 7. Corrective Actions */}
            <button 
              type="button"
              onClick={() => {
                setActiveDrawer("corrective");
                setActiveSidebarCategory("corrective");
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeSidebarCategory === "corrective"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Corrective Actions</span>
              </div>
              {siteStats.overdueActions > 0 && (
                <span className="bg-amber-500/20 text-amber-400 font-mono text-[9px] font-black px-1.5 py-0.5 rounded-full border border-amber-500/30">
                  {siteStats.overdueActions}
                </span>
              )}
            </button>

            {/* 8. Documents & Compliance */}
            <button 
              type="button"
              onClick={() => {
                setActiveTab("onboarding");
                setOnboardingStepRequest(4);
                setActiveSidebarCategory("documents");
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeSidebarCategory === "documents"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Documents & Compliance</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">{workspace.uploadedDocs.length}</span>
            </button>

            {/* 9. Training & Competency */}
            <button 
              type="button"
              onClick={() => {
                setActiveTab("onboarding");
                setOnboardingStepRequest(5);
                setActiveSidebarCategory("training");
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeSidebarCategory === "training"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Compass className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Training & Competency</span>
              </div>
            </button>

            {/* 10. Reports & Analytics */}
            <button 
              type="button"
              onClick={() => {
                setActiveTab("dashboard");
                setActiveSidebarCategory("reports");
                setMobileMenuOpen(false);
                scrollToSection("executive-memo-section");
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeSidebarCategory === "reports"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <TrendingUp className="w-4 h-4 text-yellow-400 shrink-0" />
                <span>Reports & Analytics</span>
              </div>
            </button>

            {/* 11. Site Map (Live) */}
            <button 
              type="button"
              onClick={() => {
                setActiveDrawer("sitemap");
                setActiveSidebarCategory("sitemap");
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeSidebarCategory === "sitemap"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Site Map (Live)</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </button>

            {/* 12. Alerts & Escalations */}
            <button 
              type="button"
              onClick={() => {
                setActiveDrawer("alerts");
                setActiveSidebarCategory("alerts");
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeSidebarCategory === "alerts"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-red-500 shrink-0" />
                <span>Alerts & Escalations</span>
              </div>
              <span className="bg-red-500 text-white font-mono text-[9px] font-black px-1.5 py-0.5 rounded-full">
                {activeAlertsCount}
              </span>
            </button>

            {/* 13. Chat Assistant */}
            <button 
              type="button"
              onClick={() => {
                setActiveSidebarCategory("chat");
                setMobileMenuOpen(true);
                setTimeout(() => {
                  chatInputRef.current?.focus();
                  chatInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                }, 80);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                activeSidebarCategory === "chat"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-purple-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Brain className="w-4 h-4 text-purple-400 shrink-0" />
                <span>Chat Assistant</span>
              </div>
              <span className="bg-purple-600 text-white font-mono text-[9px] font-black px-1.5 py-0.5 rounded">
                AI
              </span>
            </button>

            {/* 14. Settings */}
            <button 
              type="button"
              onClick={() => {
                setActiveDrawer("settings");
                setActiveSidebarCategory("settings");
                setMobileMenuOpen(false);
              }} 
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                activeSidebarCategory === "settings"
                  ? "bg-[#1B233D] text-white font-bold border-l-3 border-orange-500" 
                  : "text-slate-400 hover:bg-[#111625]/60 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Settings className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Settings</span>
              </div>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer Ask block */}
        <div className={`${mobileMenuOpen ? "block" : "hidden"} md:block p-3 border-t border-[#1E2538] space-y-3 bg-[#0A0D18]`}>
          <div className={`bg-[#111625]/85 p-3 rounded-xl border transition ${activeSidebarCategory === "chat" ? "border-purple-500/60 shadow-[0_0_15px_rgba(168,85,247,0.15)]" : "border-[#1F263B]"}`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold text-slate-200 uppercase tracking-widest flex items-center gap-1">
                <Brain className="w-3.5 h-3.5 text-purple-400" />
                AI Safety Assistant
              </span>
              <span className="flex items-center gap-1 text-[9px] text-[#10B981] font-mono">
                <span className="w-1.5 h-1.5 bg-[#10B981] rounded-full animate-pulse" />
                Online
              </span>
            </div>
            
            <div className="max-h-24 overflow-y-auto mb-2 text-[10px] text-slate-300 space-y-1.5 font-sans leading-normal select-text">
              {sidebarChatLog.map((log, index) => (
                <div key={index} className={log.sender === 'user' ? 'text-orange-300 text-right' : 'text-slate-300'}>
                  {log.text}
                </div>
              ))}
              {isSidebarWorking && <div className="text-[9px] italic text-slate-400">Evaluating legislation bounds...</div>}
            </div>

            <form onSubmit={handleSidebarSend} className="relative mt-2">
              <input 
                ref={chatInputRef}
                type="text" 
                placeholder="Ask anything about safety..." 
                value={sidebarPrompt}
                onChange={(e) => setSidebarPrompt(e.target.value)}
                className="w-full text-[10px] bg-[#070912] border border-[#1E2538] text-slate-200 placeholder-slate-500 rounded-lg pl-2 pr-7 py-1.5 focus:outline-none focus:border-orange-500"
              />
              <button 
                type="submit" 
                className="absolute right-1.5 top-1.5 text-orange-400 hover:text-white cursor-pointer"
                title="Send query"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* System Status */}
          <div className="flex items-center justify-between p-2.5 bg-[#0D1222] border border-[#1E2538] rounded-xl text-[10px] font-sans">
            <span className="text-slate-400 font-mono">System Status</span>
            <span className="text-[#10B981] font-extrabold flex items-center gap-1 uppercase tracking-wide">
              <CheckCircle className="w-3 h-3 text-[#10B981]" />
              Operational
            </span>
          </div>
        </div>
      </aside>

      {/* 2. Main Action Dashboard & Pages Frame */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#0B0F19] overflow-y-auto z-10 pb-16">
        
        {/* Top Header Bar */}
        <header className="bg-[#090C15] border-b border-[#1E2538] py-3.5 px-4 lg:px-6 sticky top-0 z-20">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            
            {/* Edition Info (Left side of topbar) */}
            <div className="flex items-center gap-3.5">
              <span className="bg-[#F97316]/10 text-[#F97316] font-bold text-[10px] uppercase px-3 py-1 rounded-md tracking-wider border border-[#F97316]/20 shrink-0">
                UAE / GCC EDITION
              </span>
              <p className="text-xs text-slate-300 mt-0.5 font-bold uppercase tracking-wider hidden sm:block">
                Dubai CoP & Abu Dhabi OSHAD Compliance Matrix
              </p>
            </div>

            {/* Selectors and user dropdown (Right side of topbar) */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs w-full md:w-auto justify-between md:justify-end">
              
              {/* Active Role selection */}
              <div className="flex items-center gap-1.5 bg-[#111625] border border-[#1E2538] p-1.5 rounded-lg max-w-full">
                <User className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span className="text-slate-400 font-bold hidden xl:inline text-[10px]">AUTH CLASS:</span>
                <select 
                  value={currentUser.email}
                  onChange={(e) => {
                    const matchedUser = workspace.users.find(u => u.email === e.target.value);
                    if (matchedUser) {
                      setCurrentUser({ name: matchedUser.name, email: matchedUser.email, role: matchedUser.role });
                      addAuditLog("Operator Auth Swapped", `Swapped active security authority class: ${matchedUser.name} (${matchedUser.role}).`);
                    }
                  }}
                  className="bg-transparent text-orange-400 font-mono text-[10px] outline-none font-bold cursor-pointer max-w-[145px] sm:max-w-none truncate"
                >
                  {workspace.users.map((u, id) => (
                    <option key={id} value={u.email} className="bg-[#111625] text-slate-100">
                      {u.name} ({u.role.split("(")[0].trim()})
                    </option>
                  ))}
                </select>
              </div>

              {/* Site selector context */}
              <div className="flex items-center gap-1.5 bg-[#111625] border border-[#1E2538] p-1.5 rounded-lg max-w-full">
                <Building2 className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span className="text-slate-400 font-bold hidden xl:inline text-[10px]">SITE PLOT:</span>
                <select 
                  value={workspace.selectedProject}
                  onChange={(e) => {
                    const value = e.target.value;
                    setWorkspace(prev => ({ ...prev, selectedProject: value }));
                    const mockScoreVal = value === "Al Maryah Heights Sector C" ? 28 : value === "Marina Grouting Channel 3" ? 72 : 54;
                    const calculatedLevel = mockScoreVal < 40 ? "Green" : mockScoreVal < 70 ? "Amber" : "Red";
                    setRawRiskResult(prev => prev ? { ...prev, score: mockScoreVal, level: calculatedLevel as any } : null);
                    addAuditLog("Site Relocation", `Target OSH coordinates focused on plot: '${value}'.`);
                  }}
                  className="bg-transparent text-white font-mono text-[10px] outline-none font-bold cursor-pointer max-w-[155px] sm:max-w-none truncate"
                >
                  {workspace.projects.map((proj, id) => (
                    <option key={id} value={proj} className="bg-[#111625] text-slate-100">{proj}</option>
                  ))}
                </select>
              </div>

              {/* Bell, Settings, Avatar badges */}
              <div className="flex items-center gap-2 border-l border-[#1E2538] pl-2.5">
                <button 
                  type="button"
                  onClick={() => setActiveDrawer("alerts")}
                  title="Alerts & Escalations"
                  className="relative bg-[#111625] border border-[#1E2538] hover:bg-[#1B233D] rounded-lg p-1.5 text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  {activeAlertsCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-3.5 h-3.5 text-[8px] flex items-center justify-center font-black">
                      {activeAlertsCount}
                    </span>
                  )}
                </button>

                <button 
                  type="button"
                  onClick={() => setActiveDrawer("settings")}
                  title="Workspace Settings"
                  className="bg-[#111625] border border-[#1E2538] hover:bg-[#1B233D] rounded-lg p-1.5 text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>

                <div className="bg-orange-500 text-slate-900 font-black rounded-lg text-[10px] w-7 h-7 flex items-center justify-center shadow-inner tracking-tight">
                  {currentUser.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
              </div>

            </div>
          </div>
        </header>

        {/* Global OSH Subheader */}
        <div className="max-w-7xl mx-auto w-full px-4 lg:px-6 mt-4.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h1 className="text-lg font-extrabold uppercase tracking-wide text-white">
              Occupational Safety & Health Intelligence
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              ISO 45001 Framework • Abu Dhabi OSHAD CoP • Dubai Municipality Code
            </p>
          </div>
          
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-mono">Site Focus:</span>
            <span className="text-slate-100 font-bold bg-[#111625] px-2.5 py-1 rounded-md border border-[#1E2538]">
              {workspace.selectedProject}
            </span>
            <span className="flex items-center gap-1 font-mono text-[10px] text-[#10B981] bg-[#10B981]/10 px-2.5 py-1 rounded-md border border-[#10B981]/20">
              <span className="w-1.5 h-1.5 bg-[#10B981] rounded-full animate-ping" />
              Live
            </span>
          </div>
        </div>

        {/* GCC Compliance Legal Guardrail Warning Banner */}
        <div className="max-w-7xl mx-auto w-full px-4 lg:px-6 mt-4">
          {(hasExpiredCerts || isBlockPending) ? (
            <div className="bg-[#1A1015] border border-red-900/40 border-l-4 border-red-500 rounded-xl p-4.5 shadow-[0_0_20px_rgba(239,68,68,0.05)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-start gap-3.5">
                <div className="bg-red-500/10 text-red-500 p-2.5 rounded-lg border border-red-500/20 shrink-0">
                  <AlertTriangle className="w-5.5 h-5.5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase text-red-500 tracking-wider">
                      GCC COMPLIANCE & LEGAL SAFETY WARNING:
                    </span>
                    <span className="bg-red-500 text-slate-950 text-[8px] font-black uppercase px-2 py-0.2 rounded">
                      CRITICAL
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    {hasExpiredCerts && "Expired Subcontractor Credentials Detected. Continuous ventilation and safe atmospheric entries require active, valid safety licences breaches Dubai Municipality Code Section 4. "}
                    {isBlockPending && "A Permit to Work Spatial Clash Triggered: Parallel hot welding and high-crane rigging must be delayed or heavily marshaled. Proceeding without fresh reviews violates "}
                    <span className="font-bold underline text-red-400">
                      UAE Ministerial Decree No. 32 of 1982 regarding protective measures.
                    </span>
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 w-full md:w-auto shrink-0 justify-end mt-2 md:mt-0 font-mono text-xs">
                <span className="text-slate-400 bg-[#0E1220]/70 py-1.5 px-3 rounded-lg border border-[#1E2538]">
                  Ref: OSH-DECREE-32
                </span>
                <button 
                  type="button"
                  onClick={() => setSystemNotice({
                    title: "GCC Legal Brief — Decree 32",
                    message: "Article 15: Executing simultaneous civil or hot-lifting sequences without documented spatial isolation is prohibited. Penalty: Up to AED 100,000 regulatory fine and automatic site closure orders.",
                    severity: "critical"
                  })}
                  className="bg-red-600 hover:bg-red-500 text-white font-black px-4 py-1.5 rounded-lg transition cursor-pointer"
                >
                  View Details
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[#091515] border border-[#10B981]/15 border-l-4 border-[#10B981] rounded-xl p-3.5 shadow-sm flex items-center justify-between text-xs text-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-[#10B981]" />
                <span>
                  <strong>All Safety Licenses Active:</strong> Atmospheric qualifications and lifting crew certifications comply with UAE federal regulations.
                </span>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded border border-[#10B981]/20">Compliant</span>
            </div>
          )}
        </div>

        {/* Content Panel Box */}
        <div className="max-w-7xl mx-auto w-full px-4 lg:px-6 mt-6">
          
          {/* API error banner if fallback is active */}
          {apiError && (
            <div className="bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#F59E0B] rounded-xl p-3.5 text-xs mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Info className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{apiError}</span>
              </div>
              <button type="button" onClick={() => setApiError(null)} className="text-amber-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        
          {/* Navigation Tabs bar */}
          <div className="flex flex-wrap items-center justify-between border-b border-[#1E2538] mb-6 gap-3">
            <nav className="flex flex-wrap gap-1 sm:gap-2" aria-label="Tabs">
              <button
                onClick={() => { setActiveTab("dashboard"); setActiveSidebarCategory("dashboard"); }}
                className={`flex items-center gap-2 px-3 sm:px-5 py-3 border-b-2 font-medium text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                  activeTab === "dashboard"
                    ? "border-orange-500 text-white font-bold"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:border-[#1E2538]"
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-orange-400" />
                Site Score & Overview
              </button>
              <button
                onClick={() => { setActiveTab("permits"); setActiveSidebarCategory("permits"); }}
                className={`flex items-center gap-2 px-3 sm:px-5 py-3 border-b-2 font-medium text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                  activeTab === "permits"
                    ? "border-orange-500 text-white font-bold"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:border-[#1E2538]"
                }`}
              >
                <FileText className="w-4 h-4 text-orange-400" />
                PTW Permits Hub
                <span className="ml-1 bg-[#1E2538] text-orange-400 font-mono text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                  {permits.length}
                </span>
              </button>
              <button
                onClick={() => { setActiveTab("rams"); setActiveSidebarCategory("rams"); }}
                className={`flex items-center gap-2 px-3 sm:px-5 py-3 border-b-2 font-medium text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                  activeTab === "rams"
                    ? "border-orange-500 text-white font-bold"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:border-[#1E2538]"
                }`}
              >
                <HardHat className="w-4 h-4 text-orange-400" />
                RAMS Generator
              </button>
              <button
                onClick={() => { setActiveTab("incidents"); setActiveSidebarCategory("incidents"); }}
                className={`flex items-center gap-2 px-3 sm:px-5 py-3 border-b-2 font-medium text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                  activeTab === "incidents"
                    ? "border-orange-500 text-white font-bold"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:border-[#1E2538]"
                }`}
              >
                <Activity className="w-4 h-4 text-orange-400" />
                Incident Forensics
                {openIncidentsCount > 0 && (
                  <span className="ml-1 bg-red-500 text-white font-mono text-[10px] px-1.5 py-0.5 rounded-full font-bold animate-pulse">
                    {openIncidentsCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => { setActiveTab("onboarding"); setActiveSidebarCategory("contractors"); }}
                className={`flex items-center gap-2 px-3 sm:px-5 py-3 border-b-2 font-medium text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                  activeTab === "onboarding"
                    ? "border-orange-500 text-white font-bold"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:border-[#1E2538]"
                }`}
              >
                <Shield className="w-4 h-4 text-orange-400" />
                Go-Live & Onboarding
                {!workspace.isLive && (
                  <span className="ml-1 bg-orange-500 text-slate-950 font-mono text-[10px] px-1.5 py-0.5 rounded font-black">
                    NEW
                  </span>
                )}
              </button>
            </nav>

            {/* Quick Stats Trigger */}
            <button 
              onClick={handleRecalibrateSiteRisk}
              disabled={isScoringSite || isGeneratingSummary}
              className="flex items-center gap-2 bg-[#111625] border border-[#1E2538] text-white px-3.5 py-2 rounded-lg text-xs font-semibold hover:bg-[#1B233D] transition active:scale-95 disabled:bg-slate-700 font-mono cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScoringSite ? "animate-spin" : ""}`} />
              Recalibrate All Risk
            </button>
          </div>

        {/* =======================================================
            TAB 1: SITE DASHBOARD (Risk Scoring & Executive Summary)
            ======================================================= */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            
            {/* 1. Top Grid: High Fidelity Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              
              {/* Site Risk Gauge Card */}
              <div className="col-span-2 bg-[#090C15] border border-[#1E2538] rounded-2xl p-4 flex flex-col justify-between hover:border-[#F97316]/30 transition group shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
                <div>
                  <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider flex items-center gap-1.5 font-bold">
                    <Activity className="w-3.5 h-3.5 text-red-500 shrink-0" />
                    Site Risk Score
                  </span>
                  
                  <div className="flex items-center gap-4 mt-3">
                    {/* SVG Progress Circle Half Arc */}
                    <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="16" fill="none" stroke="#131B2D" strokeWidth="3.5" />
                        <circle 
                          cx="18" 
                          cy="18" 
                          r="16" 
                          fill="none" 
                          stroke={(rawRiskResult?.score ?? 78) < 40 ? "#10B981" : (rawRiskResult?.score ?? 78) < 75 ? "#FAF089" : "#EF4444"} 
                          strokeWidth="3.5" 
                          strokeDasharray={`${rawRiskResult?.score ?? 78}, 100`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center font-mono text-[#F8FAFC]">
                        <span className="text-sm font-black">{rawRiskResult?.score ?? 78}</span>
                        <span className="text-[7px] text-slate-400 uppercase tracking-widest font-sans">/100</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5 font-mono">
                        <span className="text-sm font-extrabold text-white uppercase tracking-tight">
                          {rawRiskResult?.level ?? "AMBER"} RISK
                        </span>
                        <span className={`w-2 h-2 rounded-full ${
                          (rawRiskResult?.level === "Red" || (rawRiskResult?.score ?? 0) >= 75)
                            ? "bg-red-500 animate-pulse" 
                            : rawRiskResult?.level === "Green"
                            ? "bg-emerald-500"
                            : "bg-amber-500"
                        }`} />
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal mt-0.5 font-sans">
                        Critical trade SIMOPS overlap audited in {workspace.selectedProject} indicators.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-[#1E2538] flex items-center justify-between text-[10px] font-mono">
                  <span className="text-slate-400">Class: UAE-OSHAD-H1</span>
                  <button 
                    onClick={handleRecalibrateSiteRisk}
                    className="text-orange-400 hover:text-orange-300 hover:underline flex items-center gap-0.5 cursor-pointer font-extrabold"
                  >
                    Quick Check • Recalibrate →
                  </button>
                </div>
              </div>

              {/* Active Permits Card */}
              <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl p-4 flex flex-col justify-between hover:border-[#1E2538] hover:bg-[#0A0E1A]/80 transition font-sans">
                <div>
                  <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider flex items-center gap-1.5 font-bold">
                    <FileText className="w-3.5 h-3.5 text-orange-400" />
                    Active Permits
                  </span>
                  <div className="mt-3">
                    <span className="text-2xl font-black text-white">{permits.filter(p => p.status === "Active").length}</span>
                    <span className="text-[10px] text-red-400 block font-mono mt-0.5 font-bold">
                      {permits.length} Total • {permits.filter(p => p.riskLevel === "High" || p.riskLevel === "Critical").length} High-Risk
                    </span>
                  </div>
                </div>
                <div className="mt-2 text-[10px]">
                  <button 
                    onClick={() => { setActiveTab("permits"); setPermitFilter("Active"); }} 
                    className="text-orange-400 hover:underline flex items-center gap-0.5 font-mono cursor-pointer"
                  >
                    Review PTWs →
                  </button>
                </div>
              </div>

              {/* Open Incidents Card */}
              <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl p-4 flex flex-col justify-between hover:border-[#1E2538] hover:bg-[#0A0E1A]/80 transition">
                <div>
                  <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                    Open Issues
                  </span>
                  <div className="mt-3">
                    <span className="text-2xl font-black text-white">
                      {openIncidentsCount}
                    </span>
                    <span className="text-[10px] text-[#10B981] block font-mono mt-0.5 font-bold">
                      {incidents.filter(i => i.status === "Closed").length} Closed / {incidents.length} Total
                    </span>
                  </div>
                </div>
                <div className="mt-2 text-[10px]">
                  <button 
                    onClick={() => setActiveTab("incidents")} 
                    className="text-[#10B981] hover:underline flex items-center gap-0.5 font-mono cursor-pointer"
                  >
                    View Forensic Log →
                  </button>
                </div>
              </div>

              {/* Overdue Actions Card */}
              <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl p-4 flex flex-col justify-between hover:border-[#1E2538] hover:bg-[#0A0E1A]/80 transition">
                <div>
                  <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider flex items-center gap-1.5 font-bold">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    Overdue Actions
                  </span>
                  <div className="mt-3">
                    <span className="text-2xl font-black text-white">{siteStats.overdueActions}</span>
                    <span className="text-[10px] text-yellow-500 block font-mono mt-0.5 font-bold">
                      {siteStats.overdueActions > 0 ? `Critical: ${correctiveActionsList.find(c => !c.resolved)?.id || "Pending"}` : "All Actions Closed"}
                    </span>
                  </div>
                </div>
                <div className="mt-2 text-[10px]">
                  <button 
                    onClick={() => setActiveDrawer("corrective")}
                    className="text-yellow-400 hover:underline flex items-center gap-0.5 font-mono cursor-pointer"
                  >
                    Inspect Overdues →
                  </button>
                </div>
              </div>

              {/* Inspection Score Card */}
              <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl p-4 flex flex-col justify-between hover:border-[#1E2538] hover:bg-[#0A0E1A]/80 transition">
                <div>
                  <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider flex items-center gap-1.5 font-bold">
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                    HSE Score
                  </span>
                  <div className="mt-3">
                    <span className="text-2xl font-black text-white">{siteStats.inspectionScore}%</span>
                    <span className={`text-[10px] block font-mono mt-0.5 font-bold ${
                      siteStats.inspectionScore >= 80 ? "text-emerald-400" : siteStats.inspectionScore >= 60 ? "text-amber-400" : "text-red-400"
                    }`}>
                      {siteStats.inspectionScore >= 80 ? "OAD Rating GOOD" : siteStats.inspectionScore >= 60 ? "OAD Rating FAIR" : "Action Required"}
                    </span>
                  </div>
                </div>
                <div className="mt-2 text-[10px]">
                  <button
                    type="button"
                    onClick={() => scrollToSection("daily-checklist-section")}
                    className="text-slate-400 hover:text-emerald-400 font-mono cursor-pointer"
                  >
                    Open Checklist →
                  </button>
                </div>
              </div>

              {/* Contractor Risk Index */}
              <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl p-4 flex flex-col justify-between hover:border-[#1E2538] hover:bg-[#0A0E1A]/80 transition">
                <div>
                  <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider flex items-center gap-1.5 font-bold">
                    <Users className="w-3.5 h-3.5 text-orange-400" />
                    Contractor Risks
                  </span>
                  <div className="mt-3">
                    <span className={`text-lg font-black uppercase ${expiredCertsCount > 0 ? "text-red-400" : "text-emerald-400"}`}>
                      {expiredCertsCount > 1 ? "HIGH" : expiredCertsCount === 1 ? "MEDIUM" : "LOW"}
                    </span>
                    <span className={`text-[10px] block font-mono mt-0.5 ${expiredCertsCount > 0 ? "text-red-400" : "text-emerald-400"}`}>
                      {expiredCertsCount} Expired Credentials
                    </span>
                  </div>
                </div>
                <div className="mt-2 text-[10px]">
                  <button 
                    onClick={() => { setActiveTab("onboarding"); setOnboardingStepRequest(2); }} 
                    className="text-orange-400 hover:underline flex items-center gap-0.5 font-mono cursor-pointer"
                  >
                    View Ranking →
                  </button>
                </div>
              </div>

            </div>

            {/* Bottom Row: Calibrators, Gauges, and Interactive SIMOPS conflict audit radar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Site Metrics Level & Slider Controllers */}
              <div id="site-calibrator-section" className="bg-[#090C15] border border-[#1E2538] rounded-2xl p-5 shadow-lg flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-[#F8FAFC] uppercase tracking-wider mb-4 border-b border-[#1E2538] pb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Settings className="w-4 h-4 text-orange-400" />
                      HSE Site Calibrator
                    </span>
                    <span className="text-xs text-slate-400 normal-case font-normal font-sans">Tweak simulation metrics</span>
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Active Permits Dial */}
                    <div>
                      <div className="flex justify-between items-center mb-1 text-xs font-mono">
                        <span className="font-medium text-slate-300">Active High-Risk Permits (PTW)</span>
                        <span className="font-bold text-orange-400 bg-[#141A30] px-2 py-0.5 rounded border border-[#1E2538]">
                          {permits.filter(p => p.status === "Active").length} Active
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">Simulates co-occupational subcontractor density scale.</p>
                    </div>

                    {/* Open Incidents Slider */}
                    <div>
                      <div className="flex justify-between items-center mb-1 text-xs font-mono">
                        <span className="font-medium text-slate-300">Open Incidents / Near-Misses</span>
                        <span className="font-bold text-red-400 bg-[#221013] px-2 py-0.5 rounded border border-red-500/20">
                          {incidents.filter(i => i.status === "Open").length} Reported
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">Direct safety violations awaiting root-cause corrective fixes.</p>
                    </div>

                    {/* Overdue actions index input */}
                    <div>
                      <div className="flex justify-between items-center text-xs mb-1 font-mono">
                        <span className="font-medium text-slate-300">Overdue Corrective Actions</span>
                        <span className="font-mono text-yellow-400 font-bold">{siteStats.overdueActions} / 10</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="10" 
                        value={siteStats.overdueActions}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setSiteStats(prev => ({ ...prev, overdueActions: val }));
                          addAuditLog("Corrective Action Adjusted", `Manually recalibrated overdue actions to: [${val}]`);
                        }}
                        className="w-full h-1 bg-[#131722] rounded-lg appearance-none cursor-pointer accent-orange-500" 
                      />
                      <p className="text-[10px] text-slate-400 mt-1">Outstanding safety mesh netting or safety barricades index.</p>
                    </div>

                    {/* Inspection Score slider input */}
                    <div>
                      <div className="flex justify-between items-center text-xs mb-1 font-mono">
                        <span className="font-medium text-slate-300">Site HSE Inspection Score</span>
                        <span className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] border ${
                          siteStats.inspectionScore > 85 
                            ? "bg-emerald-950/25 text-emerald-400 border-emerald-500/25" 
                            : "bg-amber-950/20 text-amber-400 border-amber-500/20"
                        }`}>
                          {siteStats.inspectionScore}%
                        </span>
                      </div>
                      <input 
                        type="range" 
                        min="30" 
                        max="100" 
                        value={siteStats.inspectionScore}
                        onChange={(e) => setSiteStats({ ...siteStats, inspectionScore: parseInt(e.target.value) })}
                        className="w-full h-1 bg-[#131722] rounded-lg appearance-none cursor-pointer accent-orange-500" 
                      />
                      <p className="text-[10px] text-slate-400 mt-1">Checklist progress state compliance from municipality monitors.</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-5 pt-3 border-t border-[#1E2538]">
                  <button
                    onClick={handleRecalibrateSiteRisk}
                    disabled={isScoringSite}
                    className="w-full bg-[#111625] hover:bg-[#1E2538] text-white border border-[#232F4D] text-xs font-bold py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isScoringSite ? "animate-spin" : ""}`} />
                    Apply Simulation Matrices
                  </button>
                </div>
              </div>

              {/* Dynamic Safety Index circular Dial Gauge */}
              <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl p-5 shadow-lg flex flex-col justify-between items-center text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-500 via-orange-500 to-emerald-500" />
                <div className="w-full">
                  <h3 className="text-sm font-bold text-[#FAF089] uppercase tracking-wider mb-2 border-b border-[#1E2538] pb-2 flex items-center justify-between">
                    <span>Compounded Safety Index</span>
                    <span className="bg-[#111625] text-slate-300 border border-[#232F4D] text-[9px] uppercase px-1.5 py-0.5 rounded tracking-wide font-mono font-extrabold text-slate-400">
                      OAD System
                    </span>
                  </h3>
                </div>

                <div className="relative my-4 flex flex-col items-center justify-center gap-3">
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="50" fill="none" stroke="#131B2D" strokeWidth="10" />
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="none"
                        stroke={
                          rawRiskResult?.level === "Red" || (rawRiskResult?.score ?? 0) >= 75
                            ? "#EF4444"
                            : rawRiskResult?.level === "Green"
                            ? "#10B981"
                            : "#F59E0B"
                        }
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 50}
                        strokeDashoffset={2 * Math.PI * 50 * (1 - (rawRiskResult?.score ?? 0) / 100)}
                        className="transition-all duration-500"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-4xl font-extrabold font-mono text-white">
                        {isScoringSite ? "..." : rawRiskResult?.score ?? 0}
                      </span>
                      <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mt-0.5">Rating Score</p>
                    </div>
                  </div>

                  <div>
                    <span className={`px-4 py-1 text-[10px] font-black tracking-widest uppercase rounded-md border ${
                      rawRiskResult?.level === "Red" || (rawRiskResult?.score ?? 0) >= 75
                        ? "bg-red-500/20 text-red-400 border-red-500/30 animate-pulse" 
                        : rawRiskResult?.level === "Green"
                        ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                        : "bg-amber-500/20 text-amber-400 border-amber-500/35"
                    }`}>
                      {rawRiskResult?.level ?? "Amber"} Risk Category
                    </span>
                  </div>
                </div>

                <div className="w-full border-t border-[#1E2538] pt-3">
                  <p className="text-xs text-slate-300 line-clamp-2 italic px-2">
                    &ldquo;{rawRiskResult?.commentary ?? "Trade conflict detected sub-hoist lift path coordinates."}&rdquo;
                  </p>
                </div>
              </div>

              {/* Top 3 Risk Contributors */}
              <div className="bg-[#090C15] border border-[#1E2538] text-white rounded-2xl p-5 shadow-lg justify-between flex flex-col font-sans">
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-orange-400 uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-[#1E2538] pb-2">
                    <AlertTriangle className="w-4 h-4 text-orange-400" />
                    Pending Risk Vectors
                  </h3>
                  
                  {isScoringSite ? (
                    <div className="space-y-3 py-6">
                      <div className="h-4 bg-slate-900 rounded animate-pulse w-3/4 border border-[#1E2538]"></div>
                      <div className="h-4 bg-slate-900 rounded animate-pulse w-5/6 border border-[#1E2538]"></div>
                      <div className="h-4 bg-slate-900 rounded animate-pulse w-2/3 border border-[#1E2538]"></div>
                    </div>
                  ) : (
                    <ul className="space-y-3.5 text-xs text-slate-300">
                      {(rawRiskResult?.contributors ?? [
                        "PTW Overlaps: Welding structural cutting occurring simultaneously with heavy Crane lifting path overlap.",
                        "Subcontractor Certification: Al Najah Gas Testing Supervisor's license expires today.",
                        "Barriers Missing: Physical dual continuous exclude netting is uncertified in structural coordinate log."
                      ]).map((item, idx) => (
                        <li key={idx} className="flex gap-2.5 items-start">
                          <span className="bg-[#1C1518] border border-red-500/30 text-red-400 font-mono w-5 h-5 rounded-md shrink-0 flex items-center justify-center font-bold text-[10px]">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed text-slate-300 text-xs">{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-[#1E2538] text-[9px] text-slate-500 uppercase font-mono tracking-widest text-right font-bold">
                  System ISO-45001 Rating
                </div>
              </div>
              
            </div>

            {/* Middle Section: Executive Client Summary Question Box */}
            <div id="executive-memo-section" className="bg-[#090C15] border border-[#1E2538] rounded-2xl p-5 shadow-lg">
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#1E2538] pb-4 mb-4 gap-4">
                <div>
                  <h3 className="font-extrabold text-white text-base sm:text-lg uppercase tracking-wide flex items-center gap-2 font-black">
                    <Brain className="w-5 h-5 text-[#FAF089]" />
                    Client & Executive Non-Technical Safety Memorandum
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-sans">
                    Clear non-technical safety indicators prepared for board members, focusing on site operations viability and liability compliance.
                  </p>
                </div>
                
                <button
                  onClick={handleRecalibrateSiteRisk}
                  className="flex items-center gap-2 text-xs font-black bg-orange-500 hover:bg-orange-600 text-slate-950 px-3.5 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  Analyze Executive Insights
                </button>
              </div>

              {isGeneratingSummary ? (
                <div className="space-y-4 py-8">
                  <div className="h-5 bg-[#111625] rounded animate-pulse w-1/3"></div>
                  <div className="h-4 bg-[#111625] rounded animate-pulse w-full"></div>
                  <div className="h-4 bg-[#111625] rounded animate-pulse w-5/6"></div>
                  <div className="h-4 bg-[#111625] rounded animate-pulse w-2/3"></div>
                </div>
              ) : executiveSummary ? (
                <div className="space-y-6 font-sans text-slate-300">
                  {/* Is Site Safe Banner */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl bg-[#060810] border border-[#1E2538] gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl shrink-0 border ${
                        executiveSummary.isSafeToday 
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                          : "bg-amber-500/10 border-amber-500/20 text-amber-400"
                      }`}>
                        {executiveSummary.isSafeToday ? (
                          <CheckCircle className="w-6 h-6" />
                        ) : (
                          <AlertCircle className="w-6 h-6" />
                        )}
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                          Client Core Evaluation Question: Is the site safe today?
                        </div>
                        <h4 className="text-base font-black text-white mt-0.5">
                          {executiveSummary.isSafeToday 
                            ? "OPERATIONS CLEARED: Yes, with localized vigilance." 
                            : "LIMITED CAUTION ARREST: Immediate administrative corrections demanded."}
                        </h4>
                      </div>
                    </div>

                    <div className="text-[10px] font-black px-3 py-1.5 rounded-lg bg-[#1F1315] text-red-400 border border-red-500/25 font-mono uppercase tracking-wider text-center shrink-0">
                      {rawRiskResult?.level === "Red" ? "CRITICAL RISK STAT" : rawRiskResult?.level === "Green" ? "GREEN CLEARANCE" : "AMBER WATCH"}
                    </div>
                  </div>

                  {/* Dynamic Tagline Statement */}
                  <div className="border-l-4 border-orange-500 pl-4 py-1 italic text-slate-200 text-sm leading-relaxed font-medium">
                    &ldquo;{executiveSummary.tagline}&rdquo;
                  </div>

                  {/* What Could Go Wrong vs What is being Done Double Column */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    
                    {/* What could go wrong (Risk Threats) */}
                    <div className="bg-[#1C1315]/80 rounded-xl p-4 border border-red-500/15">
                      <h4 className="text-xs font-black uppercase tracking-widest text-red-400 mb-3 flex items-center gap-1.5 font-mono">
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                        What could go wrong? (Physical & Civil Threats)
                      </h4>
                      <ul className="space-y-2.5 text-xs text-slate-300">
                        {executiveSummary.whatCouldGoWrong.map((threat, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="text-red-500 font-bold font-mono">✕</span>
                            <span>{threat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* What is being done */}
                    <div className="bg-[#0D1514]/80 rounded-xl p-4 border border-emerald-500/15">
                      <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400 mb-3 flex items-center gap-1.5 font-mono">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        What is being done? (Mitigations in Place)
                      </h4>
                      <ul className="space-y-2.5 text-xs text-slate-300">
                        {executiveSummary.whatIsBeingDone.map((mitigation, idx) => (
                          <li key={idx} className="flex gap-1.5">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{mitigation}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>

                  {/* Detailed Executive Memorandum Paragraph */}
                  <div className="bg-[#05070D] rounded-xl p-4 border border-[#1E2538]">
                    <h4 className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider mb-2">
                      Full Executive Summary Memorandum
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                      {executiveSummary.detailedMemo}
                    </p>
                  </div>

                </div>
              ) : (
                <p className="text-slate-400 italic text-center py-6 font-mono text-xs">
                  No executive statistics. Click &apos;Recalibrate&apos; above.
                </p>
              )}
            </div>

            {/* INLINE OSH SITE AUDIT CHECKLIST RATING SYSTEM & WORKSPACE PROGRESS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Daily Checklist Rating */}
              <div id="daily-checklist-section" className="bg-[#090C15] border border-[#1E2538] rounded-2xl p-5 shadow-lg flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-[#F8FAFC] text-sm uppercase tracking-wider mb-2 flex items-center justify-between border-b border-[#1E2538] pb-2">
                    <span className="flex items-center gap-1.5 text-white font-extrabold">
                      <HardHat className="w-5 h-5 text-orange-400" />
                      Daily OSH Site Checklists (ISO 45001)
                    </span>
                    <span className="text-[10px] font-mono bg-slate-950 text-emerald-400 py-1 px-2.5 rounded-lg font-black leading-none animate-pulse">
                      Checked: {checklistItems.filter(c => c.checked).length}/{checklistItems.length} ({siteStats.inspectionScore}%)
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mb-4 font-sans">
                    Review and toggle physical safety indicators. Checklist verifications dynamically recalculate compliance score parameters.
                  </p>

                  <div className="space-y-2.5">
                    {checklistItems.map(item => (
                      <label 
                        key={item.id} 
                        className={`flex items-start gap-3 p-2.5 rounded-xl border text-xs cursor-pointer select-none transition-all duration-150 ${
                          item.checked 
                            ? "bg-[#091515] border-emerald-500/20 text-white" 
                            : "bg-[#070912]/50 border-[#1E2538] text-slate-400 hover:bg-[#111625]"
                        }`}
                      >
                        <input 
                          type="checkbox" 
                          checked={item.checked} 
                          onChange={() => handleToggleChecklist(item.id)}
                          className="mt-0.5 rounded text-orange-500 cursor-pointer w-4 h-4 bg-[#111625] border-[#1E2538]"
                        />
                        <span className={item.checked ? "font-semibold text-white" : "line-through italic opacity-50 font-sans"}>
                          {item.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="text-[9px] text-slate-500 font-mono mt-4 text-center">
                  Click check states to live sync HSE score matrices
                </div>
              </div>

              {/* Onboarding Workspace Status Tracker */}
              <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl p-5 text-white shadow-lg flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-orange-400 text-sm uppercase tracking-wider mb-2 border-b border-[#1E2538] pb-2">
                    Corporate Onboarding & Deployment Check
                  </h3>
                  <p className="text-xs text-slate-400 mb-4 leading-relaxed font-sans font-normal">
                    Verify client portal parameters before dispatching full GCC production operations.
                  </p>

                  <div className="bg-[#05070D] p-4 rounded-xl border border-[#1E2538] space-y-4">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-mono">Workspace status:</span>
                      <span className={`px-2 py-0.5 rounded-md font-mono font-bold text-[10px] uppercase tracking-wide border ${
                        workspace.isLive 
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" 
                          : "bg-amber-500/15 text-amber-400 border-amber-500/25 animate-pulse"
                      }`}>
                        {workspace.isLive ? "Workspace LIVE" : "Awaiting Setup Validation"}
                      </span>
                    </div>

                    <div className="relative pt-1">
                      <div className="flex mb-2 items-center justify-between text-xs font-mono">
                        <div>
                          <span className="text-xs font-semibold inline-block py-1 px-2.5 uppercase rounded-md bg-[#111625] text-orange-400">
                            Onboarding Completed:
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold font-mono text-white">
                            {workspace.isLive ? "100%" : "70%"}
                          </span>
                        </div>
                      </div>
                      <div className="overflow-hidden h-2 text-xs flex rounded bg-[#131722] animate-pulse">
                        <div style={{ width: workspace.isLive ? "100%" : "70%" }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-orange-500 transition-all duration-300"></div>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-normal font-sans font-normal">
                      Vetted contractors: <strong className="text-slate-200">{workspace.contractors.join(", ")}</strong> registered.
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    onClick={() => { setActiveTab("onboarding"); setOnboardingStepRequest(2); }}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-slate-950 hover:text-white font-extrabold text-xs py-2.5 rounded-lg transition text-center block cursor-pointer"
                  >
                    Open Onboarding Wizard & Run Tests →
                  </button>
                </div>
              </div>

            </div>

            {/* Bottom Row: Site Certification Health Registry (Guardrails interactive list) */}
            <div id="certifications-section" className="bg-[#090C15] border border-[#1E2538] p-5 rounded-2xl shadow-lg">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#1E2538] pb-3.5 mb-4 gap-2">
                <div>
                  <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">
                    Site Competency & Safety Certification Audits
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-sans font-normal">
                    Toggle certificate states to simulate subcontract safety compliance. Expired statuses compound the Site Risk Index immediately.
                  </p>
                </div>
                <span className="bg-[#111625] text-slate-100 px-3 py-1.5 rounded-lg border border-[#1E2538] font-mono text-xs font-extrabold">
                  {siteStats.certifications.length} Credentials Listed
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {siteStats.certifications.map((cert, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => handleToggleCertificate(idx)}
                    className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer select-none flex flex-col justify-between h-28 ${
                      cert.isExpired 
                        ? "bg-[#221013] border-red-500/40 hover:border-red-500/60" 
                        : "bg-[#091515] border-[#10B981]/15 hover:border-[#10B981]/30"
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider font-bold">
                          Certificate Audit #{idx + 1}
                        </span>
                        <div className={`w-2 h-2 rounded-full ${cert.isExpired ? "bg-red-500 animate-pulse" : "bg-emerald-500"}`} />
                      </div>
                      <h4 className="text-xs font-black text-white line-clamp-2 mt-2 leading-snug">
                        {cert.name}
                      </h4>
                    </div>

                    <div className="flex justify-between items-center mt-2 border-t pt-2 border-[#1E2538]">
                      <span className="text-[10px] text-slate-400 font-mono">
                        Exp: {cert.expiryDate}
                      </span>
                      <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded leading-none ${
                        cert.isExpired ? "bg-red-500/20 text-red-100 border border-red-500/25" : "bg-emerald-500/20 text-emerald-400 border border-[#10B981]/25"
                      }`}>
                        {cert.isExpired ? "Expired" : "Compliant"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* =======================================================
            TAB 2: PERMITS HUB (PTW List, Add Permit, Overlap Auditor)
            ======================================================= */}
        {activeTab === "permits" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: List active and pending permits */}
            <div className="lg:col-span-2 space-y-4">
              
              {/* OSH Permit Overlap Auditor Panel */}
              <div id="ptw-auditor-section" className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 shadow-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-orange-400 shrink-0" />
                    <div>
                      <h3 className="font-bold text-sm uppercase text-white tracking-wider">
                        AI Space-Time PTW Overlap Auditor
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Scans workspace boundaries for trade safety conflicts (wind, spark falling, hoisting).
                      </p>
                    </div>
                  </div>
                  
                  <button
                    onClick={handleDetectConflicts}
                    disabled={isAuditingPTW}
                    className="bg-orange-500 text-slate-950 font-bold text-xs px-3.5 py-2.5 rounded-lg hover:bg-orange-400 transition cursor-pointer"
                  >
                    {isAuditingPTW ? "Analysing Overlaps..." : "Audit Concurrent Permits"}
                  </button>
                </div>

                {isAuditingPTW ? (
                  <div className="space-y-3 py-6">
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-2/3"></div>
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-full"></div>
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-5/6"></div>
                  </div>
                ) : ptwAuditResult ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-800 p-3 rounded-lg border border-slate-700">
                      <div className="text-xs text-slate-300">
                        Conflict Risk Rating:{" "}
                        <span className={`font-extrabold uppercase px-2 py-0.5 rounded ${
                          ptwAuditResult.riskLevel === "Critical" || ptwAuditResult.riskLevel === "High"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-amber-500/20 text-amber-400"
                        }`}>
                          {ptwAuditResult.riskLevel} Risk
                        </span>
                      </div>
                      
                      <div className="text-xs font-mono">
                        Work Block Action:{" "}
                        <span className={`font-bold uppercase ${ptwAuditResult.blockApproval ? "text-red-400" : "text-emerald-400"}`}>
                          {ptwAuditResult.blockApproval ? "🚨 STOP & ARREST WORK" : "✓ PERMITS CLEARED"}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed bg-slate-950/40 p-3.5 rounded-lg border-l-4 border-orange-500">
                      &ldquo;{ptwAuditResult.reason}&rdquo;
                    </p>

                    {ptwAuditResult.conflicts.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <span className="text-[10px] uppercase font-mono text-slate-400 font-bold tracking-widest block">
                          Identified Spatial Conflicts:
                        </span>
                        
                        {ptwAuditResult.conflicts.map((conf, index) => (
                          <div key={index} className="bg-red-950/25 border border-red-900/60 rounded-xl p-3.5 space-y-2">
                            <div className="flex flex-col sm:flex-row justify-between text-xs font-semibold text-slate-100 gap-1">
                              <div>
                                <span className="text-red-400">❶ {conf.permitA}</span>
                                <span className="text-slate-400 mx-1">vs</span>
                                <span className="text-red-400">❷ {conf.permitB}</span>
                              </div>
                              <span className="bg-red-950/50 text-red-400 border border-red-900 px-2 py-0.5 rounded font-mono text-[10px]">
                                {conf.area}
                              </span>
                            </div>
                            
                            <p className="text-xs text-slate-300 leading-relaxed">
                              <strong>Overlap Scenario:</strong> {conf.overlappingActivity}
                            </p>
                            
                            <div className="text-xs text-orange-300/90 font-mono bg-slate-900/40 p-2 rounded border border-slate-800">
                              ⚡ Identified Hazard: {conf.hazard}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Allied required controls block */}
                    {ptwAuditResult.requiredControls && ptwAuditResult.requiredControls.length > 0 && (
                      <div className="pt-2 border-t border-slate-800/80 mt-3 space-y-2">
                        <span className="text-[10px] uppercase font-mono text-amber-400 font-black tracking-widest block flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                          Recommended Overlap Controls:
                        </span>
                        <ul className="space-y-1 text-xs text-slate-300 pl-4 list-disc leading-relaxed">
                          {ptwAuditResult.requiredControls.map((ctrl, i) => (
                            <li key={i}>{ctrl}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Allied recommendation detail text */}
                    {ptwAuditResult.approvalRecommendation && (
                      <div className="bg-slate-950 text-orange-300 rounded-xl p-3 border border-orange-950 text-xs space-y-1">
                        <strong className="block text-[10px] text-slate-400 font-mono tracking-wider uppercase font-extrabold">
                          HSE Board Approval Recommendation:
                        </strong>
                        <p className="italic leading-relaxed">
                          &ldquo;{ptwAuditResult.approvalRecommendation}&rdquo;
                        </p>
                      </div>
                    )}

                    {/* Allied stop work warning directive */}
                    {ptwAuditResult.whetherWorkMustStop && (
                      <div className="bg-red-950/40 text-red-100 rounded-xl p-3.5 border border-red-900/50 space-y-1 text-xs">
                        <strong className="block text-red-400 text-[10px] font-mono tracking-widest uppercase font-extrabold flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse shrink-0" />
                          FATALITY RISK PREVENTATIVE WORK STOP DIRECTIVE ACTIVE:
                        </strong>
                        <p className="font-semibold text-[11px] leading-relaxed">
                          Continuing work under these un-coordinated overlap conditions may violate GCC safety legislation and poses extreme hazard. Work is recommended to stop immediately until controls are signed off.
                        </p>
                      </div>
                    )}

                  </div>
                ) : (
                  <p className="text-slate-400 italic text-xs py-4 text-center">
                    Auditing has not been run. Add your active site permits below and click concurrent audits.
                  </p>
                )}
              </div>

              {/* Dynamic list of active permits */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-3 gap-3">
                  <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">
                    Permit-to-Work Active Site Registry
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["All", "Active", "Pending", "Closed", "Expired"] as const).map(status => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setPermitFilter(status)}
                        className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold transition cursor-pointer ${
                          permitFilter === status
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {status} ({status === "All" ? permits.length : permits.filter(p => p.status === status).length})
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {permits.filter(p => permitFilter === "All" || p.status === permitFilter).map((permit) => (
                    <div 
                      key={permit.id} 
                      className={`p-4 rounded-xl border transition duration-200 ${
                        permit.status === "Expired" 
                          ? "bg-slate-100/70 border-slate-200 opacity-70" 
                          : permit.status === "Closed"
                          ? "bg-slate-50 border-slate-200"
                          : "bg-white border-slate-200/80 hover:shadow-md"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-2 border-b pb-2 mb-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                              {permit.id}
                            </span>
                            <span className="text-xs text-slate-500 font-mono uppercase bg-slate-50 px-2 py-0.5 rounded border">
                              {permit.workType}
                            </span>
                            <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                              permit.riskLevel === "Critical" || permit.riskLevel === "High"
                                ? "bg-red-50 text-red-700"
                                : "bg-amber-50 text-amber-700 font-medium"
                            }`}>
                              {permit.riskLevel} Initial Risk
                            </span>
                          </div>
                          
                          <h4 className="text-sm font-bold text-slate-950 mt-1">
                            {permit.title}
                          </h4>
                        </div>

                        {/* Action buttons delete & status */}
                        <div className="flex flex-wrap items-center gap-2.5 self-end sm:self-center">
                          {/* Approve trigger: only if pending */}
                          {permit.status === "Pending" && (
                            <button
                              onClick={() => {
                                // PTW safety verification rules
                                const simultaneousConflict = permits.some(p => 
                                  p.id !== permit.id && 
                                  p.status === "Active" && 
                                  p.location === permit.location && (
                                    (p.workType === "Hot Work" && permit.workType === "Lifting Operations") ||
                                    (p.workType === "Lifting Operations" && permit.workType === "Hot Work")
                                  )
                                );

                                if (simultaneousConflict && ptwAuditResult?.blockApproval) {
                                  setSystemNotice({
                                    title: "PTW Security Block Active",
                                    message: `System detected active hot-work and heavy crane-hoisting operations overlapping inside spatial coordinate zone '${permit.location}' concurrently. Approval blocked under UAE Ministerial Decree No. 32 to safeguard lifelines.`,
                                    severity: "critical"
                                  });
                                  addAuditLog("Approval Blocked", `Prevented high-risk overlapping operations of Welding + Crane Rigging inside sector: '${permit.location}'.`, true);
                                  return;
                                }

                                const isExpiredAlready = new Date(permit.endDate) < new Date();
                                const nextStatus = isExpiredAlready ? "Expired" : "Active";

                                setPermits(prev => prev.map(p => p.id === permit.id ? { 
                                  ...p, 
                                  status: nextStatus, 
                                  approvedBy: currentUser.email, 
                                  approvedAt: new Date().toISOString().replace('T', ' ').substring(0, 16) + ' UTC'
                                } : p));
                                
                                addAuditLog("Permit Authorized", `Authorized permit [${permit.id}] for '${permit.title}' under officer authority.`);
                              }}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10px] px-2.5 py-1 rounded transition uppercase cursor-pointer"
                            >
                              Approve PTW
                            </button>
                          )}

                          {/* Close trigger: only if active */}
                          {permit.status === "Active" && (
                            <button
                              onClick={() => {
                                setPermits(prev => prev.map(p => p.id === permit.id ? { 
                                  ...p, 
                                  status: "Closed", 
                                  closedBy: currentUser.email, 
                                  closedAt: new Date().toISOString().replace('T', ' ').substring(0, 16) + ' UTC'
                                } : p));
                                addAuditLog("Permit Terminated", `Permit [${permit.id}] closed and returned to safety archive.`);
                              }}
                              className="bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-[10px] px-2.5 py-1 rounded transition uppercase cursor-pointer"
                            >
                              Close Work
                            </button>
                          )}

                          <span className={`text-[10px] font-sans font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-md ${
                            permit.status === "Active" 
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : permit.status === "Pending"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : permit.status === "Closed"
                              ? "bg-slate-100 text-slate-600 border border-slate-200"
                              : "bg-red-50 text-red-700 border border-red-200"
                          }`}>
                            {permit.status}
                          </span>

                          <button 
                            onClick={() => handleDeletePermit(permit.id)}
                            className="text-slate-400 hover:text-red-500 p-1 rounded-md transition hover:bg-slate-50 cursor-pointer"
                            title="Draft Delete Permit"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Permit Meta row */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-slate-600 font-sans mt-2.5">
                        <div>
                          <strong>Area Location:</strong> <span className="text-slate-900">{permit.location}</span>
                        </div>
                        <div>
                          <strong>Contractor Group:</strong> <span className="text-slate-900">{permit.contractor}</span>
                        </div>
                        <div>
                          <strong>Valid Unit:</strong> <span className="font-mono text-slate-900 text-[11px]">{permit.startDate.substring(11)} to {permit.endDate.substring(11)}</span>
                        </div>
                      </div>

                      {/* Active safety controls section */}
                      <div className="mt-3.5 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        <span className="text-[10px] font-extrabold uppercase font-mono text-slate-400 tracking-widest block mb-1">
                          Declared Safety Controls in Permit Request:
                        </span>
                        
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {permit.controls.map((control, idx) => (
                            <span 
                              key={idx} 
                              className="bg-white border border-slate-200/80 text-[10px] text-slate-700 px-2.5 py-0.5 rounded-full font-sans flex items-center gap-1 shrink-0"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              {control}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Approval details, timestamps, and attached RAMS badges */}
                      <div className="mt-3 grid grid-cols-1 gap-1.5 pt-2 border-t border-dashed">
                        {permit.approvedBy && (
                          <div className="text-[10px] text-emerald-800 bg-emerald-50/50 rounded-lg p-2 font-mono flex items-center gap-1.5 border border-emerald-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>Approved by: <strong>{permit.approvedBy}</strong> ({permit.approvedAt})</span>
                          </div>
                        )}
                        {permit.closedBy && (
                          <div className="text-[10px] text-slate-600 bg-slate-50 rounded-lg p-2 font-mono flex items-center gap-1.5 border border-slate-200/80">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            <span>Closed by: <strong>{permit.closedBy}</strong> ({permit.closedAt})</span>
                          </div>
                        )}
                        {permit.attachedRamsTitle && (
                          <div className="text-[10px] font-bold text-orange-800 bg-orange-50 border border-orange-100 rounded-lg p-2 font-mono flex items-center gap-1.5">
                            <span>📎 Bound RAMS: <strong>{permit.attachedRamsTitle}</strong></span>
                          </div>
                        )}
                      </div>

                    </div>
                  ))}
                  {permits.filter(p => permitFilter === "All" || p.status === permitFilter).length === 0 && (
                    <div className="text-center py-8 text-xs text-slate-500 italic">
                      No permits match the &ldquo;{permitFilter}&rdquo; filter.
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Right Column: Add Permit Work Request Form */}
            <div id="request-permit-section" className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm h-fit text-slate-900">
              <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider mb-4 border-b pb-2 flex items-center justify-between">
                <span>Request Permit (PTW)</span>
                <span className="text-xs text-slate-400 lowercase font-normal font-mono">Fill OSH parameters</span>
              </h3>

              <form onSubmit={handleAddPermit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Permitted Task Title *
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Scaffolding anchor structural checks" 
                    value={newPermitTitle}
                    onChange={(e) => setNewPermitTitle(e.target.value)}
                    required
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Zone Area of Overlap *
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Zone B - Core Tower - 42nd Floor" 
                    value={newPermitLocation}
                    onChange={(e) => setNewPermitLocation(e.target.value)}
                    required
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Define physical boundaries strictly.</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      HSE Category
                    </label>
                    <select 
                      value={newPermitType} 
                      onChange={(e) => setNewPermitType(e.target.value as any)}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white focus:outline-none focus:ring-1"
                    >
                      <option value="Hot Work">Hot Work</option>
                      <option value="Lifting Operations">Crane Lift</option>
                      <option value="Confined Space">Confined Space</option>
                      <option value="Work at Height">Work at Height</option>
                      <option value="General Construction">Civil Works</option>
                      <option value="Electrical Isolation">Electrical</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Status State
                    </label>
                    <select 
                      value={newPermitStatus} 
                      onChange={(e) => setNewPermitStatus(e.target.value as any)}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      <option value="Active">Active Site</option>
                      <option value="Pending">Pending Auth</option>
                      <option value="Expired">Withdrawn</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Risk Rating
                    </label>
                    <select 
                      value={newPermitriskLevel} 
                      onChange={(e) => setNewPermitRiskLevel(e.target.value as any)}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      <option value="Low">Low Risk</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High Risk</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Subcontractor *
                    </label>
                    <input 
                      type="text" 
                      placeholder="e.g. Arabtec Ltd" 
                      value={newPermitContractor}
                      onChange={(e) => setNewPermitContractor(e.target.value)}
                      required
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    HSE Controls & Safety Barriers
                  </label>
                  <textarea 
                    rows={3}
                    placeholder="e.g. Fire blankets deployed, Gas meter onsite, Standby rescue harness rigged" 
                    value={newPermitControls}
                    onChange={(e) => setNewPermitControls(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2 focus:ring-1 bg-white"
                  />
                  <p className="text-[9px] text-slate-400 mt-1">
                    Separate safety procedures or accessories with commas.
                  </p>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-lg text-xs transition cursor-pointer"
                >
                  Register Permit to Work Segment
                </button>
              </form>
            </div>

          </div>
        )}

        {/* =======================================================
            TAB 3: AI RAMS GENERATOR (Risk Assessment & Method Statement)
            ======================================================= */}
        {activeTab === "rams" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Generator Form & Guides */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm h-fit space-y-5 text-slate-900">
              <div>
                <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider mb-2">
                  Draft New Site RAMS Requirement
                </h3>
                <p className="text-xs text-slate-500">
                  Generate customized Risk Assessments and Method Statements under UAE Construction guidelines.
                </p>
              </div>

              <form onSubmit={handleGenerateRams} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Task/Operation Work Description *
                  </label>
                  <textarea 
                    rows={4}
                    placeholder="e.g. High pressure pipeline fluid wash within the confined water storage tank underneath Level 3 basement parking channels"
                    value={customRamsTask}
                    onChange={(e) => setCustomRamsTask(e.target.value)}
                    required
                    className="w-full text-xs border border-slate-300 rounded-lg p-3 bg-white focus:ring-1 focus:ring-orange-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Define exact height variables, materials, or weight risks.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Site Ambient Obstacles / Conditions
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Gulf coastal Shamaal high winds, midday temperatures near 42°C" 
                    value={customRamsConditions}
                    onChange={(e) => setCustomRamsConditions(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-white focus:outline-none focus:ring-1"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isGeneratingRams}
                  className="w-full bg-slate-900 text-white font-bold py-3 rounded-lg text-xs hover:bg-slate-800 transition shadow-sm disabled:bg-slate-400 cursor-pointer"
                >
                  {isGeneratingRams ? (
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                      Analyzing GCC Regulatory Codes...
                    </span>
                  ) : (
                    "Compile Safe RAMS Document"
                  )}
                </button>
              </form>

              {/* standard templates quick select */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider block mb-2 font-bold">
                  Quick Select Gulf Civil Work Templates:
                </span>
                
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      setCustomRamsTask("Installing glass panels on 25th floor cantilever hanging scaffold panels");
                      setCustomRamsConditions("Active wind forces, high humidity trade sector, multiple overhead contractors.");
                    }}
                    className="w-full text-left p-2.5 text-xs text-slate-700 bg-slate-50 border border-slate-200/60 rounded-lg hover:bg-slate-100 transition truncate block"
                  >
                    Cantilever Glass Pane Glazing at height (25F)
                  </button>
                  <button
                    onClick={() => {
                      setCustomRamsTask("Confined trench plumbing, depth 4.5m with active heavy machinery crossing");
                      setCustomRamsConditions("High mechanical footprint, active surrounding excavations, soil moisture variables.");
                    }}
                    className="w-full text-left p-2.5 text-xs text-slate-700 bg-slate-50 border border-slate-200/60 rounded-lg hover:bg-slate-100 transition truncate block"
                  >
                    Basement trench entry & heavy pipeline mechanics
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: RAMS Resulting Document Sheet */}
            <div className="lg:col-span-2 space-y-4">
              
              {isGeneratingRams ? (
                <div className="bg-white rounded-2xl border p-8 space-y-5 shadow-sm text-center">
                  <RefreshCw className="w-10 h-10 text-orange-500 animate-spin mx-auto" />
                  <div>
                    <h4 className="font-bold text-slate-950">Generating HSE Safe Method Document</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      Assessing potential atmospheric hazards, gravity loads, UAE Ministerial Dec No. 32 rules, and safe mitigation workflows via Gemini context.
                    </p>
                  </div>
                </div>
              ) : ramsResult ? (
                <div id="rams-document-sheet" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-md relative group text-slate-900">
                  
                  {/* Top Action buttons */}
                  <div className="absolute top-4 right-4 flex items-center gap-2 print:hidden">
                    <button 
                      onClick={() => window.print()}
                      className="p-1.5 rounded-lg border text-slate-500 hover:text-slate-900 bg-slate-50 transition"
                      title="Print Safe Copy"
                    >
                      <Printer className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  {/* Document Header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start border-b-2 border-slate-900 pb-4 mb-5 gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="bg-orange-500 text-slate-950 text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded tracking-wider">
                          UAE GENERAL HSE STANDARD compliant
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">CODE: OSH-RAMS-2026</span>
                      </div>
                      
                      <h2 className="text-lg sm:text-xl font-black text-slate-900">
                        Risk Assessment & Method Statement (RAMS)
                      </h2>
                    </div>

                    <div className="text-right text-xs font-mono text-slate-500">
                      <div>Date Compiled: 2026-05-24</div>
                      <div>Status: <span className="text-emerald-600 font-bold">Approved Baseline</span></div>
                    </div>
                  </div>

                  {/* Task statement */}
                  <div className="mb-4">
                    <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider block font-bold">
                      Safety Analyzed Work Scope:
                    </span>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-950 mt-1">
                      {ramsResult.taskDescription}
                    </h3>
                  </div>

                  {/* Threat assessment row (hazards/initial risk/residual risk) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border border-slate-200/80 rounded-xl p-4 mb-5 bg-slate-50/60">
                    
                    <div>
                      <span className="text-[10px] uppercase font-mono text-slate-400 block font-bold">
                        HSE Initial Risk Assessment
                      </span>
                      <span className={`text-xs font-bold inline-block px-2.5 py-0.5 rounded mt-1 shadow-sm ${
                        ramsResult.riskLevel === "Critical" || ramsResult.riskLevel === "High"
                          ? "bg-red-500 text-white"
                          : "bg-amber-500 text-white"
                      }`}>
                        {ramsResult.riskLevel} Hazard
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-mono text-slate-400 block font-bold">
                        Calculated Residual Risk
                      </span>
                      <span className="text-xs font-bold inline-block px-2.5 py-0.5 rounded mt-1 bg-emerald-500 text-white shadow-sm">
                        {ramsResult.residualRisk} Risk (With Controls)
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-mono text-slate-400 block font-bold">
                        Applicable Standard
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-900 mt-1 block">
                        ISO 45001 • UAE Decree 32
                      </span>
                    </div>

                  </div>

                  {/* Left Hazards & Control Measures side-by-side */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                    
                    {/* Core Hazards lists */}
                    <div className="bg-amber-50/40 p-4 rounded-xl border border-amber-200">
                      <h4 className="text-xs font-extrabold uppercase tracking-widest text-amber-800 mb-3 block border-b border-amber-200/60 pb-1 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        Identified Task Key Hazards:
                      </h4>
                      <ul className="space-y-2 text-xs text-slate-800">
                        {ramsResult.hazards.map((hz, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="text-amber-600 font-bold">⚠️</span>
                            <span>{hz}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Mitigations Controls */}
                    <div className="bg-emerald-50/40 p-4 rounded-xl border border-emerald-200">
                      <h4 className="text-xs font-extrabold uppercase tracking-widest text-emerald-800 mb-3 block border-b border-emerald-200 pb-1 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        HSE Engineering & Admin Controls:
                      </h4>
                      <ul className="space-y-2 text-xs text-slate-800">
                        {ramsResult.controlMeasures.map((ctrl, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="text-emerald-500 font-bold">✓</span>
                            <span>{ctrl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>

                  {/* Required PPE Section items */}
                  <div className="border border-slate-200 rounded-xl p-4 mb-5 bg-stone-50">
                    <span className="text-[10px] uppercase font-mono font-extrabold tracking-wider block mb-2 text-slate-500">
                      Mandatory Personal Protective Equipment (PPE) to enforce on-site:
                    </span>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {ramsResult.ppe.map((ppeItem, idx) => (
                        <span 
                          key={idx} 
                          className="bg-slate-900 text-white font-mono text-xs px-3 py-1.5 rounded-lg border shrink-0 font-medium flex items-center gap-1.5 shadow-sm"
                        >
                          <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                          {ppeItem}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Advanced Safety Arrangements (Emergency, Supervision, Permits) */}
                  {(ramsResult.emergencyArrangements || ramsResult.supervisionRequirements || ramsResult.permitRequirements) && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                      
                      {/* Emergency Arrangements */}
                      {ramsResult.emergencyArrangements && ramsResult.emergencyArrangements.length > 0 && (
                        <div className="bg-red-50/40 p-4 rounded-xl border border-red-200">
                          <h4 className="text-xs font-extrabold uppercase tracking-widest text-red-800 mb-2.5 block border-b border-red-200 pb-1 flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0" />
                            7. Emergency Arrangements:
                          </h4>
                          <ul className="space-y-1.5 text-xs text-slate-800">
                            {ramsResult.emergencyArrangements.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="text-red-600 font-bold">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Supervision Requirements */}
                      {ramsResult.supervisionRequirements && ramsResult.supervisionRequirements.length > 0 && (
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                          <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-800 mb-2.5 block border-b border-slate-200 pb-1 flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                            9. Supervision Rules:
                          </h4>
                          <ul className="space-y-1.5 text-xs text-slate-800">
                            {ramsResult.supervisionRequirements.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="text-slate-500 font-bold">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Permit Requirements */}
                      {ramsResult.permitRequirements && ramsResult.permitRequirements.length > 0 && (
                        <div className="bg-orange-50/40 p-4 rounded-xl border border-orange-200">
                          <h4 className="text-xs font-extrabold uppercase tracking-widest text-orange-800 mb-2.5 block border-b border-orange-200 pb-1 flex items-center gap-1">
                            <FileCheck className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                            10. Allied Permit Matrix:
                          </h4>
                          <ul className="space-y-1.5 text-xs text-slate-800">
                            {ramsResult.permitRequirements.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="text-orange-500 font-bold">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                    </div>
                  )}

                  {/* Step-by-Step Method statement steps */}
                  <div className="mb-5 space-y-3">
                    <span className="text-[10px] uppercase font-mono text-slate-500 block tracking-wider font-extrabold border-b pb-1.5">
                      Safe Step-by-Step Method Statement Work Flow:
                    </span>
                    
                    <div className="space-y-2.5">
                      {ramsResult.stepMethod.map((step, idx) => (
                        <div key={idx} className="flex gap-3 bg-slate-50 border p-3 rounded-lg text-xs leading-relaxed text-slate-800">
                          <span className="bg-slate-900 text-white font-mono w-6 h-6 rounded-lg font-bold shrink-0 flex items-center justify-center text-xs">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* legal Guardrail text field */}
                  {ramsResult.complianceWarning && (
                    <div className="bg-orange-50 border border-orange-300 rounded-xl p-4">
                      <div className="flex gap-2 items-start text-xs text-orange-950">
                        <FileWarning className="w-5 h-5 text-orange-600 shrink-0" />
                        <div>
                          <strong className="block text-orange-900 text-[11px] uppercase font-mono tracking-wider font-bold">
                            UAE HSE REGULATORY COMPLIANCE GUARDRAIL:
                          </strong>
                          <p className="mt-0.5">{ramsResult.complianceWarning}</p>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                <p className="text-slate-400 italic text-center py-10 bg-white rounded-xl border">
                  Select a template or type custom task descriptors on the left to review OSH Method statements.
                </p>
              )}
            </div>

          </div>
        )}

        {/* =======================================================
            TAB 4: INCIDENTS & ROOT-CAUSE ANALYSIS STUDIO
            ======================================================= */}
        {activeTab === "incidents" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Register Incident Form & Active logs */}
            <div className="lg:col-span-2 space-y-4">
              
              {/* OSH Sypmptoms Analyzer Header banner */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-white shadow-md">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5 text-red-400 shrink-0" />
                    <div>
                      <h3 className="font-bold text-sm uppercase text-white tracking-widest">
                        OSH incident Forensic & CAPA analyzer
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Aggregates site logs to map root causes (human, equipment, environment, management).
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleAnalyzeIncidents}
                    disabled={isAnalyzingIncidents}
                    className="bg-red-600 font-bold text-white text-xs px-3.5 py-2.5 rounded-lg hover:bg-red-500 transition cursor-pointer"
                  >
                    {isAnalyzingIncidents ? "Decoupling Scenarios..." : "Trigger Forensic Scan"}
                  </button>
                </div>

                {isAnalyzingIncidents ? (
                  <div className="space-y-3 py-6">
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-2/3"></div>
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-full"></div>
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-5/6"></div>
                  </div>
                ) : incidentAnalysis ? (
                  <div className="space-y-5">
                    
                    {/* Root causes */}
                    <div className="space-y-2">
                      <span className="text-[9px] uppercase font-mono text-slate-400 font-extrabold tracking-widest block">
                        Determined Root Causes of Incidents:
                      </span>
                      <ul className="space-y-2 text-xs text-slate-200">
                        {incidentAnalysis.rootCauses.map((rc, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="bg-red-900 text-white font-mono w-4 h-4 rounded flex items-center justify-center shrink-0 text-[10px]">
                              {idx + 1}
                            </span>
                            <span>{rc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Classifications - 4 quadrants */}
                    <div className="space-y-2.5">
                      <span className="text-[9px] uppercase font-mono text-slate-400 font-extrabold tracking-widest block">
                        ISO Incident classification Framework:
                      </span>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                        {/* Human */}
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                          <span className="font-bold text-orange-400 uppercase tracking-wider text-[10px] block mb-1">
                            👤 Human Vector
                          </span>
                          <ul className="space-y-1.5 text-slate-300 text-[11px] list-disc pl-3">
                            {incidentAnalysis.classification.human.map((item, id) => (
                              <li key={id}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        {/* Equipment */}
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                          <span className="font-bold text-sky-400 uppercase tracking-wide text-[10px] block mb-1">
                            ⚙️ Equipment Gaps
                          </span>
                          <ul className="space-y-1.5 text-slate-300 text-[11px] list-disc pl-3">
                            {incidentAnalysis.classification.equipment.map((item, id) => (
                              <li key={id}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        {/* Environment */}
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                          <span className="font-bold text-emerald-400 uppercase tracking-wide text-[10px] block mb-1">
                            ☀️ Environment Factors
                          </span>
                          <ul className="space-y-1.5 text-slate-300 text-[11px] list-disc pl-3">
                            {incidentAnalysis.classification.environment.map((item, id) => (
                              <li key={id}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        {/* Management */}
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                          <span className="font-bold text-purple-400 uppercase tracking-wide text-[10px] block mb-1">
                            📋 Systemic Mgmt Focus
                          </span>
                          <ul className="space-y-1.5 text-slate-300 text-[11px] list-disc pl-3">
                            {incidentAnalysis.classification.management.map((item, id) => (
                              <li key={id}>{item}</li>
                            ))}
                          </ul>
                        </div>

                      </div>
                    </div>

                    {/* CAPA Recommendations (Corrective vs Preventive) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Corrective */}
                      <div className="bg-red-950/20 border border-red-900/40 p-3.5 rounded-xl">
                        <span className="font-extrabold text-[10px] uppercase text-red-400 tracking-wider block mb-2">
                          Immediate Corrective Action (Unclog Threats)
                        </span>
                        <ul className="space-y-1.5 text-[11px] text-slate-300">
                          {incidentAnalysis.correctiveActions.map((ca, idx) => (
                            <li key={idx} className="flex gap-1.5">
                              <span className="text-red-500 font-bold">•</span>
                              <span>{ca}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Preventive */}
                      <div className="bg-indigo-950/20 border border-indigo-900/40 p-3.5 rounded-xl">
                        <span className="font-extrabold text-[10px] uppercase text-indigo-400 tracking-wide block mb-2">
                          Permanent Preventive Measures (CAPA)
                        </span>
                        <ul className="space-y-1.5 text-[11px] text-slate-300">
                          {incidentAnalysis.preventiveActions.map((pa, idx) => (
                            <li key={idx} className="flex gap-1.5">
                              <span className="font-bold text-indigo-400">•</span>
                              <span>{pa}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                    </div>

                    {/* Synthesis advice */}
                    <div className="bg-black/40 p-3 rounded-lg text-xs leading-relaxed border-l-4 border-red-500 text-slate-300/90">
                      <strong>Trade Incident Synthesis:</strong> {incidentAnalysis.trends}
                    </div>

                  </div>
                ) : (
                  <p className="text-slate-400 italic text-xs py-4 text-center">
                    Analysis awaiting trigger. Track incidents in the site registry and launch deep forensics above.
                  </p>
                )}
              </div>

              {/* Incidents tracking Active log registry */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">
                    Site Near-Miss & Active Incident Registry
                  </h3>
                  <span className="bg-red-50 text-red-700 px-2.5 py-0.5 rounded-full font-mono text-xs font-bold">
                    {incidents.length} Logged Tasks
                  </span>
                </div>

                <div className="space-y-4">
                  {incidents.map((inc) => (
                    <div 
                      key={inc.id}
                      className="p-4 rounded-xl border border-slate-200 hover:shadow-md transition bg-white"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-2 border-b pb-2 mb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded">
                              {inc.id}
                            </span>
                            <span className="text-[10px] text-slate-400 uppercase font-mono bg-slate-50 border px-2 py-0.5 rounded">
                              Class: {inc.category || "General"}
                            </span>
                            <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded ${
                              inc.severity === "Critical" || inc.severity === "High"
                                ? "bg-red-50 text-red-800"
                                : "bg-amber-50 text-amber-800"
                            }`}>
                              {inc.severity} Severity
                            </span>
                          </div>
                          
                          <h4 className="text-sm font-bold text-slate-900 mt-1">
                            {inc.title}
                          </h4>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => handleToggleIncidentStatus(inc.id)}
                            className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded border transition cursor-pointer ${
                              inc.status === "Open"
                                ? "bg-slate-900 text-white border-slate-900 hover:bg-slate-700"
                                : "bg-white text-slate-600 border-slate-300 hover:bg-slate-100"
                            }`}
                          >
                            {inc.status === "Open" ? "Close Issue" : "Reopen"}
                          </button>

                          <span className={`text-[9px] font-mono tracking-widest font-extrabold uppercase px-2 py-0.5 rounded-md ${
                            inc.status === "Closed" 
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800 animate-pulse"
                          }`}>
                            {inc.status}
                          </span>
                          
                          <button
                            onClick={() => handleDeleteIncident(inc.id)}
                            className="text-slate-400 hover:text-red-600 p-1 rounded-md transition hover:bg-slate-100 cursor-pointer"
                            title="Delete Incident Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed italic bg-slate-50 p-3 rounded-lg border border-slate-100">
                        &ldquo;{inc.description}&rdquo;
                      </p>

                      {/* Display attached incident scene photo if present */}
                      {inc.photoUrl && (
                        <div className="my-3 rounded-lg overflow-hidden border border-slate-200">
                          <img 
                            src={inc.photoUrl} 
                            alt="GCC Incident Site Scene" 
                            referrerPolicy="no-referrer"
                            className="w-full h-36 object-cover" 
                          />
                        </div>
                      )}

                      <div className="flex justify-between items-center mt-3 text-[10px] text-slate-500 font-mono">
                        <span>Report Area Coordinate: <strong>{inc.location}</strong></span>
                        <span>Logged Date: {inc.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Column: Register New Near-Miss Incident Report */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm h-fit text-slate-900">
              <h3 className="font-bold text-slate-950 text-sm uppercase tracking-wider mb-4 border-b pb-2 flex items-center justify-between">
                <span>Log Safety Observation</span>
                <span className="text-xs text-slate-400 normal-case font-normal font-mono">HSE Watchdog Form</span>
              </h3>

              <form onSubmit={handleAddIncident} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Event Title / Near-Miss *
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Broken protective mesh on Zone B edge barrier" 
                    value={newIncTitle}
                    onChange={(e) => setNewIncTitle(e.target.value)}
                    required
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Physical Spatial Coordinate *
                  </label>
                  <input 
                    type="text" 
                    placeholder="e.g. Zone B - Lift Shaft entrance 14F" 
                    value={newIncLocation}
                    onChange={(e) => setNewIncLocation(e.target.value)}
                    required
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Risk/Severity Level
                    </label>
                    <select 
                      value={newIncSeverity} 
                      onChange={(e) => setNewIncSeverity(e.target.value as any)}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      <option value="Low">Low Observation</option>
                      <option value="Medium">Medium Risk</option>
                      <option value="High">High Hazard</option>
                      <option value="Critical">Critical Threat</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      ISO Factor Category
                    </label>
                    <select 
                      value={newIncCategory} 
                      onChange={(e) => setNewIncCategory(e.target.value as any)}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      <option value="human">👤 Human Error</option>
                      <option value="equipment">⚙️ Equipment</option>
                      <option value="environment">☀️ Climate/Env</option>
                      <option value="management">📋 Systemic Gaps</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Forensic Observation / Description *
                  </label>
                  <textarea 
                    rows={4}
                    placeholder="Provide exact narrative of the near miss, who was involved, missing barriers, physical or mechanical parameters noticed by HSE leads."
                    value={newIncDesc}
                    onChange={(e) => setNewIncDesc(e.target.value)}
                    required
                    className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-1 focus:ring-orange-500 bg-white"
                  />
                </div>

                {/* Photo Upload preset selection zone */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                  <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-orange-500 shrink-0" />
                    Attach Incident Scene Photo *
                  </span>
                  
                  {newIncPhoto ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-300 bg-slate-900">
                      <img 
                        src={newIncPhoto} 
                        alt="Incident Preview" 
                        referrerPolicy="no-referrer"
                        className="w-full h-32 object-cover" 
                      />
                      <button
                        type="button"
                        onClick={() => setNewIncPhoto(null)}
                        className="absolute top-1.5 right-1.5 bg-red-600 text-white rounded-full p-1.5 text-[9px] font-black h-5 w-5 flex items-center justify-center hover:bg-red-700 transition cursor-pointer"
                        title="Deselect photo"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-400 font-mono block">Configure realistic scene imagery mockup:</span>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setNewIncPhoto("https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=400&q=80")}
                          className="p-1 px-1.5 border rounded text-[10px] bg-white hover:bg-slate-100 transition border-slate-200 flex items-center gap-1 justify-center cursor-pointer text-left font-sans text-slate-700"
                        >
                          🏗️ Crane Heavy Rigging
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewIncPhoto("https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=80")}
                          className="p-1 px-1.5 border rounded text-[10px] bg-white hover:bg-slate-100 transition border-slate-200 flex items-center gap-1 justify-center cursor-pointer text-left font-sans text-slate-700"
                        >
                          🔥 Active Spark Arc
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewIncPhoto("https://images.unsplash.com/photo-1534224039826-c7a0dea0e66a?auto=format&fit=crop&w=400&q=80")}
                          className="p-1 px-1.5 border rounded text-[10px] bg-white hover:bg-slate-100 transition border-slate-200 flex items-center gap-1 justify-center cursor-pointer text-left font-sans text-slate-700"
                        >
                          🪜 Broken Deck Scaff
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewIncPhoto("https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?auto=format&fit=crop&w=400&q=80")}
                          className="p-1 px-1.5 border rounded text-[10px] bg-white hover:bg-slate-100 transition border-slate-200 flex items-center gap-1 justify-center cursor-pointer text-left font-sans text-slate-700"
                        >
                          ⚠️ Exposed Cables
                        </button>
                      </div>

                      <div className="pt-1 border-t border-slate-200/60 border-dashed">
                        <input 
                          type="url"
                          placeholder="Or paste any custom scene image URL..."
                          value={newIncPhoto ?? ""}
                          onChange={(e) => setNewIncPhoto(e.target.value)}
                          className="w-full text-[10px] p-2 border border-slate-300 rounded focus:ring-1 focus:ring-orange-500 bg-white outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-lg text-xs transition cursor-pointer font-sans"
                >
                  Log Observational Near-Miss (CAPA Track)
                </button>
              </form>
            </div>

          </div>
        )}

        {/* =======================================================
            TAB 5: GO-LIVE & CLIENT ONBOARDING WORKSPACE
            ======================================================= */}
        {activeTab === "onboarding" && (
          <GoLiveTab 
            permits={permits}
            setPermits={setPermits}
            incidents={incidents}
            setIncidents={setIncidents}
            siteStats={siteStats}
            setSiteStats={setSiteStats}
            auditTrail={auditTrail}
            addAuditLog={addAuditLog}
            currentUser={currentUser}
            workspace={workspace}
            setWorkspace={setWorkspace}
            requestedStepIdx={onboardingStepRequest}
          />
        )}

      </div>

      {/* UAE OSH Advisory Footer */}
      <footer className="bg-slate-900 text-white border-t border-slate-800 mt-10 print:hidden shrink-0">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
            <p className="text-slate-400">
              © {new Date().getFullYear()} AI Safety Manager (HSE) Platform. All rights reserved.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-slate-500">
              <span className="hover:text-white transition">Abu Dhabi OSHAD System Frame v3.1</span>
              <span>•</span>
              <span className="hover:text-white transition">Dubai Municipality Code Section 4.5</span>
              <span>•</span>
              <span className="hover:text-white transition">UAE Decree No.32 Protects Human Life</span>
            </div>
          </div>
        </div>
      </footer>

      {/* =======================================================
          RESPONSIVE MODALS & DRAWERS (Alerts, Corrective Actions, Live Site Map, Settings, System Notice)
          ======================================================= */}

      {/* System Notice Modal (Replaces window.alert) */}
      {systemNotice && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl border ${systemNotice.severity === "critical" ? "bg-red-500/15 border-red-500/30 text-red-400" : "bg-amber-500/15 border-amber-500/30 text-amber-400"}`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-wider text-white">{systemNotice.title}</h3>
              </div>
              <button type="button" onClick={() => setSystemNotice(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{systemNotice.message}</p>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSystemNotice(null)}
                className="bg-orange-500 hover:bg-orange-400 text-slate-950 font-black text-xs px-4 py-2 rounded-lg cursor-pointer transition"
              >
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alerts & Escalations Modal */}
      {activeDrawer === "alerts" && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl max-w-2xl w-full p-5 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#1E2538] pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <Bell className="w-5 h-5 text-red-500" />
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white">Alerts & Escalations Center</h3>
                  <p className="text-[11px] text-slate-400">Real-time regulatory holds, expired credentials, and open safety escalations</p>
                </div>
              </div>
              <button type="button" onClick={() => setActiveDrawer(null)} className="text-slate-400 hover:text-white cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto pr-1">
              {isBlockPending && (
                <div className="bg-[#1A1015] border border-red-500/30 rounded-xl p-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-black uppercase text-red-400">SIMOPS PTW CONFLICT</span>
                    <p className="text-xs text-slate-200 mt-0.5">{ptwAuditResult?.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setActiveDrawer(null); setActiveTab("permits"); }}
                    className="bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shrink-0 cursor-pointer"
                  >
                    Inspect PTWs
                  </button>
                </div>
              )}

              {siteStats.certifications.filter(c => c.isExpired).map((cert, i) => (
                <div key={i} className="bg-[#1A1015] border border-red-500/25 rounded-xl p-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-black uppercase text-red-400">EXPIRED CREDENTIAL ({cert.expiryDate})</span>
                    <p className="text-xs text-slate-200 mt-0.5">{cert.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setActiveDrawer(null); setActiveTab("dashboard"); scrollToSection("certifications-section"); }}
                    className="bg-[#111625] border border-[#1E2538] hover:bg-[#1B233D] text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shrink-0 cursor-pointer"
                  >
                    Audit Certs
                  </button>
                </div>
              ))}

              {incidents.filter(i => i.status === "Open").map(inc => (
                <div key={inc.id} className="bg-[#17120D] border border-amber-500/25 rounded-xl p-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-black uppercase text-amber-400">OPEN INCIDENT • {inc.severity}</span>
                    <p className="text-xs text-slate-200 mt-0.5">{inc.title} ({inc.location})</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setActiveDrawer(null); setActiveTab("incidents"); }}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold px-3 py-1.5 rounded-lg shrink-0 cursor-pointer"
                  >
                    Open Forensics
                  </button>
                </div>
              ))}

              {activeAlertsCount === 0 && (
                <div className="text-center py-8 text-emerald-400 text-xs font-mono">
                  All site alerts and escalations are resolved.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Corrective Actions Modal */}
      {activeDrawer === "corrective" && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl max-w-2xl w-full p-5 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#1E2538] pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white">Corrective Actions & CAPA Register</h3>
                  <p className="text-[11px] text-slate-400">Toggle actions resolved to update live overdue KPIs</p>
                </div>
              </div>
              <button type="button" onClick={() => setActiveDrawer(null)} className="text-slate-400 hover:text-white cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto pr-1">
              {correctiveActionsList.map(ca => (
                <div key={ca.id} className={`p-3.5 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 ${ca.resolved ? "bg-[#091515] border-emerald-500/25" : "bg-[#17120D] border-amber-500/30"}`}>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#111625] text-orange-400 border border-[#1E2538]">{ca.id}</span>
                      <span className="text-[10px] font-mono text-slate-400">{ca.zone} • Due {ca.dueDate}</span>
                    </div>
                    <p className={`text-xs font-semibold ${ca.resolved ? "text-slate-400 line-through" : "text-white"}`}>{ca.title}</p>
                    <p className="text-[10px] text-slate-400">Sponsor: {ca.sponsor}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleCorrectiveAction(ca.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer transition ${
                      ca.resolved ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-emerald-600 text-white hover:bg-emerald-500"
                    }`}
                  >
                    {ca.resolved ? "Reopen" : "Mark Closed"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Live Site Map Modal */}
      {activeDrawer === "sitemap" && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl max-w-3xl w-full p-5 shadow-2xl max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#1E2538] pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white">Live Site Hazard & SIMOPS Map — {workspace.selectedProject}</h3>
                  <p className="text-[11px] text-slate-400">Click any spatial zone to inspect active permits and open observations</p>
                </div>
              </div>
              <button type="button" onClick={() => setActiveDrawer(null)} className="text-slate-400 hover:text-white cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              {[
                { zone: "Zone B", label: "Zone B — Core Tower", status: "SIMOPS Caution", color: "border-red-500/40 bg-[#1A1015]" },
                { zone: "Zone A", label: "Zone A — Substructure", status: "Confined Space Pending", color: "border-amber-500/40 bg-[#17120D]" },
                { zone: "All", label: "All Site Sectors", status: "Full Plot Telemetry", color: "border-emerald-500/30 bg-[#091515]" }
              ].map(z => (
                <button
                  key={z.zone}
                  type="button"
                  onClick={() => setSelectedSiteZone(z.zone)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${z.color} ${selectedSiteZone === z.zone ? "ring-2 ring-orange-500" : "opacity-80 hover:opacity-100"}`}
                >
                  <div className="text-xs font-black text-white">{z.label}</div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1">{z.status}</div>
                </button>
              ))}
            </div>

            <div className="space-y-2.5 overflow-y-auto pr-1">
              <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                Active Zone Permits ({permits.filter(p => selectedSiteZone === "All" || p.location.includes(selectedSiteZone)).length})
              </div>
              {permits.filter(p => selectedSiteZone === "All" || p.location.includes(selectedSiteZone)).map(p => (
                <div key={p.id} className="bg-[#111625] border border-[#1E2538] rounded-xl p-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-orange-400 font-bold">{p.id}</span>
                      <span className="text-[10px] font-mono text-slate-400">{p.workType}</span>
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5">{p.title}</div>
                    <div className="text-[10px] text-slate-400">{p.location}</div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#090C15] border border-[#1E2538] text-slate-200">{p.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Workspace Settings Modal */}
      {activeDrawer === "settings" && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#090C15] border border-[#1E2538] rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#1E2538] pb-3">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-orange-400" />
                <h3 className="text-sm font-black uppercase tracking-wider text-white">Workspace & HSE Settings</h3>
              </div>
              <button type="button" onClick={() => setActiveDrawer(null)} className="text-slate-400 hover:text-white cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Company Workspace Name</label>
                <input
                  type="text"
                  value={workspace.companyName}
                  onChange={(e) => setWorkspace(prev => ({ ...prev, companyName: e.target.value }))}
                  className="w-full bg-[#111625] border border-[#1E2538] rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">GCC / Dubai Trade License</label>
                <input
                  type="text"
                  value={workspace.tradeLicense}
                  onChange={(e) => setWorkspace(prev => ({ ...prev, tradeLicense: e.target.value }))}
                  className="w-full bg-[#111625] border border-[#1E2538] rounded-lg px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-orange-500"
                />
              </div>
              <div className="flex items-center justify-between bg-[#111625] border border-[#1E2538] rounded-xl p-3">
                <div>
                  <div className="font-bold text-white">Production Compliance Mode</div>
                  <div className="text-[10px] text-slate-400">Enforce strict PTW conflict blocks and audit logging</div>
                </div>
                <button
                  type="button"
                  onClick={() => setWorkspace(prev => ({ ...prev, isLive: !prev.isLive }))}
                  className={`px-3 py-1 rounded-lg font-mono text-[10px] font-black cursor-pointer ${workspace.isLive ? "bg-emerald-500 text-slate-950" : "bg-amber-500 text-slate-950"}`}
                >
                  {workspace.isLive ? "LIVE" : "STAGING"}
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#1E2538]">
              <button
                type="button"
                onClick={() => {
                  addAuditLog("Workspace Settings Updated", `Saved settings for ${workspace.companyName} (${workspace.tradeLicense}).`);
                  setActiveDrawer(null);
                }}
                className="bg-orange-500 hover:bg-orange-400 text-slate-950 font-black text-xs px-4 py-2 rounded-lg cursor-pointer transition"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  </div>
);
}
