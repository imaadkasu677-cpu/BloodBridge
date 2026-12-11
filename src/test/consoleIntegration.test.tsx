import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { API_CONFIG } from '../config/api';
import { SEED_CONFIG } from '../config/seed';
import { mockBloodBankService } from '../services/mockBloodBankService';

describe('Full App integration across Seed Mode A and Live Mode B', () => {
  beforeEach(() => {
    mockBloodBankService.simulatedDelayMs = 0;
    mockBloodBankService.simulateError = false;
    window.history.pushState({}, '', '/');
  });

  it('completes Landing -> Login -> Overview -> Donors -> Sign Out -> 404 flow in Seed Mode', async () => {
    render(<App />);

    // 1. Landing Page
    expect(await screen.findByText(/Coordinated blood bank operations/i)).toBeInTheDocument();
    const signInLink = screen.getByRole('link', { name: /Sign In to Console/i });
    fireEvent.click(signInLink);

    // 2. Login Page
    expect(await screen.findByRole('heading', { name: /Sign in to BloodBridge Console/i })).toBeInTheDocument();
    const quickBtns = screen.getAllByRole('button', { name: /Quick Sign In/i });
    fireEvent.click(quickBtns[0]);

    // 3. Dashboard Overview
    expect(await screen.findByText(/Stock Levels by Blood Group/i)).toBeInTheDocument();
    expect(screen.getByText(/Registered Donors/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Seed Data Mode/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Test Error State/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Reset Seed/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Seed Mode active:/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Menu \+/i })).not.toBeInTheDocument();

    // 4. Navigate to Donors via the desktop Registry dropdown
    fireEvent.click(screen.getByRole('button', { name: /^Registry/i }));
    const donorsNav = screen.getByRole('menuitem', { name: /Donors/i });
    fireEvent.click(donorsNav);
    expect(await screen.findByRole('heading', { name: /Donors Directory/i })).toBeInTheDocument();
    expect((await screen.findAllByText('Rohi Sharma')).length).toBeGreaterThan(0);

    // 5. Open Add Donor modal and close it
    fireEvent.click(screen.getByRole('button', { name: /Add Donor/i }));
    expect(await screen.findByRole('heading', { name: /Create Donor/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));

    // 5b. Open Detail Drawer, edit record from drawer, and verify live refresh in drawer
    fireEvent.click(screen.getByRole('button', { name: /View record 1$/i }));
    const drawer = await screen.findByRole('dialog', { name: /Record details/i });
    fireEvent.click(within(drawer).getByRole('button', { name: /^Edit$/i }));
    expect(await screen.findByRole('heading', { name: /Edit Donor/i })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/City/i), { target: { value: 'Nagpur' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));
    expect(await within(drawer).findByText('Nagpur')).toBeInTheDocument();
    fireEvent.click(within(drawer).getByRole('button', { name: /Close detail drawer/i }));

    // 6. Sign Out clears session and redirects cleanly to /login
    fireEvent.click(screen.getByRole('button', { name: /Account menu for/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Sign Out/i }));
    expect(await screen.findByText(/You have been signed out successfully/i)).toBeInTheDocument();

    // 8. Public unknown route renders 404 Not Found even when signed out
    window.history.pushState({}, '', '/nonexistent-public-page');
    fireEvent(window, new PopStateEvent('popstate'));
    expect(await screen.findByText(/404 • NOT FOUND/i)).toBeInTheDocument();
  });

  it('displays empty state with zero fake records when backend returns empty arrays in Live Mode', async () => {
    const originalEnabled = SEED_CONFIG.enabled;
    const originalBaseUrl = API_CONFIG.baseUrl;
    Object.defineProperty(SEED_CONFIG, 'enabled', { value: false, configurable: true });
    Object.defineProperty(API_CONFIG, 'baseUrl', { value: 'http://localhost:8000/api', configurable: true });

    window.sessionStorage.setItem(
      'bloodbridge_bbms_session_v1',
      JSON.stringify({
        token: 'live-test-token',
        expiresAt: Date.now() + 60000,
        user: { id: '1', name: 'Live Operator', email: 'op@hospital.org', role: 'Administrator' },
        mode: 'live',
      }),
    );

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    try {
      window.history.pushState({}, '', '/app/donors');
      render(<App />);
      expect(await screen.findByText(/No donors directory yet/i)).toBeInTheDocument();
      expect(screen.queryByText('Rohi Sharma')).not.toBeInTheDocument();
    } finally {
      fetchSpy.mockRestore();
      Object.defineProperty(SEED_CONFIG, 'enabled', { value: originalEnabled, configurable: true });
      Object.defineProperty(API_CONFIG, 'baseUrl', { value: originalBaseUrl, configurable: true });
    }
  });

  it('displays clean API error state without fake records when backend fails in Live Mode', async () => {
    const originalEnabled = SEED_CONFIG.enabled;
    Object.defineProperty(SEED_CONFIG, 'enabled', { value: false, configurable: true });

    window.sessionStorage.setItem(
      'bloodbridge_bbms_session_v1',
      JSON.stringify({
        token: 'live-test-token',
        expiresAt: Date.now() + 60000,
        user: { id: '1', name: 'Live Operator', email: 'op@hospital.org', role: 'Administrator' },
        mode: 'live',
      }),
    );

    try {
      window.history.pushState({}, '', '/app/donors');
      render(<App />);
      expect(await screen.findByText(/Unable to load records/i)).toBeInTheDocument();
      expect(screen.getByText(/Backend API URL is not configured/i)).toBeInTheDocument();
      expect(screen.queryByText('Rohi Sharma')).not.toBeInTheDocument();
    } finally {
      Object.defineProperty(SEED_CONFIG, 'enabled', { value: originalEnabled, configurable: true });
    }
  });
});
