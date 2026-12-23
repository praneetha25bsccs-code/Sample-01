export const ROOMS = [
  'Kitchen',
  'Bedroom',
  'Living Room',
  'Bathroom',
  'Study',
  'Garage',
  'Other',
];

const ROOM_PREFIX_MAP = {
  Kitchen: 'KIT',
  Bedroom: 'BED',
  'Living Room': 'LRM',
  Bathroom: 'BTH',
  Study: 'STD',
  Garage: 'GAR',
  Other: 'OTH',
};

/**
 * Normalizes a box label for consistent comparison and storage.
 * @param {string} label
 * @returns {string}
 */
export function normalizeBoxLabel(label) {
  return String(label ?? '')
    .trim()
    .replace(/\s+/g, '-')
    .toUpperCase();
}

/**
 * Checks whether a candidate box label already exists (case- and whitespace-insensitive).
 * Pass `excludeBoxId` when editing an existing box.
 *
 * @param {Array<{ id: string, label: string }>} boxes
 * @param {string} candidateLabel
 * @param {string|null} [excludeBoxId=null]
 * @returns {boolean}
 */
export function isDuplicateBoxLabel(boxes = [], candidateLabel, excludeBoxId = null) {
  const normalized = normalizeBoxLabel(candidateLabel);
  if (!normalized) return false;
  return boxes.some(
    (box) =>
      box &&
      box.id !== excludeBoxId &&
      normalizeBoxLabel(box.label) === normalized
  );
}

/**
 * Generates the next unique room-prefixed box label, e.g. KIT-01, KIT-02.
 * Skips labels that are already taken so deleted gaps or custom labels never collide.
 *
 * @param {string} room
 * @param {Array<{ label: string }>} existingBoxes
 * @returns {string}
 */
export function generateNextBoxLabel(room, existingBoxes = []) {
  const prefix = ROOM_PREFIX_MAP[room] || 'BOX';
  const taken = new Set(existingBoxes.map((b) => normalizeBoxLabel(b?.label)));
  let index = 1;
  while (index < 10000) {
    const candidate = `${prefix}-${String(index).padStart(2, '0')}`;
    if (!taken.has(candidate)) {
      return candidate;
    }
    index += 1;
  }
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

/**
 * Computes accurate packing inventory counts from a list of boxes.
 * Sums item quantities rather than just array length so multi-quantity items count accurately.
 *
 * @param {Array<{ id: string, status: string, items?: Array<{ quantity?: number }> }>} boxes
 * @returns {{ totalBoxes: number, packedBoxes: number, unpackedBoxes: number, totalItems: number, packedItems: number }}
 */
export function getPackingStats(boxes = []) {
  let packedBoxes = 0;
  let unpackedBoxes = 0;
  let totalItems = 0;
  let packedItems = 0;

  for (const box of boxes) {
    if (!box) continue;
    const isPacked = box.status === 'packed';
    if (isPacked) {
      packedBoxes += 1;
    } else {
      unpackedBoxes += 1;
    }
    const items = Array.isArray(box.items) ? box.items : [];
    for (const item of items) {
      const parsedQty = Number(item?.quantity);
      const qty = Number.isFinite(parsedQty) && parsedQty > 0 ? Math.floor(parsedQty) : 1;
      totalItems += qty;
      if (isPacked) {
        packedItems += qty;
      }
    }
  }

  return {
    totalBoxes: packedBoxes + unpackedBoxes,
    packedBoxes,
    unpackedBoxes,
    totalItems,
    packedItems,
  };
}

/**
 * Groups boxes by room name, sorted consistently using ROOMS order.
 * Empty rooms are omitted.
 *
 * @param {Array<{ room: string, label: string }>} boxes
 * @returns {Array<{ title: string, data: Array<object> }>}
 */
export function groupBoxesByRoom(boxes = []) {
  const byRoom = new Map();
  for (const box of boxes) {
    if (!box) continue;
    const room = box.room && String(box.room).trim() ? box.room.trim() : 'Other';
    if (!byRoom.has(room)) {
      byRoom.set(room, []);
    }
    byRoom.get(room).push(box);
  }

  const orderedRooms = [
    ...ROOMS.filter((r) => byRoom.has(r)),
    ...Array.from(byRoom.keys())
      .filter((r) => !ROOMS.includes(r))
      .sort((a, b) => a.localeCompare(b)),
  ];

  return orderedRooms.map((room) => ({
    title: room,
    data: byRoom.get(room).sort((a, b) =>
      normalizeBoxLabel(a?.label).localeCompare(normalizeBoxLabel(b?.label))
    ),
  }));
}

/**
 * Returns the quantity sum inside a single box.
 * @param {{ items?: Array<{ quantity?: number }> }} box
 * @returns {number}
 */
export function getBoxItemCount(box) {
  const items = Array.isArray(box?.items) ? box.items : [];
  return items.reduce((sum, item) => {
    const parsedQty = Number(item?.quantity);
    const qty = Number.isFinite(parsedQty) && parsedQty > 0 ? Math.floor(parsedQty) : 1;
    return sum + qty;
  }, 0);
}
