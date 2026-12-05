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

    // Possible Match! banner for the pre-seeded Blue Milton Bottle pair with confidence pill
    const matchBanner = screen.getByRole('region', { name: 'Possible match alert' });
    expect(matchBanner.textContent).toContain('Possible Match!');
    expect(within(matchBanner).getByText(/^(7[2-9]|8[0-9]|9[0-6])% match$/)).toBeTruthy();
    expect(matchBanner.textContent).toContain('Blue Milton Thermosteel Bottle (750ml)');
    expect(matchBanner.textContent).toContain('Blue Milton Steel Water Bottle');

    // Review match opens MatchReviewDrawer with confidence badge
    fireEvent.click(within(matchBanner).getByRole('button', { name: 'Review' }));
    const reviewDialog = screen.getByRole('dialog', { name: 'Possible Match Review' });
    expect(within(reviewDialog).getByText(/^(7[2-9]|8[0-9]|9[0-6])% match$/)).toBeTruthy();
    fireEvent.click(within(reviewDialog).getByLabelText('Close match review'));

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
    await waitFor(() =>
      expect(screen.getByText('Casio fx-991EX Scientific Calculator')).toBeTruthy()
    );

    // Found tab
    fireEvent.click(screen.getByRole('tab', { name: /Found/i }));
    expect(screen.getByText('3 items')).toBeTruthy();

    // Returned archive tab
    fireEvent.click(screen.getByRole('tab', { name: /Returned/i }));
    expect(screen.getByText('1 item')).toBeTruthy();
    await waitFor(() =>
      expect(screen.getByText('Tortoiseshell Reading Glasses & Case')).toBeTruthy()
    );

    // Back to All + Category pill filter
    fireEvent.click(screen.getByRole('tab', { name: /All/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Keys & IDs' }));
    expect(screen.getByText('2 items')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByText('Oakridge School ID Card & Lanyard')).toBeTruthy();
      expect(screen.getByText('Brass House Keys & Colony Gate Fob')).toBeTruthy();
    });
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
    fireEvent.change(within(dialog).getByLabelText(/Location/i), {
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

  it('moves an item to Returned archive in one tap, updates stats pill, and supports Undo', async () => {
    render(<App />);

    expect(screen.getByText('2 Lost · 3 Found · 1 Reunited')).toBeTruthy();

    const calcCard = screen.getByTestId('item-card-sample-lost-casio-calc');
    fireEvent.click(within(calcCard).getByRole('button', { name: 'Mark returned' }));

    expect(screen.getByText('4 items')).toBeTruthy();
    expect(screen.getByText('1 Lost · 3 Found · 2 Reunited')).toBeTruthy();
    expect(
      screen.getByText(/Reunited! "Casio fx-991EX Scientific Calculator" moved to Returned archive./i)
    ).toBeTruthy();

    await waitFor(() =>
      expect(screen.queryByTestId('item-card-sample-lost-casio-calc')).toBeNull()
    );

    // Verify in Returned archive tab
    fireEvent.click(screen.getByRole('tab', { name: /Returned/i }));
    expect(screen.getByText('2 items')).toBeTruthy();
    await waitFor(() =>
      expect(screen.getByText('Casio fx-991EX Scientific Calculator')).toBeTruthy()
    );

    // Undo restores it back to active board
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    fireEvent.click(screen.getByRole('tab', { name: /All/i }));
    expect(screen.getByText('5 items')).toBeTruthy();
    expect(screen.getByText('2 Lost · 3 Found · 1 Reunited')).toBeTruthy();
    await waitFor(() =>
      expect(screen.getByTestId('item-card-sample-lost-casio-calc')).toBeTruthy()
    );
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

  it('supports Claim Verification Lock when posting a Found item and claiming it', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Report Item' }));
    const postDialog = screen.getByRole('dialog', { name: 'Report item' });

    fireEvent.click(within(postDialog).getByRole('button', { name: 'I found this' }));
    fireEvent.change(within(postDialog).getByLabelText(/Item name/i), {
      target: { value: 'Sky Blue Geometry Box' },
    });
    fireEvent.change(within(postDialog).getByLabelText(/Location/i), {
      target: { value: 'Main Cafeteria, Table 3' },
    });
    fireEvent.change(within(postDialog).getByLabelText(/Secret verification question/i), {
      target: { value: 'What name is written inside the lid?' },
    });
    fireEvent.click(within(postDialog).getByRole('button', { name: 'Post Found Item' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Report item' })).toBeNull()
    );

    // Secret verification question must NOT be exposed publicly on the board card
    const cardHeading = screen.getByText('Sky Blue Geometry Box');
    const card = cardHeading.closest('article')!;
    expect(card.textContent).not.toContain('What name is written inside the lid?');

    // Clicking "This is mine" highlights the verification question and requires an answer
    fireEvent.click(within(card).getByRole('button', { name: 'This is mine' }));
    const connectDialog = screen.getByRole('dialog', { name: 'This is mine' });
    expect(connectDialog.textContent).toContain('Claim verification lock');
    expect(connectDialog.textContent).toContain('What name is written inside the lid?');

    fireEvent.change(screen.getByLabelText('Verification or handoff note'), {
      target: { value: 'Can pick up from gate desk.' },
    });
    fireEvent.click(within(connectDialog).getByRole('button', { name: 'Send in-app message' }));
    expect(connectDialog.textContent).toContain(
      'Please answer the finder’s verification question before sending.'
    );

    fireEvent.change(screen.getByLabelText('Answer verification question'), {
      target: { value: 'Ananya Verma' },
    });
    fireEvent.click(within(connectDialog).getByRole('button', { name: 'Send in-app message' }));

    expect(connectDialog.textContent).toContain('Your message has successfully been sent.');
    expect(connectDialog.textContent).toContain('Verification answer: Ananya Verma');
  });

  it('filters dynamically by Location Hotspot chips and copies WhatsApp/Colony Share Alert', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });
    Object.defineProperty(navigator, 'share', {
      value: undefined,
      configurable: true,
    });

    render(<App />);

    // Dynamic hotspot filter bar shows All Spots + derived hotspots
    const hotspotGroup = screen.getByRole('group', { name: 'Filter by location hotspot' });
    expect(hotspotGroup.textContent).toContain('All Spots');
    expect(hotspotGroup.textContent).toContain('Sports Ground');
    expect(hotspotGroup.textContent).toContain('Main Gate');

    // Filter to Main Gate
    fireEvent.click(within(hotspotGroup).getByRole('button', { name: /Main Gate/i }));
    expect(screen.getByText('1 item')).toBeTruthy();
    expect(screen.getByText('Oakridge School ID Card & Lanyard')).toBeTruthy();
    await waitFor(() =>
      expect(screen.queryByText('Casio fx-991EX Scientific Calculator')).toBeNull()
    );

    // Back to All Spots and share alert for Blue Milton bottle
    fireEvent.click(within(hotspotGroup).getByRole('button', { name: /All Spots/i }));
    await waitFor(() => expect(screen.getByText('5 items')).toBeTruthy());

    const bottleCard = screen.getByTestId('item-card-sample-found-milton-bottle');
    fireEvent.click(within(bottleCard).getByRole('button', { name: 'Share alert' }));

    await waitFor(() =>
      expect(screen.getByText('Copied alert for WhatsApp / Colony group!')).toBeTruthy()
    );
    expect(writeTextMock).toHaveBeenCalledTimes(1);
    const copiedAlert = writeTextMock.mock.calls[0][0] as string;
    expect(copiedAlert).toContain('Blue Milton Steel Water Bottle');
    expect(copiedAlert).toContain('Sports Room Bench, Block B');
    expect(copiedAlert).not.toMatch(/\b\d{10}\b/);
  });

  it('attaches 1-tap Demo Photo Presets in PostItemModal and offers Clear all filters on empty results', async () => {
    render(<App />);

    // Open PostItemModal and attach a Demo Photo Preset in 1 tap
    fireEvent.click(screen.getByRole('button', { name: 'Report Item' }));
    const postDialog = screen.getByRole('dialog', { name: 'Report item' });

    expect(postDialog.textContent).toContain('Or try a sample photo:');
    fireEvent.click(within(postDialog).getByRole('button', { name: 'House Keys' }));
    expect(postDialog.textContent).toContain('Demo photo: House Keys');

    fireEvent.change(within(postDialog).getByLabelText(/Item name/i), {
      target: { value: 'Silver Gate Keyring' },
    });
    fireEvent.change(within(postDialog).getByLabelText(/Location/i), {
      target: { value: 'Main Gate' },
    });
    fireEvent.click(within(postDialog).getByRole('button', { name: 'Post Lost Item' }));

    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Report item' })).toBeNull()
    );
    expect(screen.getByText('Silver Gate Keyring')).toBeTruthy();

    // Combine Lost + Books & Glasses + Main Gate -> 0 results -> Clear all filters
    fireEvent.click(screen.getByRole('tab', { name: /Lost/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Books & Glasses' }));
    const hotspotGroup = screen.getByRole('group', { name: 'Filter by location hotspot' });
    fireEvent.click(within(hotspotGroup).getByRole('button', { name: /Main Gate/i }));

    await waitFor(() =>
      expect(screen.getByText('No items match these filters')).toBeTruthy()
    );

    fireEvent.click(screen.getByRole('button', { name: 'Clear all filters' }));
    await waitFor(() => expect(screen.getByText('6 items')).toBeTruthy());
  });

  it('opens Tap-to-Zoom Photo Lightbox, reunites match pairs in 1 tap, and toggles Quick Sort', async () => {
    render(<App />);

    // 1. Tap-to-Zoom Photo Lightbox
    const bottleCard = screen.getByTestId('item-card-sample-found-milton-bottle');
    fireEvent.click(
      within(bottleCard).getByLabelText('Inspect photo for Blue Milton Steel Water Bottle')
    );
    const lightbox = screen.getByRole('dialog', {
      name: 'Blue Milton Steel Water Bottle',
    });
    expect(lightbox.textContent).toContain('Sports Room Bench, Block B');
    fireEvent.click(within(lightbox).getByLabelText('Close photo preview'));
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Blue Milton Steel Water Bottle' })
      ).toBeNull()
    );

    // 2. Quick Sort Toggle switches between Newest first and Urgent first
    const cardsNewest = screen.getAllByTestId(/^item-card-/);
    expect(cardsNewest[0].getAttribute('data-testid')).toBe(
      'item-card-sample-found-milton-bottle'
    );

    fireEvent.click(screen.getByRole('button', { name: /Sort items:/i }));
    expect(screen.getByText('Urgent first')).toBeTruthy();
    const cardsUrgent = screen.getAllByTestId(/^item-card-/);
    expect(cardsUrgent[0].getAttribute('data-testid')).toBe(
      'item-card-sample-found-house-keys'
    );

    // 3. Reunite Both Items in MatchReviewDrawer
    const matchBanner = screen.getByRole('region', { name: 'Possible match alert' });
    fireEvent.click(within(matchBanner).getByRole('button', { name: 'Review' }));
    const reviewDialog = screen.getByRole('dialog', { name: 'Possible Match Review' });
    fireEvent.click(within(reviewDialog).getByRole('button', { name: 'Mark Both as Reunited' }));

    expect(screen.getByText('1 Lost · 2 Found · 3 Reunited')).toBeTruthy();
    expect(screen.getByText('Reunited! Marked matched pair as returned.')).toBeTruthy();
  });
});
