import { Permit, Incident, SiteStatistics } from "./types";

export const INITIAL_PERMITS: Permit[] = [
  {
    id: "PTW-2026-401",
    title: "High-level Structural Steel Welding",
    location: "Zone B - Core Tower - 42nd Floor",
    workType: "Hot Work",
    contractor: "Arabstar Metal Contracting",
    startDate: "2026-05-24T07:00",
    endDate: "2026-05-24T18:00",
    status: "Active",
    riskLevel: "High",
    controls: ["Local spark containment fire blankets", "2x dedicated spark watchers with 10kg CO2", "Continuous atmospheric combustible gas logs", "Full safety line tethering"]
  },
  {
    id: "PTW-2026-402",
    title: "Heavy Crane Lifting of Glass Curtain Wall Elements",
    location: "Zone B - East Face Exterior",
    workType: "Lifting Operations",
    contractor: "Emirates Lifting Partners",
    startDate: "2026-05-24T08:00",
    endDate: "2026-05-24T15:00",
    status: "Active",
    riskLevel: "High",
    controls: ["Wind speed master alert system (< 20 knots)", "Full exclusion zone barricaded at Ground", "Taglines attached to all fragile materials"]
  },
  {
    id: "PTW-2026-403",
    title: "Basement 3 Wastewater Holding Tank Grouting",
    location: "Zone A - Substructure Basement 3 Tank",
    workType: "Confined Space",
    contractor: "Wade & Gulf Foundations",
    startDate: "2026-05-24T09:00",
    endDate: "2026-05-24T17:00",
    status: "Pending",
    riskLevel: "Critical",
    controls: ["Continuous Multi-gas meter monitoring (H2S/O2/CO)", "Forced local ventilation extraction active", "Harness extraction tripod mounted at hatch", "Full standby entry watcher on log"]
  },
  {
    id: "PTW-2026-404",
    title: "Scaffold Installation on Elevator Shaft",
    location: "Zone B - Lift Core 3 - Mezzanine",
    workType: "Work at Height",
    contractor: "Speedy Scaffold UAE",
    startDate: "2026-05-23T07:00",
    endDate: "2026-05-24T17:00",
    status: "Active",
    riskLevel: "Medium",
    controls: ["Green tag scaffolding inspection passed", "Double lanyards attached to safety wire lines", "Toe-board kicks active"]
  }
];

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: "INC-2026-12",
    title: "Near-Miss: Slipped Material Near East Loading Deck",
    date: "2026-05-23",
    location: "East Crane Loading Zone",
    description: "A stack of formwork plywood sheets slipped from a pallet during standard forklift translation. No injuries, but barricades were not fully set up to exclude walkers.",
    severity: "Medium",
    status: "Closed",
    category: "equipment"
  },
  {
    id: "INC-2026-13",
    title: "Subcontractor Accessing Shaft Unharnessed",
    date: "2026-05-24",
    location: "Zone B Crane Lift Shaft - 12th Floor Entrance",
    description: "A subcontractor glazier was observed leaning into an unprotected door header without securing their double carabiners to the static lifeline. Interrupted by safety officer.",
    severity: "High",
    status: "Open",
    category: "human"
  },
  {
    id: "INC-2026-11",
    title: "Water Ingress Over Excavation Trench Side Wall",
    date: "2026-05-22",
    location: "Zone A North Retention Shoring",
    description: "High moisture content noted in sand adjacent to support beams due to ruptured localized cooling lines of neighboring highrise work. Potential soil loosening.",
    severity: "High",
    status: "Closed",
    category: "management"
  }
];

export const INITIAL_SITE_STATISTICS: SiteStatistics = {
  activePermits: INITIAL_PERMITS.filter(p => p.status === "Active").length,
  openIncidents: INITIAL_INCIDENTS.filter(i => i.status === "Open").length,
  overdueActions: 2,
  inspectionScore: 84,
  certifications: [
    { name: "Principal Crane Operator Certification (Tower 1)", expiryDate: "2026-08-15", isExpired: false },
    { name: "Gas Atmospheric Technical Safety Officer License", expiryDate: "2026-04-10", isExpired: true }, // Already Expired in May 2026
    { name: "Al Maryah Tower structural compliance permit", expiryDate: "2026-12-30", isExpired: false },
    { name: "Confined Space Rescue Sworn Standby Crew Cert", expiryDate: "2026-05-01", isExpired: true }  // Expired in May 2026
  ]
};

export const MOCK_PREBUILT_RAMS = [
  {
    taskDescription: "Tower Crane Dismantling during Summer Shamaal High Winds",
    hazards: ["Wind gusts exceeding 20 knots shaking crane mast", "Loss of load during heavy rigging unbolting", "Worker falls from exposed crane platform at 180m height", "Thermal exhaustion / heat stroke in 44°C Gulf heat index"],
    riskLevel: "Critical",
    controlMeasures: ["Instate Crane Anemometer continuous alarms locked to active supervisor alerts", "Work strictly between 03:00 to 10:00 AM to prevent Gulf Midday Heat hours violation", "Full steel-reinforced primary lanyards on fall arrest systems", "Certified heavy rigging supervisor constantly at radio ground control"],
    ppe: ["Safety harness with double heavy-duty snap hooks", "High-impact climb safety helmet with safety chin strap", "Grade 3 cut resistant gloves", "Reflective high-vis HSE waistcoat"],
    stepMethod: [
      "Secure mobile crane to heavy outrigger pad mats on solid concrete base slab.",
      "Climb mast during cooling hours using standard internal cage access with safety hooks engaged.",
      "Connect crane main counterweight rig chains to lifting blocks sequentially ensuring symmetrical ballasting.",
      "Uncouple primary structural counterweights and lower them strictly within safe envelope using ground tag guidewires.",
      "Lower crane boom and jib section at controlled radius, constantly checking real-time wind shear index."
    ],
    residualRisk: "Medium",
    complianceWarning: "WARNING: UAE Federal Midday Heat Law applies (strictly mandatory rest between 12:30 PM to 03:00 PM for all outdoor works from June to September). Under heavy lifting guidelines, work must immediately stop if winds breach 20 knots."
  }
];
