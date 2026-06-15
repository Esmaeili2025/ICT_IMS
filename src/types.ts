export enum AssetType {
  SERVER = 'SERVER',
  VM = 'VM',
  SWITCH = 'SWITCH',
  ROUTER = 'ROUTER',
  FIREWALL = 'FIREWALL',
  SOFTWARE = 'SOFTWARE',
  LICENSE = 'LICENSE',
}

export interface ITAsset {
  id: string;
  name: string;
  type: AssetType;
  tag: string; // QR / Asset Tag
  location: string; // Rack ID, Datacenter
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'DECOMMISSIONED';
  vendor: string;
  model: string;
  purchaseDate: string;
  expiryDate?: string;
  ipAddress?: string;
  macAddress?: string;
  assignedTo?: string;
  specs: Record<string, string | number>;
}

export interface ADUser {
  id: string;
  username: string;
  fullName: string;
  department: string;
  email: string;
  isDomainAdmin: boolean;
  status: 'ACTIVE' | 'DISABLED';
  lastSync: string;
  isPrivileged: boolean;
  mfaEnabled: boolean;
}

export interface VirtualMachine {
  id: string;
  name: string;
  hostName: string; // HPE G7 / HPE G10
  vCPUs: number;
  ramGb: number;
  storageGb: number;
  os: string;
  ipAddress: string;
  status: 'RUNNING' | 'STOPPED' | 'PAUSED';
  datastore: string;
}

export interface NetworkDevice {
  id: string;
  name: string;
  ipAddress: string;
  model: string;
  firmwareVersion: string;
  vlanRange?: string;
  configurationBackupDate: string;
  status: 'ONLINE' | 'OFFLINE';
  portsCount: number;
}

export interface BackupJob {
  id: string;
  name: string;
  source: string;
  target: string;
  schedule: string;
  rpoHours: number;
  rtoMinutes: number;
  lastRunStatus: 'SUCCESS' | 'WARNING' | 'FAILED' | 'RUNNING';
  lastRunTime: string;
  restoreTestedDate: string;
  restoreSuccessRate: number; // percentage
}

export interface AuditPlan {
  id: string;
  title: string;
  type: 'ISO9001' | 'ISO27001' | 'IMS' | 'INTERNAL';
  leadAuditor: string;
  startDate: string;
  endDate: string;
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE';
  checklistsCount: number;
  nonconformitiesCount: number;
}

export interface AuditChecklistItem {
  id: string;
  auditId: string;
  clause: string;
  question: string;
  complianceStatus: 'COMPLIANT' | 'OPPORTUNITY_FOR_IMPROVEMENT' | 'MINOR_NC' | 'MAJOR_NC';
  evidence?: string;
  notes?: string;
}

export interface NonConformity {
  id: string;
  auditId: string;
  description: string;
  clause: string;
  raisedBy: string;
  owner: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED_PENDING_EFFECTIVENESS' | 'CLOSED';
  correctiveAction?: string;
  preventiveAction?: string;
  targetDate: string;
  effectivenessEvaluation?: string;
}

export interface RiskRegisterItem {
  id: string;
  category: 'INFRASTRUCTURE' | 'SECURITY' | 'COMPLIANCE' | 'HUMAN_RESOURCE' | 'OPERATION';
  description: string;
  likelihood: number; // 1-5
  impact: number; // 1-5
  score: number; // Likelihood * Impact
  treatmentPlan: string;
  owner: string;
  status: 'IDENTIFIED' | 'TREATED' | 'MONITORED' | 'ACCEPTED';
}

export interface PolicyDocument {
  id: string;
  title: string;
  code: string; // e.g. IMS-POL-001
  type: 'POLICY' | 'PROCEDURE' | 'WORK_INSTRUCTION' | 'FORM';
  version: string;
  approvedBy: string;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'ARCHIVED';
  lastUpdated: string;
  pdfUrl?: string;
}

export interface ITSMTicket {
  id: string;
  type: 'INCIDENT' | 'PROBLEM' | 'CHANGE' | 'SERVICE_REQUEST';
  title: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  reporter: string;
  assignee?: string;
  status: 'NEW' | 'WORK_IN_PROGRESS' | 'PENDING_THIRD_PARTY' | 'RESOLVED' | 'CLOSED';
  createdAt: string;
  closedAt?: string;
}

export interface TrainingRecord {
  id: string;
  title: string;
  instructor: string;
  date: string;
  participantsCount: number;
  effectivenessScore?: number; // 1-100%
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
}

export interface EvidenceFile {
  id: string;
  title: string;
  type: 'IMAGE' | 'VIDEO' | 'AUDIO' | 'PDF' | 'LOG_FILE';
  filePath: string;
  uploadedBy: string;
  uploadDate: string;
  tags: string[];
  referenceId?: string; // Links to NC, Audit, Risk or Change ID
  fileSizeMb: number;
}

export interface HostServer {
  id: string;
  name: string;
  rackLocation: string;
  isPrimary: boolean;
  statusType: 'PRIMARY' | 'WARNING' | 'ALERT';
  cpuCoresUsed: number;
  cpuCoresTotal: number;
  ramGbUsed: number;
  ramGbTotal: number;
  statusMessage: string;
}

export interface ADConfig {
  ldapHost: string;
  ldapPort: string;
  baseDn: string;
  bindUsername: string;
  domainFqdn: string;
  pwMinLength: number;
  mfaEnforced: boolean;
}

