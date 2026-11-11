// Bharat Brief — India Problem Intelligence Cartographic Data
// Geographically accurate official boundary with Survey of India standards

export interface Hotspot {
  id: string;
  name: string;
  state: string;
  sector: 'climate' | 'agri' | 'health' | 'water' | 'msme' | 'transport' | 'finance' | 'education' | 'infra';
  title: string;
  urgency: number;
  sources: string;
  lat: number;
  lon: number;
  x: number;
  y: number;
}

export interface TopoContour {
  id: string;
  name: string;
  d: string;
  elevation: string;
}

export interface GridLine {
  deg: number;
  d: string;
  label: string;
  labelPos: [number, number];
}

export interface IntelligenceArc {
  from: string;
  to: string;
  d: string;
  label: string;
}

export const INDIA_OUTLINE_PATH = "M 100.4,409.0 L 104.0,403.9 L 112.6,404.4 L 113.9,396.1 L 115.2,398.6 L 116.9,396.4 L 118.2,398.3 L 131.4,396.6 L 134.5,399.6 L 141.1,399.6 L 143.0,396.6 L 153.1,393.5 L 153.3,397.6 L 156.5,398.5 L 165.6,394.0 L 162.9,393.0 L 165.0,387.0 L 155.4,369.9 L 155.3,362.5 L 146.5,362.2 L 142.8,356.8 L 144.4,342.0 L 129.6,337.3 L 131.3,326.7 L 148.8,306.6 L 153.7,306.7 L 157.5,313.7 L 160.0,314.0 L 183.0,307.8 L 194.0,288.3 L 206.4,282.0 L 216.5,259.8 L 229.3,253.7 L 227.3,249.8 L 228.5,246.6 L 245.5,232.5 L 241.4,231.1 L 244.6,224.0 L 240.8,217.0 L 243.6,212.8 L 260.6,204.7 L 254.6,198.5 L 245.3,198.3 L 245.7,189.7 L 244.1,192.0 L 237.9,191.5 L 221.9,183.8 L 220.9,164.4 L 216.5,152.7 L 217.2,149.1 L 222.1,148.1 L 223.9,143.0 L 230.6,140.5 L 233.0,134.8 L 223.4,132.1 L 225.0,124.8 L 216.5,124.0 L 210.6,120.3 L 209.5,116.3 L 200.5,117.6 L 196.7,114.8 L 198.2,107.2 L 207.1,102.2 L 209.1,96.3 L 227.1,96.3 L 222.6,91.2 L 231.0,93.7 L 239.3,89.2 L 242.6,90.1 L 245.2,87.0 L 250.3,91.1 L 260.0,87.5 L 262.6,93.2 L 270.0,99.3 L 289.1,108.7 L 292.8,112.0 L 291.0,114.3 L 292.9,117.0 L 305.3,120.1 L 307.9,124.6 L 304.2,124.6 L 305.8,126.1 L 319.0,126.5 L 318.5,122.9 L 322.7,124.4 L 325.6,120.2 L 334.5,116.9 L 345.2,117.4 L 347.6,113.7 L 358.5,118.3 L 364.3,117.5 L 371.0,123.2 L 365.5,144.6 L 359.1,146.9 L 359.4,150.4 L 353.2,150.6 L 355.1,155.3 L 351.5,161.4 L 339.3,162.3 L 343.8,170.6 L 339.7,170.9 L 340.8,177.4 L 351.5,179.8 L 348.8,185.7 L 355.3,192.4 L 351.2,197.3 L 348.5,195.8 L 340.9,201.9 L 337.4,199.4 L 336.2,193.2 L 329.5,195.9 L 328.3,197.4 L 331.3,200.0 L 329.5,204.3 L 332.2,204.2 L 336.8,210.2 L 335.2,215.5 L 338.3,219.6 L 335.5,222.0 L 339.4,227.9 L 344.6,223.8 L 351.2,233.6 L 361.1,235.0 L 369.5,240.1 L 369.9,245.0 L 387.2,252.5 L 372.3,264.6 L 373.2,268.3 L 369.5,272.0 L 370.7,277.7 L 367.3,280.3 L 365.8,286.9 L 375.7,293.5 L 376.8,290.3 L 391.2,298.2 L 393.6,303.7 L 396.5,303.0 L 406.2,310.4 L 410.4,308.7 L 418.9,314.7 L 424.7,313.6 L 425.3,319.0 L 435.4,320.1 L 438.3,323.1 L 439.9,319.5 L 450.5,322.7 L 450.1,320.3 L 456.8,318.5 L 460.1,321.8 L 467.4,322.9 L 467.9,330.0 L 480.2,334.2 L 480.6,337.0 L 489.8,334.1 L 494.9,341.5 L 498.9,339.2 L 505.7,340.3 L 514.6,345.1 L 522.2,341.1 L 522.7,344.4 L 528.2,346.9 L 540.5,343.5 L 543.1,346.6 L 547.1,337.2 L 542.7,328.2 L 547.4,312.0 L 546.2,307.8 L 551.8,307.4 L 556.6,303.8 L 561.7,306.5 L 560.3,319.8 L 563.5,323.3 L 559.6,327.6 L 568.3,335.7 L 573.8,334.4 L 584.6,338.3 L 595.7,333.5 L 603.7,336.7 L 625.5,335.8 L 630.0,333.1 L 633.7,334.8 L 633.2,324.9 L 635.1,324.2 L 632.8,319.5 L 624.6,319.4 L 622.5,310.4 L 630.7,313.7 L 637.9,310.1 L 639.3,312.3 L 644.8,311.3 L 648.9,307.2 L 647.8,303.8 L 659.7,299.0 L 658.9,296.2 L 662.3,291.5 L 675.6,290.7 L 682.0,280.7 L 691.3,274.3 L 695.1,278.7 L 709.5,281.9 L 712.7,276.5 L 723.7,271.6 L 726.9,276.7 L 730.7,276.7 L 724.6,281.0 L 725.5,285.3 L 733.5,281.1 L 732.4,283.3 L 735.6,288.3 L 727.5,297.4 L 730.7,299.0 L 736.4,296.0 L 753.0,302.4 L 751.1,305.1 L 753.3,306.4 L 752.7,309.5 L 749.8,309.3 L 741.7,316.4 L 747.8,327.7 L 741.4,326.7 L 737.6,322.1 L 726.9,324.3 L 709.1,338.4 L 702.8,340.4 L 700.9,344.4 L 703.6,353.5 L 697.2,365.8 L 691.3,369.9 L 690.0,374.3 L 693.7,376.5 L 693.1,381.1 L 686.0,392.0 L 680.6,407.4 L 671.6,403.6 L 666.0,405.1 L 662.1,401.7 L 664.5,411.3 L 663.4,424.7 L 661.3,427.7 L 657.6,426.8 L 659.3,445.7 L 655.6,447.4 L 654.9,452.5 L 652.7,453.5 L 648.1,448.3 L 645.9,452.6 L 638.6,410.6 L 633.8,412.3 L 631.4,410.1 L 631.7,416.3 L 627.1,420.6 L 628.7,425.6 L 623.9,429.4 L 619.3,421.1 L 619.4,426.4 L 617.8,425.4 L 613.6,413.1 L 618.4,401.1 L 623.1,401.9 L 624.9,398.1 L 627.0,400.3 L 626.7,397.7 L 630.2,400.4 L 630.6,395.5 L 636.1,393.6 L 639.0,385.9 L 637.6,381.9 L 643.3,382.6 L 641.9,378.8 L 634.0,375.0 L 597.5,376.0 L 583.9,372.3 L 585.2,356.6 L 580.5,349.5 L 578.2,356.1 L 573.3,355.1 L 568.8,351.9 L 567.4,345.8 L 563.2,345.4 L 566.5,349.4 L 557.9,348.9 L 559.6,346.9 L 552.1,339.9 L 550.4,343.6 L 554.7,346.6 L 546.9,351.7 L 545.4,359.8 L 549.0,359.9 L 555.0,367.2 L 561.1,366.8 L 561.7,370.7 L 565.5,373.1 L 563.6,375.5 L 552.9,374.7 L 551.9,380.8 L 550.4,382.6 L 546.1,381.0 L 543.2,387.5 L 550.4,394.5 L 559.4,397.0 L 560.2,404.1 L 555.8,407.0 L 555.4,412.2 L 560.9,415.9 L 559.0,421.7 L 565.2,422.7 L 561.9,427.7 L 564.6,431.7 L 566.8,453.6 L 566.0,450.8 L 562.8,459.6 L 547.6,459.3 L 520.1,464.3 L 521.4,482.5 L 509.4,496.8 L 477.2,513.1 L 452.2,541.6 L 413.1,572.7 L 413.1,583.8 L 381.8,598.5 L 371.4,599.7 L 364.7,618.2 L 370.5,669.7 L 361.0,692.7 L 360.9,733.9 L 349.4,735.0 L 339.2,753.5 L 346.0,761.5 L 325.6,768.3 L 318.1,784.8 L 309.1,791.7 L 287.9,769.1 L 269.0,710.8 L 249.3,676.1 L 239.9,630.8 L 219.5,597.5 L 203.6,519.7 L 203.7,490.3 L 199.3,467.7 L 166.8,482.2 L 151.0,479.3 L 121.8,449.9 L 132.6,441.2 L 126.0,431.7 L 99.8,411.2 Z";

export const TOPOGRAPHIC_CONTOURS: TopoContour[] = [
  {
    "id": "himalaya-alpine",
    "name": "Himalayan High Altitude Ridge (>4,500m)",
    "d": "M 230.0,118.1 L 263.5,132.7 L 308.2,142.3 L 341.7,181.1 L 375.3,234.3 L 420.0,263.3 L 475.9,294.8 L 543.0,311.7 L 598.9,311.7 L 665.9,302.1 L 733.0,294.8",
    "elevation": "4500m"
  },
  {
    "id": "shivalik-foothills",
    "name": "Sub-Himalayan Shivalik Belt (1,200m\u20132,000m)",
    "d": "M 247.8,181.1 L 285.9,205.3 L 323.9,239.1 L 364.1,282.7 L 431.2,316.6 L 498.3,335.9 L 565.3,335.9 L 632.4,331.1 L 699.5,321.4",
    "elevation": "1500m"
  },
  {
    "id": "gangetic-alluvium",
    "name": "Indo-Gangetic Basin Depression",
    "d": "M 263.5,253.7 L 301.5,292.4 L 370.8,335.9 L 431.2,367.4 L 498.3,374.7 L 554.1,391.6",
    "elevation": "200m"
  },
  {
    "id": "vindhya-crest",
    "name": "Vindhya & Satpura Central Highlands",
    "d": "M 218.8,423.1 L 274.7,427.9 L 330.6,420.6 L 386.5,413.4 L 442.4,415.8 L 498.3,427.9",
    "elevation": "750m"
  },
  {
    "id": "western-ghats-escarpment",
    "name": "Western Ghats Escarpment (Sahyadri Ridge)",
    "d": "M 212.1,481.1 L 221.0,512.6 L 225.5,548.9 L 234.4,585.2 L 247.8,621.5 L 256.8,650.5 L 270.2,682.0 L 285.9,713.5 L 299.3,747.3 L 306.0,781.2",
    "elevation": "1200m"
  },
  {
    "id": "deccan-plateau-shield",
    "name": "Deccan Craton / Peninsular Plateau",
    "d": "M 241.1,500.5 L 297.0,495.7 L 352.9,512.6 L 375.3,561.0 L 352.9,621.5 L 330.6,657.8 L 314.9,694.1 L 292.6,657.8 L 263.5,597.3 L 241.1,548.9 L 241.1,500.5",
    "elevation": "600m"
  }
];

export const PARALLELS: GridLine[] = [
  {
    "deg": 36,
    "d": "M 95.8,113.3 L 185.2,113.3 L 274.7,113.3 L 364.1,113.3 L 453.5,113.3 L 543.0,113.3 L 632.4,113.3 L 721.8,113.3",
    "label": "36\u00b0N",
    "labelPos": [
      95.8,
      113.3
    ]
  },
  {
    "deg": 32,
    "d": "M 95.8,210.1 L 185.2,210.1 L 274.7,210.1 L 364.1,210.1 L 453.5,210.1 L 543.0,210.1 L 632.4,210.1 L 721.8,210.1",
    "label": "32\u00b0N",
    "labelPos": [
      95.8,
      210.1
    ]
  },
  {
    "deg": 28,
    "d": "M 95.8,306.9 L 185.2,306.9 L 274.7,306.9 L 364.1,306.9 L 453.5,306.9 L 543.0,306.9 L 632.4,306.9 L 721.8,306.9",
    "label": "28\u00b0N",
    "labelPos": [
      95.8,
      306.9
    ]
  },
  {
    "deg": 24,
    "d": "M 95.8,403.7 L 185.2,403.7 L 274.7,403.7 L 364.1,403.7 L 453.5,403.7 L 543.0,403.7 L 632.4,403.7 L 721.8,403.7",
    "label": "24\u00b0N (Tropic of Cancer)",
    "labelPos": [
      95.8,
      403.7
    ]
  },
  {
    "deg": 20,
    "d": "M 95.8,500.5 L 185.2,500.5 L 274.7,500.5 L 364.1,500.5 L 453.5,500.5 L 543.0,500.5 L 632.4,500.5 L 721.8,500.5",
    "label": "20\u00b0N",
    "labelPos": [
      95.8,
      500.5
    ]
  },
  {
    "deg": 16,
    "d": "M 95.8,597.3 L 185.2,597.3 L 274.7,597.3 L 364.1,597.3 L 453.5,597.3 L 543.0,597.3 L 632.4,597.3 L 721.8,597.3",
    "label": "16\u00b0N",
    "labelPos": [
      95.8,
      597.3
    ]
  },
  {
    "deg": 12,
    "d": "M 95.8,694.1 L 185.2,694.1 L 274.7,694.1 L 364.1,694.1 L 453.5,694.1 L 543.0,694.1 L 632.4,694.1 L 721.8,694.1",
    "label": "12\u00b0N",
    "labelPos": [
      95.8,
      694.1
    ]
  },
  {
    "deg": 8,
    "d": "M 95.8,790.9 L 185.2,790.9 L 274.7,790.9 L 364.1,790.9 L 453.5,790.9 L 543.0,790.9 L 632.4,790.9 L 721.8,790.9",
    "label": "8\u00b0N",
    "labelPos": [
      95.8,
      790.9
    ]
  }
];

export const MERIDIANS: GridLine[] = [
  {
    "deg": 72,
    "d": "M 185.2,790.9 L 185.2,694.1 L 185.2,597.3 L 185.2,500.5 L 185.2,403.7 L 185.2,306.9 L 185.2,210.1 L 185.2,113.3",
    "label": "72\u00b0E",
    "labelPos": [
      185.2,
      113.3
    ]
  },
  {
    "deg": 76,
    "d": "M 274.7,790.9 L 274.7,694.1 L 274.7,597.3 L 274.7,500.5 L 274.7,403.7 L 274.7,306.9 L 274.7,210.1 L 274.7,113.3",
    "label": "76\u00b0E",
    "labelPos": [
      274.7,
      113.3
    ]
  },
  {
    "deg": 80,
    "d": "M 364.1,790.9 L 364.1,694.1 L 364.1,597.3 L 364.1,500.5 L 364.1,403.7 L 364.1,306.9 L 364.1,210.1 L 364.1,113.3",
    "label": "80\u00b0E",
    "labelPos": [
      364.1,
      113.3
    ]
  },
  {
    "deg": 82.5,
    "d": "M 420.0,790.9 L 420.0,694.1 L 420.0,597.3 L 420.0,500.5 L 420.0,403.7 L 420.0,306.9 L 420.0,210.1 L 420.0,113.3",
    "label": "82.5\u00b0E (IST)",
    "labelPos": [
      420.0,
      113.3
    ]
  },
  {
    "deg": 88,
    "d": "M 543.0,790.9 L 543.0,694.1 L 543.0,597.3 L 543.0,500.5 L 543.0,403.7 L 543.0,306.9 L 543.0,210.1 L 543.0,113.3",
    "label": "88\u00b0E",
    "labelPos": [
      543.0,
      113.3
    ]
  },
  {
    "deg": 92,
    "d": "M 632.4,790.9 L 632.4,694.1 L 632.4,597.3 L 632.4,500.5 L 632.4,403.7 L 632.4,306.9 L 632.4,210.1 L 632.4,113.3",
    "label": "92\u00b0E",
    "labelPos": [
      632.4,
      113.3
    ]
  }
];

export const INTELLIGENCE_ARCS: IntelligenceArc[] = [
  {
    "from": "punjab",
    "to": "delhi",
    "d": "M 271.3,236.7 Q 272,280 302.2,292.1",
    "label": "Biomass / Air Quality Nexus"
  },
  {
    "from": "delhi",
    "to": "ladakh",
    "d": "M 302.2,292.1 Q 285,210 309.8,158.1",
    "label": "Himalayan Climate Telemetry"
  },
  {
    "from": "rajasthan",
    "to": "gujarat",
    "d": "M 208.0,348.3 Q 192,410 203.8,472.2",
    "label": "Arid Industrial Water Re-use"
  },
  {
    "from": "delhi",
    "to": "bihar",
    "d": "M 302.2,292.1 Q 380,305 479.0,364.7",
    "label": "National Health Mission Signal"
  },
  {
    "from": "maharashtra",
    "to": "bengaluru",
    "d": "M 259.9,503.4 Q 268,600 310.2,670.6",
    "label": "Agri-Credit & IoT Monitoring"
  },
  {
    "from": "bengaluru",
    "to": "tamilnadu",
    "d": "M 310.2,670.6 Q 318,695 304.6,715.9",
    "label": "Peninsular MSME Supply Chain"
  },
  {
    "from": "bihar",
    "to": "assam",
    "d": "M 479.0,364.7 Q 550,335 626.4,351.9",
    "label": "River Basin Flood Telemetry"
  },
  {
    "from": "koraput",
    "to": "bihar",
    "d": "M 424.7,529.3 Q 460,450 479.0,364.7",
    "label": "Eastern Mineral Belt Cold Storage"
  },
  {
    "from": "hyderabad",
    "to": "bengaluru",
    "d": "M 330.1,563.9 Q 312,615 310.2,670.6",
    "label": "Tech Talent & Decentralized Infra"
  },
  {
    "from": "wayanad",
    "to": "tamilnadu",
    "d": "M 277.6,701.8 Q 290,720 304.6,715.9",
    "label": "Western Ghats Ecological Sensors"
  }
];

export const PROBLEM_HOTSPOTS: Hotspot[] = [
  {
    "id": "delhi",
    "name": "Delhi-NCR",
    "state": "Delhi",
    "sector": "climate",
    "title": "AQI & Thermal Plant Emission Control",
    "urgency": 94,
    "sources": "GDELT / CPCB",
    "lat": 28.61,
    "lon": 77.23,
    "x": 302.2,
    "y": 292.1
  },
  {
    "id": "punjab",
    "name": "Ludhiana / Malwa",
    "state": "Punjab",
    "sector": "agri",
    "title": "Stubble Biogas & Water Table Depletion",
    "urgency": 89,
    "sources": "ICAR / Punjab Gaz.",
    "lat": 30.9,
    "lon": 75.85,
    "x": 271.3,
    "y": 236.7
  },
  {
    "id": "bihar",
    "name": "Patna / Muzaffarpur",
    "state": "Bihar",
    "sector": "health",
    "title": "Rural Diagnostic Deficit & Cold Chain",
    "urgency": 92,
    "sources": "NFHS-5 / PIB",
    "lat": 25.61,
    "lon": 85.14,
    "x": 479.0,
    "y": 364.7
  },
  {
    "id": "rajasthan",
    "name": "Jodhpur / Thar",
    "state": "Rajasthan",
    "sector": "water",
    "title": "Canal Tail-end Desilting & Brackish RO",
    "urgency": 86,
    "sources": "Jal Jeevan Mission",
    "lat": 26.29,
    "lon": 73.02,
    "x": 208.0,
    "y": 348.3
  },
  {
    "id": "gujarat",
    "name": "Surat / Vapi",
    "state": "Gujarat",
    "sector": "msme",
    "title": "Textile Dye Effluent ZLD Compliance",
    "urgency": 79,
    "sources": "GPCB / MSME Samadhaan",
    "lat": 21.17,
    "lon": 72.83,
    "x": 203.8,
    "y": 472.2
  },
  {
    "id": "maharashtra",
    "name": "Chhatrapati Sambhajinagar",
    "state": "Maharashtra",
    "sector": "agri",
    "title": "Drought Resilience & Micro-Irrigation Delays",
    "urgency": 91,
    "sources": "Agri Dept MH / News",
    "lat": 19.88,
    "lon": 75.34,
    "x": 259.9,
    "y": 503.4
  },
  {
    "id": "bengaluru",
    "name": "Bengaluru Outer Ring",
    "state": "Karnataka",
    "sector": "transport",
    "title": "Suburban Transit Bottlenecks & Tanker Mafia",
    "urgency": 87,
    "sources": "BBMP / Citizen Portals",
    "lat": 12.97,
    "lon": 77.59,
    "x": 310.2,
    "y": 670.6
  },
  {
    "id": "tamilnadu",
    "name": "Tiruppur / Coimbatore",
    "state": "Tamil Nadu",
    "sector": "finance",
    "title": "Export MSME Working Capital Credit Gap",
    "urgency": 81,
    "sources": "RBI SLBC / TEA",
    "lat": 11.1,
    "lon": 77.34,
    "x": 304.6,
    "y": 715.9
  },
  {
    "id": "kerala",
    "name": "Wayanad / Idukki",
    "state": "Kerala",
    "sector": "climate",
    "title": "Hill Ecology Landslide Early Warning Array",
    "urgency": 95,
    "sources": "KSDMA / Geological Survey",
    "lat": 11.68,
    "lon": 76.13,
    "x": 277.6,
    "y": 701.8
  },
  {
    "id": "telangana",
    "name": "Hyderabad / Medak",
    "state": "Telangana",
    "sector": "education",
    "title": "Vocational STEM Skill Mismatch in Semi-Urban",
    "urgency": 75,
    "sources": "TSCHE / AICTE",
    "lat": 17.38,
    "lon": 78.48,
    "x": 330.1,
    "y": 563.9
  },
  {
    "id": "odisha",
    "name": "Koraput / Rayagada",
    "state": "Odisha",
    "sector": "infra",
    "title": "Tribal Belt Cold Storage & Last-Mile Grid",
    "urgency": 84,
    "sources": "NITI Aayog Aspirational",
    "lat": 18.81,
    "lon": 82.71,
    "x": 424.7,
    "y": 529.3
  },
  {
    "id": "assam",
    "name": "Guwahati / Majuli",
    "state": "Assam",
    "sector": "infra",
    "title": "Brahmaputra Embankment Erosion Telemetry",
    "urgency": 90,
    "sources": "Brahmaputra Board / PIB",
    "lat": 26.14,
    "lon": 91.73,
    "x": 626.4,
    "y": 351.9
  },
  {
    "id": "ladakh",
    "name": "Leh / Nubra",
    "state": "Ladakh",
    "sector": "water",
    "title": "Glacial Retreat Artificial Ice Stupa Automation",
    "urgency": 88,
    "sources": "SECMOL / Dept of Science",
    "lat": 34.15,
    "lon": 77.57,
    "x": 309.8,
    "y": 158.1
  },
  {
    "id": "up",
    "name": "Varanasi / Mirzapur",
    "state": "Uttar Pradesh",
    "sector": "msme",
    "title": "Artisan Handloom Global Aggregation & Logistics",
    "urgency": 77,
    "sources": "ODOP / Export Council",
    "lat": 25.32,
    "lon": 83.0,
    "x": 431.2,
    "y": 371.8
  }
];

export const SECTOR_META: Record<string, { label: string; color: string; bg: string }> = {
  climate: { label: 'Climate & Environment', color: '#059669', bg: 'rgba(5, 150, 105, 0.15)' },
  agri: { label: 'Agriculture & Food', color: '#16A34A', bg: 'rgba(22, 163, 74, 0.15)' },
  health: { label: 'Healthcare & Nutrition', color: '#DC2626', bg: 'rgba(220, 38, 38, 0.15)' },
  water: { label: 'Water & Sanitation', color: '#0284C7', bg: 'rgba(2, 132, 199, 0.15)' },
  msme: { label: 'MSME & Industry', color: '#D97706', bg: 'rgba(217, 119, 6, 0.15)' },
  transport: { label: 'Transport & Mobility', color: '#9333EA', bg: 'rgba(147, 51, 234, 0.15)' },
  finance: { label: 'Financial Inclusion', color: '#2563EB', bg: 'rgba(37, 99, 235, 0.15)' },
  education: { label: 'Education & Skilling', color: '#7C3AED', bg: 'rgba(124, 58, 237, 0.15)' },
  infra: { label: 'Civic Infrastructure', color: '#EA580C', bg: 'rgba(234, 88, 12, 0.15)' },
};
