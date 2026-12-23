import {
  generateNextBoxLabel,
  getBoxItemCount,
  getPackingStats,
  groupBoxesByRoom,
  isDuplicateBoxLabel,
  normalizeBoxLabel,
} from '../src/utils/packingUtils';

describe('packingUtils', () => {
  test('normalizeBoxLabel trims, uppercases, and replaces spaces with hyphens', () => {
    expect(normalizeBoxLabel('  kit 01  ')).toBe('KIT-01');
    expect(normalizeBoxLabel('living  room 2')).toBe('LIVING-ROOM-2');
  });

  test('isDuplicateBoxLabel detects case/whitespace collisions and supports excludeBoxId', () => {
    const boxes = [
      { id: 'b1', label: 'KIT-01', room: 'Kitchen' },
      { id: 'b2', label: 'BED-01', room: 'Bedroom' },
    ];
    expect(isDuplicateBoxLabel(boxes, 'kit 01')).toBe(true);
    expect(isDuplicateBoxLabel(boxes, 'KIT-01', 'b1')).toBe(false);
    expect(isDuplicateBoxLabel(boxes, 'KIT-02')).toBe(false);
  });

  test('generateNextBoxLabel skips already-taken labels cleanly', () => {
    const boxes = [
      { id: 'b1', label: 'KIT-01', room: 'Kitchen' },
      { id: 'b2', label: 'KIT-03', room: 'Kitchen' },
    ];
    expect(generateNextBoxLabel('Kitchen', boxes)).toBe('KIT-02');
    expect(generateNextBoxLabel('Bedroom', boxes)).toBe('BED-01');
  });

  test('getPackingStats sums item quantities accurately across packed and unpacked boxes', () => {
    const boxes = [
      {
        id: 'b1',
        label: 'KIT-01',
        room: 'Kitchen',
        status: 'packed',
        items: [
          { id: 'i1', name: 'Plates', quantity: 6 },
          { id: 'i2', name: 'Mugs', quantity: 4 },
        ],
      },
      {
        id: 'b2',
        label: 'LRM-01',
        room: 'Living Room',
        status: 'unpacked',
        items: [
          { id: 'i3', name: 'Books', quantity: 10 },
          { id: 'i4', name: 'Cushion', quantity: 0 }, // falls back to 1
        ],
      },
    ];
    expect(getPackingStats(boxes)).toEqual({
      totalBoxes: 2,
      packedBoxes: 1,
      unpackedBoxes: 1,
      totalItems: 21,
      packedItems: 10,
    });
    expect(getBoxItemCount(boxes[0])).toBe(10);
    expect(getBoxItemCount(boxes[1])).toBe(11);
  });

  test('groupBoxesByRoom orders rooms consistently and sorts boxes by label', () => {
    const boxes = [
      { id: 'b3', label: 'KIT-02', room: 'Kitchen' },
      { id: 'b1', label: 'LRM-01', room: 'Living Room' },
      { id: 'b2', label: 'KIT-01', room: 'Kitchen' },
    ];
    const sections = groupBoxesByRoom(boxes);
    expect(sections.map((s) => s.title)).toEqual(['Kitchen', 'Living Room']);
    expect(sections[0].data.map((b) => b.label)).toEqual(['KIT-01', 'KIT-02']);
  });
});
