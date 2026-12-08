export type KeyRole = 'alpha' | 'mod' | 'accent' | 'space';

export interface KeyDef {
  code: string;
  label: string;
  minimalLabel?: string;
  subLabel?: string;
  width: number;
  row: 0 | 1 | 2 | 3 | 4;
  role: KeyRole;
  stabilized?: boolean;
}

export const KEYBOARD_ROWS: KeyDef[][] = [
  // Row 0 — 15 keys, exact sum = 16.0u
  [
    { code: 'Escape', label: 'ESC', minimalLabel: '×', width: 1, row: 0, role: 'accent' },
    { code: 'Digit1', label: '1', subLabel: '!', width: 1, row: 0, role: 'alpha' },
    { code: 'Digit2', label: '2', subLabel: '@', width: 1, row: 0, role: 'alpha' },
    { code: 'Digit3', label: '3', subLabel: '#', width: 1, row: 0, role: 'alpha' },
    { code: 'Digit4', label: '4', subLabel: '$', width: 1, row: 0, role: 'alpha' },
    { code: 'Digit5', label: '5', subLabel: '%', width: 1, row: 0, role: 'alpha' },
    { code: 'Digit6', label: '6', subLabel: '^', width: 1, row: 0, role: 'alpha' },
    { code: 'Digit7', label: '7', subLabel: '&', width: 1, row: 0, role: 'alpha' },
    { code: 'Digit8', label: '8', subLabel: '*', width: 1, row: 0, role: 'alpha' },
    { code: 'Digit9', label: '9', subLabel: '(', width: 1, row: 0, role: 'alpha' },
    { code: 'Digit0', label: '0', subLabel: ')', width: 1, row: 0, role: 'alpha' },
    { code: 'Minus', label: '-', subLabel: '_', width: 1, row: 0, role: 'alpha' },
    { code: 'Equal', label: '=', subLabel: '+', width: 1, row: 0, role: 'alpha' },
    { code: 'Backspace', label: 'BKSP', minimalLabel: '⌫', width: 2, row: 0, role: 'mod', stabilized: true },
    { code: 'Delete', label: 'DEL', minimalLabel: '⌦', width: 1, row: 0, role: 'mod' }
  ],
  // Row 1 — 15 keys, exact sum = 16.0u
  [
    { code: 'Tab', label: 'TAB', minimalLabel: '⇥', width: 1.5, row: 1, role: 'mod' },
    { code: 'KeyQ', label: 'Q', width: 1, row: 1, role: 'alpha' },
    { code: 'KeyW', label: 'W', width: 1, row: 1, role: 'alpha' },
    { code: 'KeyE', label: 'E', width: 1, row: 1, role: 'alpha' },
    { code: 'KeyR', label: 'R', width: 1, row: 1, role: 'alpha' },
    { code: 'KeyT', label: 'T', width: 1, row: 1, role: 'alpha' },
    { code: 'KeyY', label: 'Y', width: 1, row: 1, role: 'alpha' },
    { code: 'KeyU', label: 'U', width: 1, row: 1, role: 'alpha' },
    { code: 'KeyI', label: 'I', width: 1, row: 1, role: 'alpha' },
    { code: 'KeyO', label: 'O', width: 1, row: 1, role: 'alpha' },
    { code: 'KeyP', label: 'P', width: 1, row: 1, role: 'alpha' },
    { code: 'BracketLeft', label: '[', subLabel: '{', width: 1, row: 1, role: 'alpha' },
    { code: 'BracketRight', label: ']', subLabel: '}', width: 1, row: 1, role: 'alpha' },
    { code: 'Backslash', label: '\\', subLabel: '|', width: 1.5, row: 1, role: 'mod' },
    { code: 'PageUp', label: 'PGUP', minimalLabel: '⇞', width: 1, row: 1, role: 'mod' }
  ],
  // Row 2 — 14 keys, exact sum = 16.0u
  [
    { code: 'CapsLock', label: 'CAPS', minimalLabel: '⇪', width: 1.75, row: 2, role: 'mod' },
    { code: 'KeyA', label: 'A', width: 1, row: 2, role: 'alpha' },
    { code: 'KeyS', label: 'S', width: 1, row: 2, role: 'alpha' },
    { code: 'KeyD', label: 'D', width: 1, row: 2, role: 'alpha' },
    { code: 'KeyF', label: 'F', width: 1, row: 2, role: 'alpha' },
    { code: 'KeyG', label: 'G', width: 1, row: 2, role: 'alpha' },
    { code: 'KeyH', label: 'H', width: 1, row: 2, role: 'alpha' },
    { code: 'KeyJ', label: 'J', width: 1, row: 2, role: 'alpha' },
    { code: 'KeyK', label: 'K', width: 1, row: 2, role: 'alpha' },
    { code: 'KeyL', label: 'L', width: 1, row: 2, role: 'alpha' },
    { code: 'Semicolon', label: ';', subLabel: ':', width: 1, row: 2, role: 'alpha' },
    { code: 'Quote', label: "'", subLabel: '"', width: 1, row: 2, role: 'alpha' },
    { code: 'Enter', label: 'ENTER', minimalLabel: '↵', width: 2.25, row: 2, role: 'accent', stabilized: true },
    { code: 'PageDown', label: 'PGDN', minimalLabel: '⇟', width: 1, row: 2, role: 'mod' }
  ],
  // Row 3 — 14 keys, exact sum = 16.0u
  [
    { code: 'ShiftLeft', label: 'SHIFT', minimalLabel: '⇧', width: 2.25, row: 3, role: 'mod', stabilized: true },
    { code: 'KeyZ', label: 'Z', width: 1, row: 3, role: 'alpha' },
    { code: 'KeyX', label: 'X', width: 1, row: 3, role: 'alpha' },
    { code: 'KeyC', label: 'C', width: 1, row: 3, role: 'alpha' },
    { code: 'KeyV', label: 'V', width: 1, row: 3, role: 'alpha' },
    { code: 'KeyB', label: 'B', width: 1, row: 3, role: 'alpha' },
    { code: 'KeyN', label: 'N', width: 1, row: 3, role: 'alpha' },
    { code: 'KeyM', label: 'M', width: 1, row: 3, role: 'alpha' },
    { code: 'Comma', label: ',', subLabel: '<', width: 1, row: 3, role: 'alpha' },
    { code: 'Period', label: '.', subLabel: '>', width: 1, row: 3, role: 'alpha' },
    { code: 'Slash', label: '/', subLabel: '?', width: 1, row: 3, role: 'alpha' },
    { code: 'ShiftRight', label: 'SHIFT', minimalLabel: '⇧', width: 1.75, row: 3, role: 'mod' },
    { code: 'ArrowUp', label: '↑', minimalLabel: '↑', width: 1, row: 3, role: 'accent' },
    { code: 'End', label: 'END', minimalLabel: '↘', width: 1, row: 3, role: 'mod' }
  ],
  // Row 4 — 10 keys, exact sum = 16.0u
  [
    { code: 'ControlLeft', label: 'CTRL', minimalLabel: '⌃', width: 1.25, row: 4, role: 'mod' },
    { code: 'MetaLeft', label: 'WIN', minimalLabel: '⌘', width: 1.25, row: 4, role: 'mod' },
    { code: 'AltLeft', label: 'ALT', minimalLabel: '⌥', width: 1.25, row: 4, role: 'mod' },
    { code: 'Space', label: '', minimalLabel: '', width: 6.25, row: 4, role: 'space', stabilized: true },
    { code: 'AltRight', label: 'ALT', minimalLabel: '⌥', width: 1, row: 4, role: 'mod' },
    { code: 'ContextMenu', label: 'FN', minimalLabel: '✦', width: 1, row: 4, role: 'mod' },
    { code: 'ControlRight', label: 'CTRL', minimalLabel: '⌃', width: 1, row: 4, role: 'mod' },
    { code: 'ArrowLeft', label: '←', minimalLabel: '←', width: 1, row: 4, role: 'accent' },
    { code: 'ArrowDown', label: '↓', minimalLabel: '↓', width: 1, row: 4, role: 'accent' },
    { code: 'ArrowRight', label: '→', minimalLabel: '→', width: 1, row: 4, role: 'accent' }
  ]
];

export const ALL_KEYS: KeyDef[] = KEYBOARD_ROWS.flat();

export const KEY_BY_CODE: Record<string, KeyDef> = Object.fromEntries(
  ALL_KEYS.map((key) => [key.code, key])
);

export const ROW_TOTAL_UNITS = KEYBOARD_ROWS.map((row) =>
  Number(row.reduce((sum, key) => sum + key.width, 0).toFixed(2))
);
