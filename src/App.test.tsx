import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';
import { compressImageToBase64 } from './utils/imageCompression';

describe('FindBack Lost & Found Board', () => {
  beforeEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it('pre-loads Indian school/colony sample items and shows Possible Match! banner immediately', () => {
    render(<App />);

    expect(screen.getByText('FindBack')).toBeTruthy();
    expect(screen.getByText('Oakridge School & Colony')).toBeTruthy();

    // Possible Match! banner for the pre-seeded Blue Milton Bottle pair
    const matchBanner = screen.getByRole('region', { name: 'Possible match alert' });
    expect(matchBanner.textContent).toContain('Possible Match!');
    expect(matchBanner.textContent).toContain('Blue Milton Thermosteel Bottle (750ml)');
    expect(matchBanner.textContent).toContain('Blue Milton Steel Water Bottle');

    // Active sample items: Blue Milton pair, Casio calculator, School ID card, Brass house keys
    expect(screen.getByText('Casio fx-991EX Scientific Calculator')).toBeTruthy();
    expect(screen.getByText('Oakridge School ID Card & Lanyard')).toBeTruthy();
    expect(screen.getByText('Brass House Keys & Colony Gate Fob')).toBeTruthy();

    // Returned item is in the Returned tab, not active feed
    expect(screen.queryByText('Tortoiseshell Reading Glasses & Case')).toBeNull();
    expect(screen.getByText('5 items')).toBeTruthy();
  });

  it('filters by instant search, Lost/Found/Returned tabs, and horizontal category pills', async () => {
    render(<App />);

    // Search filter
    const searchInput = screen.getByLabelText('Search lost or found items');
    fireEvent.change(searchInput, { target: { value: 'Casio' } });
    expect(screen.getByText('1 item')).toBeTruthy();
    expect(screen.getByText('Casio fx-991EX Scientific Calculator')).toBeTruthy();
    await waitFor(() =>
      expect(screen.queryByText('Brass House Keys & Colony Gate Fob')).toBeNull()
    );

    // Clear search
    fireEvent.click(screen.getByLabelText('Clear search'));
    expect(screen.getByText('5 items')).toBeTruthy();

    // Lost tab
    fireEvent.click(screen.getByRole('tab', { name: /Lost/i }));
    expect(screen.getByText('2 items')).toBeTruthy();
    expect(screen.getByText('Casio fx-991EX Scientific Calculator')).toBeTruthy();

    // Found tab
    fireEvent.click(screen.getByRole('tab', { name: /Found/i }));
    expect(screen.getByText('3 items')).toBeTruthy();

    // Returned archive tab
    fireEvent.click(screen.getByRole('tab', { name: /Returned/i }));
    expect(screen.getByText('1 item')).toBeTruthy();
    expect(screen.getByText('Tortoiseshell Reading Glasses & Case')).toBeTruthy();

    // Back to All + Category pill filter
    fireEvent.click(screen.getByRole('tab', { name: /All/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Keys & IDs' }));
    expect(screen.getByText('2 items')).toBeTruthy();
    expect(screen.getByText('Oakridge School ID Card & Lanyard')).toBeTruthy();
    expect(screen.getByText('Brass House Keys & Colony Gate Fob')).toBeTruthy();
  });

  it('saves privacy-safe per-item verification messages without exposing phone or email', () => {
    render(<App />);

    const keysCard = screen.getByTestId('item-card-sample-found-house-keys');
    fireEvent.click(within(keysCard).getByRole('button', { name: 'This is mine' }));

    const dialog = screen.getByRole('dialog');
    expect(dialog.textContent).toContain('In-app relay only. No phone numbers or email addresses are shown or stored publicly.');

    fireEvent.change(screen.getByLabelText('Your name or block (optional)'), {
      target: { value: 'Karan (C-104)' },
    });
    fireEvent.change(screen.getByLabelText('Verification or handoff note'), {
      target: { value: 'It has two Yale brass keys and green RFID tag.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send in-app message' }));

    expect(dialog.textContent).toContain('Your message has successfully been sent.');
    expect(dialog.textContent).toContain('Karan (C-104)');
    expect(dialog.textContent).toContain('It has two Yale brass keys and green RFID tag.');

    fireEvent.click(screen.getByLabelText('Close message drawer'));

    // Re-render from localStorage to verify persistence
    cleanup();
    render(<App />);
    const persistedCard = screen.getByTestId('item-card-sample-found-house-keys');
    expect(persistedCard.textContent).toContain('1 note');
  });

  it('posts a new Found item and automatically detects a Possible Match with active Lost item', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Report Item' }));
    const dialog = screen.getByRole('dialog');

    fireEvent.click(within(dialog).getByRole('button', { name: 'I found this' }));
    fireEvent.change(screen.getByLabelText(/Item name/i), {
      target: { value: 'Casio Scientific Calculator fx-991EX' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Tech & Calc' }));
    fireEvent.change(screen.getByLabelText(/Location/i), {
      target: { value: 'Maths Lab Corridor' },
    });
    fireEvent.change(screen.getByLabelText(/Short description/i), {
      target: { value: 'Found black ClassWiz calculator with silver cover mark.' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Post Found Item' }));

    expect(screen.getByText('6 items')).toBeTruthy();
    const banner = screen.getByRole('region', { name: 'Possible match alert' });
    expect(banner.textContent).toContain('1 of 2');
  });

  it('moves an item to Returned archive in one tap and supports Undo', async () => {
    render(<App />);

    const calcCard = screen.getByTestId('item-card-sample-lost-casio-calc');
    fireEvent.click(within(calcCard).getByRole('button', { name: 'Mark returned' }));

    expect(screen.getByText('4 items')).toBeTruthy();
    await waitFor(() =>
      expect(screen.queryByTestId('item-card-sample-lost-casio-calc')).toBeNull()
    );

    // Verify in Returned archive tab
    fireEvent.click(screen.getByRole('tab', { name: /Returned/i }));
    expect(screen.getByText('2 items')).toBeTruthy();
    expect(screen.getByText('Casio fx-991EX Scientific Calculator')).toBeTruthy();

    // Undo restores it back to active board
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    fireEvent.click(screen.getByRole('tab', { name: /All/i }));
    expect(screen.getByText('5 items')).toBeTruthy();
    expect(screen.getByTestId('item-card-sample-lost-casio-calc')).toBeTruthy();
  });

  it('compresses uploaded images client-side to JPEG base64 under size budget', async () => {
    const fakeDataUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
    const mockCtx = {
      fillStyle: '',
      fillRect: vi.fn(),
      drawImage: vi.fn(),
    };
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => mockCtx,
          toDataURL: () => fakeDataUrl,
        } as unknown as HTMLCanvasElement;
      }
      return origCreateElement(tagName);
    });

    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:mock-image'),
      revokeObjectURL: vi.fn(),
    });

    class MockImage {
      naturalWidth = 2048;
      naturalHeight = 1536;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_val: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    vi.stubGlobal('Image', MockImage);

    const file = new File(['dummy'], 'bottle.png', { type: 'image/png' });
    const compressed = await compressImageToBase64(file);

    expect(compressed.dataUrl).toBe(fakeDataUrl);
    expect(compressed.width).toBe(640);
    expect(compressed.height).toBe(480);
    expect(mockCtx.drawImage).toHaveBeenCalledTimes(1);

    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
});
