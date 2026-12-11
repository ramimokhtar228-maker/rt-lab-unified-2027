import { LabInstrument, InstrumentTransmission } from '../types';

export const INITIAL_INSTRUMENTS: LabInstrument[] = [
  {
    id: "inst-cbc-01",
    name: "Mindray BC-5380",
    model: "BC-5380 Auto Hematology",
    manufacturer: "Mindray Medical",
    category: "hematology",
    protocol: "ASTM-E1381",
    connectionPort: "COM3 (RS-232 / 9600-8-N-1)",
    status: "online",
    supportedProfiles: ["CBC"],
    lastSyncTime: "منذ 4 دقائق",
    totalTestsRun: 1420,
    serialNumber: "MIND-BC5380-EG-8821",
    autoApproveNormal: true
  },
  {
    id: "inst-chem-01",
    name: "Roche Cobas c311",
    model: "Cobas c311 Chemistry Analyzer",
    manufacturer: "Roche Diagnostics",
    category: "biochemistry",
    protocol: "HL7-v2",
    connectionPort: "192.168.1.105:5100 (TCP/IP LAN)",
    status: "online",
    supportedProfiles: ["LFT", "KFT", "LIPID", "GLYCEMIC"],
    lastSyncTime: "منذ 9 دقائق",
    totalTestsRun: 3890,
    serialNumber: "ROCHE-C311-2024-KASR",
    autoApproveNormal: false
  },
  {
    id: "inst-cbc-02",
    name: "Sysmex XN-550",
    model: "XN-550 Automated Hematology",
    manufacturer: "Sysmex Corporation",
    category: "hematology",
    protocol: "ASTM-E1381",
    connectionPort: "COM4 (USB-Serial / 19200-8-N-1)",
    status: "online",
    supportedProfiles: ["CBC"],
    lastSyncTime: "منذ 15 دقيقة",
    totalTestsRun: 2150,
    serialNumber: "SYSMEX-XN550-9941-RT",
    autoApproveNormal: true
  },
  {
    id: "inst-coag-01",
    name: "Horiba Yumizen G200",
    model: "Yumizen G200 Coagulation",
    manufacturer: "Horiba Medical",
    category: "coagulation",
    protocol: "RS232_Serial",
    connectionPort: "COM1 (RS-232 / 9600-8-N-1)",
    status: "online",
    supportedProfiles: ["COAG"],
    lastSyncTime: "منذ 22 دقيقة",
    totalTestsRun: 840,
    serialNumber: "HORIBA-G200-EGY-04",
    autoApproveNormal: true
  },
  {
    id: "inst-immuno-01",
    name: "Roche Cobas e411",
    model: "Cobas e411 Immunoassay (ECLIA)",
    manufacturer: "Roche Diagnostics",
    category: "immunoassay",
    protocol: "HL7-v2",
    connectionPort: "192.168.1.110:5100 (TCP/IP LAN)",
    status: "online",
    supportedProfiles: ["THYROID", "HORMONES", "FERRITIN", "TUMOR_MARKERS"],
    lastSyncTime: "منذ 35 دقيقة",
    totalTestsRun: 1680,
    serialNumber: "ROCHE-E411-9844-RT",
    autoApproveNormal: false
  }
];

export const SAMPLE_INSTRUMENT_TRANSMISSIONS: InstrumentTransmission[] = [];

