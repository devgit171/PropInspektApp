export const COLORS = {
  ink: '#16213e',
  ink2: '#2c3e50',
  ink3: '#5d6d7e',
  ink4: '#95a5a6',
  red: '#C0392B',
  redD: '#922B21',
  redL: '#FADBD8',
  redXL: '#FEF5F5',
  bg: '#f7f6f3',
  surface: '#ffffff',
  border: '#e5e1db',
  border2: '#d0ccc5',
  amber: '#f39c12',
  amberBg: '#fef9e7',
  amberD: '#784212',
  green: '#1e8449',
  greenBg: '#d5f5e3',
  greenD: '#1a5632',
  blue: '#1a5276',
  blueBg: '#d6eaf8',
  blueD: '#154360',
}

export const SPACES = [
  'Living Room', 'Master Bedroom', 'Guest Bedroom', 'Children Bedroom',
  'Study Room', 'Master Bathroom', 'Guest Bathroom', 'Children Bathroom',
  'Kitchen', 'Dining Area', 'Balcony', 'Utility Area', 'Wash Area',
  'Pooja Room', 'Entrance Hall', 'Lobby', 'Passage',
]

export const CATEGORIES = [
  'Flooring', 'Wall Tiles', 'Civil', 'Plumbing', 'Drainage',
  'Electrical', 'Carpentry', 'Painting', 'Waterproofing', 'Fixture', 'Other',
]

export interface Defect {
  label: string
  severity: string
  description: string
  recommendation: string
}

export const DEFECTS: Record<string, Defect[]> = {
  Flooring: [
    { label: 'Hollow / Void (>10% area)', severity: 'Major', description: 'Multiple floor tiles produce a hollow/dull sound when tapped, indicating debonding over a significant area.', recommendation: 'Remove all hollow tiles, clean substrate, apply appropriate adhesive with proper levelling and relay tiles. Regrout all joints.' },
    { label: 'Hollow tiles (isolated, <10%)', severity: 'Minor', description: 'A few isolated floor tiles produce a hollow sound when tapped. Limited in area.', recommendation: 'Mark and remove isolated hollow tiles, relay with proper adhesive and levelling. Regrout joints to match.' },
    { label: 'Crack / Chip on tile', severity: 'Minor', description: 'Visible crack or chip on floor tile surface.', recommendation: 'Replace cracked or chipped tiles with matching material. Regrout and seal joints after replacement.' },
    { label: 'Grout / Epoxy Missing', severity: 'Minor', description: 'Tile joints are incomplete or missing grout/epoxy, leaving open gaps.', recommendation: 'Clean tile joints thoroughly and apply waterproof epoxy grout uniformly.' },
    { label: 'Uneven / Lippage', severity: 'Minor', description: 'Tile edges are not flush, creating a noticeable height difference.', recommendation: 'Re-lay affected tiles using a levelling system to achieve flush finish.' },
    { label: 'Slope Insufficient — Water Pooling', severity: 'Major', description: 'Water poured on the floor does not drain and pools in place.', recommendation: 'Re-screed the floor to achieve correct gradient toward the drain point. Reapply waterproofing before tile relay.' },
    { label: 'Shade / Batch Variation', severity: 'Cosmetic', description: 'Tiles show visible colour variation or shade difference.', recommendation: 'Document for client reference. Replace affected tiles with matching batch if client requests.' },
  ],
  'Wall Tiles': [
    { label: 'Hollow / Void wall tile', severity: 'Major', description: 'Wall tiles produce a hollow sound when tapped, indicating debonding.', recommendation: 'Remove all hollow wall tiles, clean substrate, apply suitable adhesive and relay.' },
    { label: 'Crack / Chip on wall tile', severity: 'Minor', description: 'Surface crack or chip visible on wall tile.', recommendation: 'Replace cracked wall tiles with matching material and redo grouting.' },
    { label: 'Grout / Joint Gap', severity: 'Minor', description: 'Wall tile joints are open or missing grout.', recommendation: 'Fill all open wall tile joints with waterproof epoxy grout.' },
    { label: 'Tile Misalignment / Out of Plumb', severity: 'Cosmetic', description: 'Wall tiles are visibly misaligned — not level or plumb.', recommendation: 'Document with photos for client. Rectify during finishing works.' },
    { label: 'Tile Damaged / Stained', severity: 'Cosmetic', description: 'Wall tile has surface staining or physical damage.', recommendation: 'Replace damaged tile with matching material.' },
  ],
  Civil: [
    { label: 'Seepage / Dampness', severity: 'Major', description: 'Visible moisture, damp patches, or efflorescence on walls or ceiling.', recommendation: 'Identify and arrest source of seepage. Apply waterproofing treatment.' },
    { label: 'Structural Crack', severity: 'Major', description: 'Deep or wide crack (>3mm) on wall or slab.', recommendation: 'Engage a qualified structural engineer for assessment.' },
    { label: 'Plaster Hollow / Debonded', severity: 'Minor', description: 'Tapping on wall reveals hollow sound over a section.', recommendation: 'Hack all hollow plaster, apply bonding agent, and replaster.' },
    { label: 'Ceiling Crack', severity: 'Minor', description: 'Hairline crack on ceiling slab or plaster.', recommendation: 'Fill crack with non-shrink grout. Apply crack bridging compound and repaint.' },
    { label: 'Wall / Putty Surface Crack', severity: 'Cosmetic', description: 'Fine hairline crack on wall putty or plaster surface only.', recommendation: 'Sand affected area, apply crack filler, smooth finish and repaint.' },
  ],
  Plumbing: [
    { label: 'No Water Flow', severity: 'Major', description: 'Complete absence of water supply at this point.', recommendation: 'Check main gate valve and supply line. Clean aerators and strainers.' },
    { label: 'Active Leakage at Fitting', severity: 'Minor', description: 'Water is actively dripping from a pipe joint, fitting, or valve.', recommendation: 'Isolate supply, remove fitting, clean threads, apply PTFE tape, reinstall.' },
    { label: 'Sanitary Fitting Missing', severity: 'Major', description: 'A committed sanitary fixture is completely absent.', recommendation: 'Install the specified sanitary fitting as per handover schedule.' },
    { label: 'Low Water Pressure', severity: 'Minor', description: 'Water flow is insufficient compared to other similar points.', recommendation: 'Check and fully open gate valve, clean aerator/strainer.' },
    { label: 'Faucet / Mixer Drip or Misalignment', severity: 'Minor', description: 'Faucet or mixer fitting drips when closed or is misaligned.', recommendation: 'Tighten all connections, replace O-ring or ceramic disc.' },
  ],
  Drainage: [
    { label: 'Slope Insufficient — Water Pools', severity: 'Major', description: 'Water poured on floor does not flow to drain.', recommendation: 'Re-screed floor with correct gradient. Reapply waterproofing membrane.' },
    { label: 'Drain Cover (Jali) Missing', severity: 'Minor', description: 'Floor drain cover/grate is completely absent.', recommendation: 'Install correct drain cover of matching size and material.' },
    { label: 'Drain Blocked', severity: 'Minor', description: 'Drain does not clear water at all — completely blocked.', recommendation: 'Clear blockage using appropriate tools. Flush with water and test.' },
    { label: 'Drainage OK — Satisfactory', severity: 'Info', description: 'Water drains completely and freely within 30 seconds.', recommendation: 'No action required. Record as satisfactory.' },
  ],
  Electrical: [
    { label: 'Dead Socket — No Power', severity: 'Major', description: 'Electrical socket shows no power on plug-in tester.', recommendation: 'Check circuit breaker. Inspect wiring to socket. Fix faulty connection.' },
    { label: 'Reversed Polarity', severity: 'Major', description: 'Live and neutral wires connected in reverse at socket.', recommendation: 'Correct polarity at socket immediately. Inspect entire circuit.' },
    { label: 'Missing Earth Connection', severity: 'Major', description: 'Earth pin at socket is not connected.', recommendation: 'Connect proper earth conductor to socket. Test earth continuity.' },
    { label: 'Loose Switch or Socket Plate', severity: 'Minor', description: 'Switch or socket fitting is not firmly fixed.', recommendation: 'Tighten all fixing screws. Re-fix back-box if loose.' },
    { label: 'Fan or Light Not Working', severity: 'Minor', description: 'Ceiling fan or light fitting does not operate.', recommendation: 'Check and replace bulb or tube first. Test capacitor for fan.' },
    { label: 'Switch / Plate Cracked or Damaged', severity: 'Cosmetic', description: 'Switch plate or socket face is physically cracked.', recommendation: 'Replace damaged switch plate or socket cover with matching product.' },
  ],
  Carpentry: [
    { label: 'Door Not Closing / Latching', severity: 'Major', description: 'Door fails to close flush with frame or does not latch.', recommendation: 'Adjust hinges to correct alignment. Trim door edge if swollen.' },
    { label: 'Window Stuck / Not Operating', severity: 'Major', description: 'Window cannot be opened or closed — stuck in position.', recommendation: 'Lubricate sliding tracks or pivot hinges. Adjust frame if warped.' },
    { label: 'Door Warp or Swell', severity: 'Minor', description: 'Door is visibly warped or swollen.', recommendation: 'Sand all edges. Apply wood primer and sealer on all surfaces.' },
    { label: 'Handle / Lock Hardware Missing', severity: 'Minor', description: 'Door or window handle, lock set, or door stop is absent.', recommendation: 'Install specified hardware per approved handover schedule.' },
    { label: 'Door / Shutter Surface Scratch', severity: 'Cosmetic', description: 'Visible scratch or gouge on door or shutter surface.', recommendation: 'Polish with appropriate polish. Retouch with matching colour.' },
  ],
  Painting: [
    { label: 'Paint Peeling or Flaking', severity: 'Minor', description: 'Paint is peeling off walls in flakes.', recommendation: 'Remove all peeling paint by scraping. Apply primer and repaint.' },
    { label: 'Uneven Paint / Roller Marks', severity: 'Cosmetic', description: 'Paint finish shows visible roller marks, patches, or uneven sheen.', recommendation: 'Sand lightly, clean surface, and apply additional coat(s) uniformly.' },
    { label: 'Paint Stains / Construction Splashes', severity: 'Cosmetic', description: 'Construction-related paint, cement, or chemical splashes visible.', recommendation: 'Clean with appropriate solvent. Repaint if cleaning insufficient.' },
    { label: 'Shade / Batch Colour Variation', severity: 'Cosmetic', description: 'Noticeable colour difference between walls or sections.', recommendation: 'Repaint affected area with paint from the same batch.' },
  ],
  Waterproofing: [
    { label: 'Active Seepage Through Wall or Slab', severity: 'Major', description: 'Visible moisture or efflorescence on wall or ceiling.', recommendation: 'Identify and stop source. Apply appropriate waterproofing membrane.' },
    { label: 'Bathroom Seepage to Adjacent Room', severity: 'Major', description: 'Moisture appearing on adjacent room wall or floor below bathroom.', recommendation: 'Remove all wet area tiles. Redo full waterproofing membrane treatment.' },
    { label: 'Waterproofing Treatment Incomplete', severity: 'Major', description: 'Wet area lacks adequate waterproofing treatment.', recommendation: 'Complete waterproofing as per specification. Ensure 300mm upturn on all walls.' },
  ],
  Fixture: [
    { label: 'Fixture / Fitting Missing', severity: 'Major', description: 'A committed fixture is completely absent.', recommendation: 'Install specified fixture per handover schedule.' },
    { label: 'Fixture Physically Damaged', severity: 'Minor', description: 'Installed fixture has physical damage.', recommendation: 'Replace damaged fixture with matching specification.' },
    { label: 'Wrong Specification / Brand', severity: 'Minor', description: 'Installed fixture differs from agreed specification.', recommendation: 'Replace with specified brand and model.' },
  ],
  Other: [
    { label: 'Safety Concern', severity: 'Major', description: 'An immediate risk to safety of occupants.', recommendation: 'Do not handover until safety concern is fully rectified.' },
    { label: 'Pending / Incomplete Work', severity: 'Minor', description: 'Work at this location is clearly unfinished.', recommendation: 'Complete all pending work to full specification before re-inspection.' },
    { label: 'Area Not Accessible', severity: 'Info', description: 'This area could not be inspected during this visit.', recommendation: 'Schedule a revisit to complete inspection.' },
  ],
}

export interface ChecklistItem {
  name: string
  hint: string
}

export interface ChecklistSpace {
  space: string
  icon: string
  items: ChecklistItem[]
}

export const CHECKLIST: ChecklistSpace[] = [
  { space: 'Entry', icon: 'door-front', items: [
    { name: 'Door Operation', hint: 'Opens/closes/latches smoothly without sticking' },
    { name: 'Door Hardware / Locks', hint: 'Handle, lock set, door stopper — all present and working' },
    { name: 'Flooring Condition', hint: 'Tap for hollow tiles, check cracks, lippage, grout gaps' },
    { name: 'Wall Finish / Paint', hint: 'Even coat, no cracks, stains, peeling or roller marks' },
  ]},
  { space: 'Living Room', icon: 'weekend', items: [
    { name: 'Flooring Condition', hint: 'Tap test for hollow tiles, check edges and grout' },
    { name: 'Wall Finish / Paint', hint: 'Even coat, no cracks, stains, peeling or patches' },
    { name: 'Ceiling Condition', hint: 'Check for cracks, seepage stains, uneven plaster' },
    { name: 'Window Operation', hint: 'Opens/closes/locks smoothly, no sticking' },
    { name: 'Window Glass / Screens', hint: 'No cracks, chips, or missing screens' },
    { name: 'Electrical Outlets', hint: 'Test all sockets with tester' },
    { name: 'Lighting Fixtures', hint: 'All fittings present and operational' },
    { name: 'Skirting', hint: 'Properly fixed, no gaps at wall junction' },
  ]},
  { space: 'Balcony', icon: 'park', items: [
    { name: 'Flooring / Drainage', hint: 'Pour water — check slope drains fully. No pooling.' },
    { name: 'Railing Stability', hint: 'Push test — no movement. Height >= 1m' },
    { name: 'Wall Finish / Paint', hint: 'External grade finish, no peeling or seepage' },
    { name: 'Ceiling Condition', hint: 'Check for water stains, cracks, seepage' },
    { name: 'Door Operation', hint: 'Balcony door latches and locks properly' },
    { name: 'Electrical Outlets', hint: 'Weatherproof socket present and working' },
  ]},
  { space: 'Kitchen', icon: 'kitchen', items: [
    { name: 'Flooring Condition', hint: 'Tap test, hollow tiles, grout, slope to drain' },
    { name: 'Wall Finish / Paint', hint: 'No cracks, peeling or seepage marks' },
    { name: 'Ceiling Condition', hint: 'No cracks, seepage stains or uneven plaster' },
    { name: 'Countertop Condition', hint: 'No chips, cracks, stains or uneven joints' },
    { name: 'Cabinet Doors / Drawers', hint: 'Open/close smoothly, hinges aligned' },
    { name: 'Sink / Faucet Operation', hint: 'Water flows, no leaks, drain works' },
    { name: 'Plumbing Leaks (Under Sink)', hint: 'Open cabinet and check for moisture or leaks' },
    { name: 'Electrical Outlets', hint: 'All sockets tested, correct polarity' },
    { name: 'Window Operation', hint: 'Opens/closes/locks smoothly' },
  ]},
  { space: 'Utility Area', icon: 'local_laundry_service', items: [
    { name: 'Flooring / Drainage', hint: 'Check slope and drainage for washing machine area' },
    { name: 'Wall Finish / Paint', hint: 'No seepage, even finish' },
    { name: 'Plumbing Provision', hint: 'Inlet and outlet connections present and capped' },
    { name: 'Electrical Outlets', hint: 'Socket for washing machine present and working' },
    { name: 'Door Operation', hint: 'Door latches and locks properly' },
  ]},
  { space: 'Master Bedroom', icon: 'king_bed', items: [
    { name: 'Flooring Condition', hint: 'Tap test for hollow tiles, check grout gaps' },
    { name: 'Wall Finish / Paint', hint: 'Even coat, no cracks, stains or peeling' },
    { name: 'Ceiling Condition', hint: 'No cracks, seepage stains or uneven plaster' },
    { name: 'Window Operation', hint: 'Opens/closes/locks smoothly' },
    { name: 'Door Operation', hint: 'Main door and wardrobe doors operate correctly' },
    { name: 'Electrical Outlets', hint: 'All sockets tested, correct polarity' },
    { name: 'Lighting Fixtures', hint: 'All fittings present and operational' },
    { name: 'Skirting', hint: 'Properly fixed, no gaps, corners neat' },
  ]},
  { space: 'Master Toilet', icon: 'shower', items: [
    { name: 'Flooring / Drainage', hint: 'Pour water — drains fully within 30 sec' },
    { name: 'Wall Tiles Condition', hint: 'Tap test for hollow, check grout, no chips' },
    { name: 'Ceiling Condition', hint: 'No seepage stains, no cracks' },
    { name: 'Door Operation', hint: 'Latches, lock works, no binding' },
    { name: 'Wash Basin / Faucet', hint: 'Water flows, no drip, drain clears quickly' },
    { name: 'WC / Flush Operation', hint: 'Flush works, no leaks at base, seat present' },
    { name: 'Shower Area / Faucets', hint: 'Diverter works, no leaks, shower head functional' },
    { name: 'Exhaust Fan Provision', hint: 'Fan present and working or provision made' },
  ]},
  { space: 'Bedroom 2', icon: 'king_bed', items: [
    { name: 'Flooring Condition', hint: 'Tap test for hollow, check grout and edges' },
    { name: 'Wall Finish / Paint', hint: 'Even coat, no cracks, stains or peeling' },
    { name: 'Ceiling Condition', hint: 'No cracks, seepage or uneven plaster' },
    { name: 'Window Operation', hint: 'Opens/closes/locks smoothly' },
    { name: 'Door Operation', hint: 'Latches and locks properly' },
    { name: 'Electrical Outlets', hint: 'All sockets tested and working' },
  ]},
  { space: 'Toilet 2', icon: 'shower', items: [
    { name: 'Flooring / Drainage', hint: 'Pour water — verify slope drains fully' },
    { name: 'Wall Tiles Condition', hint: 'Tap test for hollow, check grout' },
    { name: 'Ceiling Condition', hint: 'No seepage stains or cracks' },
    { name: 'Door Operation', hint: 'Door latches, lock works' },
    { name: 'Wash Basin / Faucet', hint: 'Water flows, no drip, drain clears' },
    { name: 'WC / Flush Operation', hint: 'Flush works, no leaks at base' },
    { name: 'Shower Area / Faucets', hint: 'Diverter works, no leaks' },
  ]},
  { space: 'Bedroom 3', icon: 'king_bed', items: [
    { name: 'Flooring Condition', hint: 'Tap test for hollow, check grout and edges' },
    { name: 'Wall Finish / Paint', hint: 'Even coat, no cracks, stains or peeling' },
    { name: 'Ceiling Condition', hint: 'No cracks, seepage or uneven plaster' },
    { name: 'Window Operation', hint: 'Opens/closes/locks smoothly' },
    { name: 'Door Operation', hint: 'Latches and locks properly' },
    { name: 'Electrical Outlets', hint: 'All sockets tested and working' },
  ]},
  { space: 'Toilet 3', icon: 'shower', items: [
    { name: 'Flooring / Drainage', hint: 'Pour water — verify slope drains fully' },
    { name: 'Wall Tiles Condition', hint: 'Tap test for hollow, check grout' },
    { name: 'Ceiling Condition', hint: 'No seepage stains or cracks' },
    { name: 'Door Operation', hint: 'Door latches, lock works' },
    { name: 'Wash Basin / Faucet', hint: 'Water flows, no drip, drain clears' },
    { name: 'WC / Flush Operation', hint: 'Flush works, no leaks at base' },
    { name: 'Shower Area / Faucets', hint: 'Diverter works, no leaks' },
  ]},
  { space: 'Electrical System', icon: 'bolt', items: [
    { name: 'Main DB Board', hint: 'All MCBs labelled, cover intact, no exposed wiring' },
    { name: 'MCB / ELCB Operation', hint: 'Trip and reset each MCB, ELCB test' },
    { name: 'General Wiring', hint: 'No exposed wires anywhere in flat, conduits intact' },
  ]},
  { space: 'Plumbing System', icon: 'plumbing', items: [
    { name: 'Main Water Supply', hint: 'Main valve accessible and operates — flow confirmed' },
    { name: 'Water Pressure', hint: 'Adequate pressure at all points' },
    { name: 'Drainage Flow', hint: 'Flush all drains — clears quickly with no backup' },
    { name: 'Pipe Insulation / Leaks', hint: 'No visible leaks or damp patches at any pipe joint' },
  ]},
  { space: 'Structural & General', icon: 'architecture', items: [
    { name: 'Dampness / Seepage', hint: 'Check all external walls, bathrooms and kitchen for damp' },
    { name: 'Cracks in Walls / Ceiling', hint: 'Look for structural (wide/diagonal) or hairline cracks' },
    { name: 'Plastering Quality', hint: 'Tap test — no hollow areas, even surface finish' },
    { name: 'Floor Leveling', hint: 'Spirit level on multiple floor zones — no high/low spots' },
    { name: 'General Cleanliness', hint: 'No construction debris, cement splatter, or dirt' },
  ]},
  { space: 'Final Checks', icon: 'check_circle', items: [
    { name: 'Keys Handover', hint: 'All keys received — main door, bedroom doors, mailbox' },
    { name: 'Manuals / Warranties', hint: 'Equipment manuals and warranty cards provided' },
    { name: 'Intercom Operation', hint: 'Test call to lobby / security — working' },
    { name: 'Fire Safety Equipment', hint: 'Smoke detector and fire extinguisher present' },
    { name: 'Final Sign-off', hint: 'Client and inspector both sign acknowledgement form' },
  ]},
]

export const WT_DIRS = [
  { key: 'd0', label: 'Entry View', icon: 'logout' },
  { key: 'd1', label: 'Left Wall', icon: 'chevron_left' },
  { key: 'd2', label: 'Right Wall', icon: 'chevron_right' },
  { key: 'd3', label: 'Facing Wall', icon: 'crop_square' },
]

export const SEVERITY_COLORS: Record<string, { bg: string; fg: string }> = {
  Major: { bg: COLORS.redL, fg: COLORS.redD },
  Minor: { bg: COLORS.blueBg, fg: COLORS.blueD },
  Cosmetic: { bg: COLORS.greenBg, fg: COLORS.greenD },
  Info: { bg: '#EDF2F7', fg: '#4a5568' },
}

export const STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  Open: { bg: COLORS.redL, fg: COLORS.redD },
  Closed: { bg: COLORS.greenBg, fg: COLORS.greenD },
  'In Progress': { bg: COLORS.amberBg, fg: COLORS.amberD },
}

export const FLOOR_TYPES = ['Vitrified Tiles', 'Antiskid Tiles', 'Porcelain Tiles', 'Marble', 'Granite', 'Engineered Wood', 'Hardwood', 'Laminate', 'Not Available']
export const WALL_TYPES = ['Plastic Emulsion Paint', 'Oil Bound Distemper', 'Ceramic Tiles', 'Vitrified Tiles', 'Texture Paint', 'Not Available']
export const DOOR_TYPES = ['Flush Door', 'Hardwood Door', 'UPVC Door', 'Aluminium Door', 'Glass Door', 'NA']
export const WIN_TYPES = ['UPVC Sliding', 'UPVC Casement', 'Aluminium Sliding', 'Aluminium Casement', 'Not Available']
export const RAILING_TYPES = ['MS (Mild Steel)', 'SS (Stainless Steel)', 'Aluminium', 'Glass', 'NA']
export const BRAND_OPTS = ['Schneider Electric', 'Legrand', 'Havells', 'Anchor', 'GM Modular', 'Finolex', 'NA']
export const SANITARY_OPTS = ['Grohe', 'Kohler', 'Jaquar', 'Hindware', 'Cera', 'Parryware', 'American Standard', 'NA']
export const FAUCET_OPTS = ['Grohe', 'Kohler', 'Jaquar', 'Hindware', 'Cera', 'Marc', 'Oleanna', 'NA']

export interface ElecParam {
  name: string
  icon: string
  desc: string
  std: string
  prop: string
  needsReading: boolean
  readingLabel?: string
  readingPlaceholder?: string
  passDesc: string
  failDesc: string
}

export const ELEC_PARAMS: ElecParam[] = [
  { name: 'Line–Neutral Voltage', icon: 'bolt', desc: 'Voltage between live and neutral. Safe range: 220–240V.', std: '220 – 240 V', prop: 'voltage', needsReading: true, readingLabel: 'Voltage (V)', readingPlaceholder: 'e.g. 230', passDesc: 'Voltage within 220–240V range.', failDesc: 'Voltage outside range — indicates supply fault.' },
  { name: 'Neutral–Earth Voltage', icon: 'battery_charging_full', desc: 'Voltage between neutral and earth. Should be below 2V.', std: '< 2 V', prop: 'ne_voltage', needsReading: true, readingLabel: 'N-E voltage (V)', readingPlaceholder: 'e.g. 0.5', passDesc: 'N-E voltage below 2V. Earthing effective.', failDesc: 'N-E voltage above 2V. Wiring fault detected.' },
  { name: 'Socket Wiring & Polarity', icon: 'power', desc: 'Verifies live, neutral and earth connected correctly.', std: 'Correct wiring', prop: 'polarity', needsReading: false, passDesc: 'Socket wiring correct.', failDesc: 'Reversed polarity or incorrect connection.' },
  { name: 'Earth Continuity', icon: 'public', desc: 'Confirms earth conductor is connected from socket to DB.', std: 'Earth present', prop: 'earth', needsReading: false, passDesc: 'Earth continuity confirmed.', failDesc: 'Earth connection absent or broken.' },
  { name: 'RCD / ELCB Presence', icon: 'security', desc: 'RCD/ELCB must be installed in Distribution Board.', std: 'Mandatory', prop: 'rcd_present', needsReading: false, passDesc: 'RCD/ELCB detected.', failDesc: 'RCD/ELCB not found — must be installed.' },
  { name: 'RCD Trip Function Test', icon: 'science', desc: 'Tests whether RCD trips when TEST button pressed.', std: 'Must trip on TEST', prop: 'rcd_trip', needsReading: false, passDesc: 'RCD trips correctly.', failDesc: 'RCD did not trip — device faulty.' },
  { name: 'MCB Operation Check', icon: 'build', desc: 'Each MCB should trip and reset correctly.', std: 'All MCBs labelled', prop: 'mcb', needsReading: false, passDesc: 'All MCBs operating correctly.', failDesc: 'MCB fault detected.' },
]

export interface SlopeArea {
  id: string
  name: string
  icon: string
  desc: string
}

export const SLOPE_AREAS: SlopeArea[] = [
  { id: 'balcony', name: 'Balcony', icon: 'park', desc: 'Critical — water must drain completely.' },
  { id: 'kitchen', name: 'Kitchen', icon: 'kitchen', desc: 'Drain under sink and floor drain.' },
  { id: 'mtoilet', name: 'Master Toilet', icon: 'shower', desc: 'Full wet area — pour water, check drain.' },
  { id: 'toilet2', name: 'Toilet 2', icon: 'shower', desc: 'Full wet area — pour water, check drain.' },
  { id: 'toilet3', name: 'Toilet 3', icon: 'shower', desc: 'Full wet area — pour water, check drain.' },
  { id: 'utility', name: 'Utility Area', icon: 'local_laundry_service', desc: 'Washing machine drainage area.' },
  { id: 'wash', name: 'Wash Area', icon: 'water_drop', desc: 'Hand wash or service area.' },
  { id: 'terrace', name: 'Terrace/Roof', icon: 'roofing', desc: 'Standing water causes seepage.' },
  { id: 'parking', name: 'Parking/Lobby', icon: 'local_parking', desc: 'Check slope and drainage channels.' },
]

export const SLOPE_DRAIN_TIMES = ['< 10 seconds', '10–30 seconds', '30–60 seconds', '> 1 minute — pooling', 'Does not drain']
export const SLOPE_POOLING = ['No pooling observed', 'Minor pooling at edge', 'Significant pooling', 'Water stagnant']
