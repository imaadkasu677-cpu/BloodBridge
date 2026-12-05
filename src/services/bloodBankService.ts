import { createSeedDatabase, DATA_SOURCE_LABEL } from '../data/mockDatabase';
import type {
  Appointment,
  BloodBank,
  BloodDonation,
  BloodRequest,
  BloodStock,
  BloodTest,
  BloodTransaction,
  Doctor,
  Donor,
  EntityDatabase,
  Hospital,
  Recipient,
  Staff,
} from '../types/schema';

export type ApiMode = 'mock' | 'http';

export interface ServiceConfig {
  mode: ApiMode;
  baseUrl: string;
  sourceLabel: string;
  simulateError: boolean;
  simulatedDelayMs: number;
}

const STORAGE_KEY = 'bbms_mock_mysql_seed_v1';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';

class BloodBankService {
  private db: EntityDatabase;
  public simulateError = false;
  public simulatedDelayMs = 180;

  constructor() {
    this.db = this.loadInitialMockDb();
  }

  public getConfig(): ServiceConfig {
    return {
      mode: API_BASE_URL ? 'http' : 'mock',
      baseUrl: API_BASE_URL || '/api (mock adapter)',
      sourceLabel: API_BASE_URL ? `Live API (${API_BASE_URL})` : DATA_SOURCE_LABEL,
      simulateError: this.simulateError,
      simulatedDelayMs: this.simulatedDelayMs,
    };
  }

  private loadInitialMockDb(): EntityDatabase {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as EntityDatabase;
        if (parsed && Array.isArray(parsed.donors) && Array.isArray(parsed.bloodStock)) {
          return parsed;
        }
      }
    } catch {
      // Fall back to fresh seed if storage is unavailable
    }
    const seed = createSeedDatabase();
    this.persistMockDb(seed);
    return seed;
  }

  private persistMockDb(next: EntityDatabase) {
    this.db = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }

  public async resetDemoData(): Promise<EntityDatabase> {
    await this.simulateNetwork();
    const fresh = createSeedDatabase();
    this.persistMockDb(fresh);
    return structuredClone(fresh);
  }

  private async simulateNetwork(): Promise<void> {
    if (this.simulatedDelayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.simulatedDelayMs));
    }
    if (this.simulateError) {
      throw new Error('Simulated API error: Unable to reach backend service. Disable "Simulate Error" or retry.');
    }
  }

  private async requestHttp<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
      ...init,
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `API request failed (${response.status})`);
    }
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  public async getSnapshot(): Promise<EntityDatabase> {
    if (API_BASE_URL) {
      const [
        donors,
        hospitals,
        recipients,
        bloodBanks,
        bloodStock,
        donations,
        requests,
        transactions,
        doctors,
        staff,
        bloodTests,
        appointments,
      ] = await Promise.all([
        this.requestHttp<Donor[]>('/donors'),
        this.requestHttp<Hospital[]>('/hospitals'),
        this.requestHttp<Recipient[]>('/recipients'),
        this.requestHttp<BloodBank[]>('/blood-banks'),
        this.requestHttp<BloodStock[]>('/blood-stock'),
        this.requestHttp<BloodDonation[]>('/donations'),
        this.requestHttp<BloodRequest[]>('/blood-requests'),
        this.requestHttp<BloodTransaction[]>('/transactions'),
        this.requestHttp<Doctor[]>('/doctors'),
        this.requestHttp<Staff[]>('/staff'),
        this.requestHttp<BloodTest[]>('/blood-tests'),
        this.requestHttp<Appointment[]>('/appointments'),
      ]);
      return {
        donors,
        hospitals,
        recipients,
        bloodBanks,
        bloodStock,
        donations,
        requests,
        transactions,
        doctors,
        staff,
        bloodTests,
        appointments,
      };
    }
    await this.simulateNetwork();
    return structuredClone(this.db);
  }

  // Relationship-aware query helpers matching SQL stored procedures & API contract
  public async getDonorsByBloodGroup(bloodGroup: string): Promise<Donor[]> {
    if (API_BASE_URL) {
      return this.requestHttp<Donor[]>(`/donors?blood_group=${encodeURIComponent(bloodGroup)}`);
    }
    await this.simulateNetwork();
    return this.db.donors.filter((d) => d.blood_group === bloodGroup);
  }

  public async getDonationsByDonor(donorId: number): Promise<BloodDonation[]> {
    if (API_BASE_URL) {
      return this.requestHttp<BloodDonation[]>(`/donations?donor_id=${donorId}`);
    }
    await this.simulateNetwork();
    return this.db.donations.filter((d) => d.donor_id === donorId);
  }

  public async getRecipientsByHospital(hospitalId: number): Promise<Recipient[]> {
    if (API_BASE_URL) {
      return this.requestHttp<Recipient[]>(`/recipients?hospital_id=${hospitalId}`);
    }
    await this.simulateNetwork();
    return this.db.recipients.filter((r) => r.hospital_id === hospitalId);
  }

  public async getAvailableStockByBank(bankId: number): Promise<BloodStock[]> {
    if (API_BASE_URL) {
      return this.requestHttp<BloodStock[]>(`/blood-stock?bank_id=${bankId}`);
    }
    await this.simulateNetwork();
    return this.db.bloodStock.filter((s) => s.bank_id === bankId);
  }

  public async getBloodRequestsFiltered(filters: {
    status?: string;
    priority?: string;
    bloodGroup?: string;
  }): Promise<BloodRequest[]> {
    if (API_BASE_URL) {
      const params = new URLSearchParams();
      if (filters.status) params.set('status', filters.status);
      if (filters.priority) params.set('priority', filters.priority);
      if (filters.bloodGroup) params.set('blood_group', filters.bloodGroup);
      return this.requestHttp<BloodRequest[]>(`/blood-requests?${params.toString()}`);
    }
    await this.simulateNetwork();
    return this.db.requests.filter((r) => {
      if (filters.status && r.request_status !== filters.status) return false;
      if (filters.priority && r.priority !== filters.priority) return false;
      if (filters.bloodGroup && r.blood_group !== filters.bloodGroup) return false;
      return true;
    });
  }

  // Generic CRUD helpers for mock & HTTP modes
  private nextAutoId<T>(items: T[], selector: (item: T) => number): number {
    return items.reduce((max, item) => Math.max(max, selector(item)), 0) + 1;
  }

  public async saveDonor(payload: Donor, isEdit: boolean): Promise<Donor> {
    if (API_BASE_URL) {
      return this.requestHttp<Donor>(isEdit ? `/donors/${payload.donor_id}` : '/donors', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    if (isEdit) {
      next.donors = next.donors.map((d) => (d.donor_id === payload.donor_id ? payload : d));
    } else {
      next.donors.push(payload);
    }
    this.persistMockDb(next);
    return payload;
  }

  public async deleteDonor(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/donors/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    const hasDeps =
      this.db.donations.some((d) => d.donor_id === id) ||
      this.db.bloodTests.some((t) => t.donor_id === id) ||
      this.db.appointments.some((a) => a.donor_id === id);
    if (hasDeps) {
      throw new Error(
        `Foreign key constraint: Donor #${id} has linked donations, blood tests, or appointments. Remove dependent records first.`,
      );
    }
    const next = structuredClone(this.db);
    next.donors = next.donors.filter((d) => d.donor_id !== id);
    this.persistMockDb(next);
  }

  public async saveHospital(payload: Hospital, isEdit: boolean): Promise<Hospital> {
    if (API_BASE_URL) {
      return this.requestHttp<Hospital>(isEdit ? `/hospitals/${payload.hospital_id}` : '/hospitals', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    if (isEdit) {
      next.hospitals = next.hospitals.map((h) => (h.hospital_id === payload.hospital_id ? payload : h));
    } else {
      next.hospitals.push(payload);
    }
    this.persistMockDb(next);
    return payload;
  }

  public async deleteHospital(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/hospitals/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    const hasDeps =
      this.db.recipients.some((r) => r.hospital_id === id) ||
      this.db.doctors.some((d) => d.hospital_id === id) ||
      this.db.requests.some((r) => r.hospital_id === id);
    if (hasDeps) {
      throw new Error(
        `Foreign key constraint: Hospital #${id} is referenced by recipients, doctors, or blood requests.`,
      );
    }
    const next = structuredClone(this.db);
    next.hospitals = next.hospitals.filter((h) => h.hospital_id !== id);
    this.persistMockDb(next);
  }

  public async saveRecipient(payload: Recipient, isEdit: boolean): Promise<Recipient> {
    if (API_BASE_URL) {
      return this.requestHttp<Recipient>(isEdit ? `/recipients/${payload.recipient_id}` : '/recipients', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    if (isEdit) {
      next.recipients = next.recipients.map((r) => (r.recipient_id === payload.recipient_id ? payload : r));
    } else {
      next.recipients.push(payload);
    }
    this.persistMockDb(next);
    return payload;
  }

  public async deleteRecipient(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/recipients/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    if (this.db.requests.some((r) => r.recipient_id === id)) {
      throw new Error(`Foreign key constraint: Recipient #${id} has linked blood requests.`);
    }
    const next = structuredClone(this.db);
    next.recipients = next.recipients.filter((r) => r.recipient_id !== id);
    this.persistMockDb(next);
  }

  public async saveBloodBank(payload: Omit<BloodBank, 'bank_id'> & { bank_id?: number }, isEdit: boolean): Promise<BloodBank> {
    if (API_BASE_URL) {
      return this.requestHttp<BloodBank>(isEdit ? `/blood-banks/${payload.bank_id}` : '/blood-banks', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    const record: BloodBank = {
      ...payload,
      bank_id: isEdit && payload.bank_id ? payload.bank_id : this.nextAutoId(next.bloodBanks, (b) => b.bank_id),
    };
    if (isEdit) {
      next.bloodBanks = next.bloodBanks.map((b) => (b.bank_id === record.bank_id ? record : b));
    } else {
      next.bloodBanks.push(record);
    }
    this.persistMockDb(next);
    return record;
  }

  public async deleteBloodBank(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/blood-banks/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    const hasDeps =
      this.db.bloodStock.some((s) => s.bank_id === id) ||
      this.db.donations.some((d) => d.bank_id === id) ||
      this.db.appointments.some((a) => a.bank_id === id);
    if (hasDeps) {
      throw new Error(
        `Foreign key constraint: Blood Bank #${id} has linked stock, donations, or appointments.`,
      );
    }
    const next = structuredClone(this.db);
    next.bloodBanks = next.bloodBanks.filter((b) => b.bank_id !== id);
    this.persistMockDb(next);
  }

  public async saveBloodStock(payload: Omit<BloodStock, 'stock_id'> & { stock_id?: number }, isEdit: boolean): Promise<BloodStock> {
    if (API_BASE_URL) {
      return this.requestHttp<BloodStock>(isEdit ? `/blood-stock/${payload.stock_id}` : '/blood-stock', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    const record: BloodStock = {
      ...payload,
      stock_id: isEdit && payload.stock_id ? payload.stock_id : this.nextAutoId(next.bloodStock, (s) => s.stock_id),
    };
    if (isEdit) {
      next.bloodStock = next.bloodStock.map((s) => (s.stock_id === record.stock_id ? record : s));
    } else {
      next.bloodStock.push(record);
    }
    this.persistMockDb(next);
    return record;
  }

  public async deleteBloodStock(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/blood-stock/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    if (this.db.transactions.some((t) => t.stock_id === id)) {
      throw new Error(`Foreign key constraint: Stock #${id} is referenced by blood transactions.`);
    }
    const next = structuredClone(this.db);
    next.bloodStock = next.bloodStock.filter((s) => s.stock_id !== id);
    this.persistMockDb(next);
  }

  public async saveDonation(payload: Omit<BloodDonation, 'donation_id'> & { donation_id?: number }, isEdit: boolean): Promise<BloodDonation> {
    if (API_BASE_URL) {
      return this.requestHttp<BloodDonation>(isEdit ? `/donations/${payload.donation_id}` : '/donations', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    const record: BloodDonation = {
      ...payload,
      donation_id:
        isEdit && payload.donation_id ? payload.donation_id : this.nextAutoId(next.donations, (d) => d.donation_id),
    };
    if (isEdit) {
      next.donations = next.donations.map((d) => (d.donation_id === record.donation_id ? record : d));
    } else {
      next.donations.push(record);
    }
    this.persistMockDb(next);
    return record;
  }

  public async deleteDonation(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/donations/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    if (this.db.bloodTests.some((t) => t.donation_id === id)) {
      throw new Error(`Foreign key constraint: Donation #${id} has linked blood test records.`);
    }
    const next = structuredClone(this.db);
    next.donations = next.donations.filter((d) => d.donation_id !== id);
    this.persistMockDb(next);
  }

  public async saveRequest(payload: Omit<BloodRequest, 'request_id'> & { request_id?: number }, isEdit: boolean): Promise<BloodRequest> {
    if (API_BASE_URL) {
      return this.requestHttp<BloodRequest>(isEdit ? `/blood-requests/${payload.request_id}` : '/blood-requests', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    const record: BloodRequest = {
      ...payload,
      request_id:
        isEdit && payload.request_id ? payload.request_id : this.nextAutoId(next.requests, (r) => r.request_id),
    };
    if (isEdit) {
      next.requests = next.requests.map((r) => (r.request_id === record.request_id ? record : r));
    } else {
      next.requests.push(record);
    }
    this.persistMockDb(next);
    return record;
  }

  public async deleteRequest(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/blood-requests/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    if (this.db.transactions.some((t) => t.request_id === id)) {
      throw new Error(`Foreign key constraint: Request #${id} has linked blood transactions.`);
    }
    const next = structuredClone(this.db);
    next.requests = next.requests.filter((r) => r.request_id !== id);
    this.persistMockDb(next);
  }

  public async saveTransaction(
    payload: Omit<BloodTransaction, 'transaction_id'> & { transaction_id?: number },
    isEdit: boolean,
  ): Promise<BloodTransaction> {
    if (API_BASE_URL) {
      return this.requestHttp<BloodTransaction>(
        isEdit ? `/transactions/${payload.transaction_id}` : '/transactions',
        {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        },
      );
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    const record: BloodTransaction = {
      ...payload,
      transaction_id:
        isEdit && payload.transaction_id
          ? payload.transaction_id
          : this.nextAutoId(next.transactions, (t) => t.transaction_id),
    };
    if (isEdit) {
      next.transactions = next.transactions.map((t) => (t.transaction_id === record.transaction_id ? record : t));
    } else {
      next.transactions.push(record);
    }
    this.persistMockDb(next);
    return record;
  }

  public async deleteTransaction(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/transactions/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    next.transactions = next.transactions.filter((t) => t.transaction_id !== id);
    this.persistMockDb(next);
  }

  public async saveDoctor(payload: Omit<Doctor, 'doctor_id'> & { doctor_id?: number }, isEdit: boolean): Promise<Doctor> {
    if (API_BASE_URL) {
      return this.requestHttp<Doctor>(isEdit ? `/doctors/${payload.doctor_id}` : '/doctors', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    const record: Doctor = {
      ...payload,
      doctor_id: isEdit && payload.doctor_id ? payload.doctor_id : this.nextAutoId(next.doctors, (d) => d.doctor_id),
    };
    if (isEdit) {
      next.doctors = next.doctors.map((d) => (d.doctor_id === record.doctor_id ? record : d));
    } else {
      next.doctors.push(record);
    }
    this.persistMockDb(next);
    return record;
  }

  public async deleteDoctor(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/doctors/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    next.doctors = next.doctors.filter((d) => d.doctor_id !== id);
    this.persistMockDb(next);
  }

  public async saveStaff(payload: Omit<Staff, 'staff_id'> & { staff_id?: number }, isEdit: boolean): Promise<Staff> {
    if (API_BASE_URL) {
      return this.requestHttp<Staff>(isEdit ? `/staff/${payload.staff_id}` : '/staff', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    const record: Staff = {
      ...payload,
      staff_id: isEdit && payload.staff_id ? payload.staff_id : this.nextAutoId(next.staff, (s) => s.staff_id),
    };
    if (isEdit) {
      next.staff = next.staff.map((s) => (s.staff_id === record.staff_id ? record : s));
    } else {
      next.staff.push(record);
    }
    this.persistMockDb(next);
    return record;
  }

  public async deleteStaff(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/staff/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    next.staff = next.staff.filter((s) => s.staff_id !== id);
    this.persistMockDb(next);
  }

  public async saveBloodTest(payload: Omit<BloodTest, 'test_id'> & { test_id?: number }, isEdit: boolean): Promise<BloodTest> {
    if (API_BASE_URL) {
      return this.requestHttp<BloodTest>(isEdit ? `/blood-tests/${payload.test_id}` : '/blood-tests', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    const record: BloodTest = {
      ...payload,
      test_id: isEdit && payload.test_id ? payload.test_id : this.nextAutoId(next.bloodTests, (t) => t.test_id),
    };
    if (isEdit) {
      next.bloodTests = next.bloodTests.map((t) => (t.test_id === record.test_id ? record : t));
    } else {
      next.bloodTests.push(record);
    }
    this.persistMockDb(next);
    return record;
  }

  public async deleteBloodTest(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/blood-tests/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    next.bloodTests = next.bloodTests.filter((t) => t.test_id !== id);
    this.persistMockDb(next);
  }

  public async saveAppointment(
    payload: Omit<Appointment, 'appointment_id'> & { appointment_id?: number },
    isEdit: boolean,
  ): Promise<Appointment> {
    if (API_BASE_URL) {
      return this.requestHttp<Appointment>(isEdit ? `/appointments/${payload.appointment_id}` : '/appointments', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    const record: Appointment = {
      ...payload,
      appointment_id:
        isEdit && payload.appointment_id
          ? payload.appointment_id
          : this.nextAutoId(next.appointments, (a) => a.appointment_id),
    };
    if (isEdit) {
      next.appointments = next.appointments.map((a) =>
        a.appointment_id === record.appointment_id ? record : a,
      );
    } else {
      next.appointments.push(record);
    }
    this.persistMockDb(next);
    return record;
  }

  public async deleteAppointment(id: number): Promise<void> {
    if (API_BASE_URL) {
      return this.requestHttp<void>(`/appointments/${id}`, { method: 'DELETE' });
    }
    await this.simulateNetwork();
    const next = structuredClone(this.db);
    next.appointments = next.appointments.filter((a) => a.appointment_id !== id);
    this.persistMockDb(next);
  }
}

export const bloodBankService = new BloodBankService();
