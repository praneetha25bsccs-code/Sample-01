import React, { useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  LayoutAnimation,
  Modal,
  Platform,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import EmptyState from '../components/EmptyState';
import { useConfirm } from '../context/ConfirmContext';
import { useMovingPlan } from '../context/MovingPlanContext';
import { colors, fontSizes, radius, shadows, spacing } from '../theme/theme';
import {
  ROOMS,
  generateNextBoxLabel,
  getBoxItemCount,
  getPackingStats,
  groupBoxesByRoom,
} from '../utils/packingUtils';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function PackingInventoryScreen() {
  const { confirm, showAck } = useConfirm();
  const {
    boxes,
    addBox,
    addItemToBox,
    removeItemFromBox,
    toggleBoxStatus,
    deleteBox,
  } = useMovingPlan();

  const [selectedRoomFilter, setSelectedRoomFilter] = useState('All');
  const [boxModalVisible, setBoxModalVisible] = useState(false);
  const [newRoom, setNewRoom] = useState('Kitchen');
  const [newLabel, setNewLabel] = useState(() => generateNextBoxLabel('Kitchen', boxes));
  const [initialItemName, setInitialItemName] = useState('');
  const [initialItemQty, setInitialItemQty] = useState('1');
  const [boxError, setBoxError] = useState(null);
  const submittingBoxRef = useRef(false);

  const [activeBoxForItem, setActiveBoxForItem] = useState(null);
  const [extraItemName, setExtraItemName] = useState('');
  const [extraItemQty, setExtraItemQty] = useState('1');
  const [itemError, setItemError] = useState(null);
  const submittingItemRef = useRef(false);

  const stats = useMemo(() => getPackingStats(boxes), [boxes]);

  const sections = useMemo(() => {
    const filtered =
      selectedRoomFilter === 'All'
        ? boxes
        : boxes.filter((b) => b.room === selectedRoomFilter);
    return groupBoxesByRoom(filtered);
  }, [boxes, selectedRoomFilter]);

  function openNewBoxModal() {
    const defaultRoom = selectedRoomFilter === 'All' ? 'Kitchen' : selectedRoomFilter;
    setNewRoom(defaultRoom);
    setNewLabel(generateNextBoxLabel(defaultRoom, boxes));
    setInitialItemName('');
    setInitialItemQty('1');
    setBoxError(null);
    setBoxModalVisible(true);
  }

  function handleRoomSelect(room) {
    setNewRoom(room);
    setNewLabel(generateNextBoxLabel(room, boxes));
    setBoxError(null);
  }

  function handleCreateBox() {
    if (submittingBoxRef.current) return;
    submittingBoxRef.current = true;
    try {
      const result = addBox({
        label: newLabel,
        room: newRoom,
        itemName: initialItemName,
        quantity: initialItemQty,
      });
      if (!result.ok) {
        setBoxError(result.error);
        showAck({
          title: 'Could not create box',
          message: result.error,
          type: 'warning',
        });
        return;
      }
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setBoxModalVisible(false);
      showAck({
        title: 'Box created',
        message: `Box ${result.box.label} added to ${result.box.room}.`,
        type: 'success',
      });
    } finally {
      submittingBoxRef.current = false;
    }
  }

  function handleAddExtraItem() {
    if (submittingItemRef.current || !activeBoxForItem) return;
    submittingItemRef.current = true;
    try {
      const result = addItemToBox(activeBoxForItem.id, {
        name: extraItemName,
        quantity: extraItemQty,
      });
      if (!result.ok) {
        setItemError(result.error);
        showAck({
          title: 'Could not add item',
          message: result.error,
          type: 'warning',
        });
        return;
      }
      const addedName = extraItemName.trim();
      const boxLabel = activeBoxForItem.label;
      setExtraItemName('');
      setExtraItemQty('1');
      setItemError(null);
      setActiveBoxForItem(null);
      showAck({
        title: 'Item added',
        message: `"${addedName}" placed in box ${boxLabel}.`,
        type: 'success',
      });
    } finally {
      submittingItemRef.current = false;
    }
  }

  function handleToggleBox(boxId) {
    const target = boxes.find((b) => b.id === boxId);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    toggleBoxStatus(boxId);
    if (target) {
      const nextPacked = target.status !== 'packed';
      showAck({
        title: nextPacked ? 'Box marked packed' : 'Box marked unpacked',
        message: `${target.label} (${target.room})`,
        type: nextPacked ? 'success' : 'warning',
      });
    }
  }

  function handleDeleteBox(box) {
    confirm({
      title: 'Delete box',
      message: `Delete box ${box.label} and all items inside it?`,
      confirmText: 'Delete',
      destructive: true,
      onConfirm: () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        deleteBox(box.id);
        showAck({
          title: 'Box deleted',
          message: `Box ${box.label} was removed.`,
          type: 'danger',
        });
      },
    });
  }

  return (
    <View style={styles.container}>
      <View style={styles.summaryBar}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{stats.totalBoxes}</Text>
          <Text style={styles.summaryLabel}>Boxes</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.success }]}>
            {stats.packedBoxes}
          </Text>
          <Text style={styles.summaryLabel}>Packed</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.warning }]}>
            {stats.unpackedBoxes}
          </Text>
          <Text style={styles.summaryLabel}>Unpacked</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.accent }]}>
            {stats.totalItems}
          </Text>
          <Text style={styles.summaryLabel}>Total Items</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.roomFilterRow}
      >
        {['All', ...ROOMS].map((room) => {
          const selected = selectedRoomFilter === room;
          return (
            <TouchableOpacity
              key={room}
              onPress={() => setSelectedRoomFilter(room)}
              style={[styles.roomChip, selected && styles.roomChipActive]}
            >
              <Text
                style={[styles.roomChipText, selected && styles.roomChipTextActive]}
              >
                {room}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionCount}>
              {section.data.length} {section.data.length === 1 ? 'box' : 'boxes'}
            </Text>
          </View>
        )}
        renderItem={({ item: box }) => {
          const isPacked = box.status === 'packed';
          const itemCount = getBoxItemCount(box);
          return (
            <View
              style={[
                styles.boxCard,
                { borderLeftColor: isPacked ? colors.success : colors.secondary },
              ]}
            >
              <View style={styles.boxTopRow}>
                <View style={styles.boxLabelWrap}>
                  <View style={styles.labelBadge}>
                    <Text style={styles.labelBadgeText}>{box.label}</Text>
                  </View>
                  <Text style={styles.boxCountText}>
                    {itemCount} {itemCount === 1 ? 'item' : 'items'}
                  </Text>
                </View>

                <View style={styles.boxActions}>
                  <TouchableOpacity
                    onPress={() => handleToggleBox(box.id)}
                    style={[
                      styles.statusPill,
                      {
                        backgroundColor: isPacked
                          ? colors.successSoft
                          : colors.secondarySoft,
                      },
                    ]}
                  >
                    <Ionicons
                      name={isPacked ? 'checkmark-circle' : 'cube-outline'}
                      size={14}
                      color={isPacked ? colors.success : '#B45309'}
                    />
                    <Text
                      style={[
                        styles.statusPillText,
                        { color: isPacked ? colors.success : '#B45309' },
                      ]}
                    >
                      {isPacked ? 'Packed' : 'Unpacked'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    accessibilityLabel={`Delete box ${box.label}`}
                    onPress={() => handleDeleteBox(box)}
                    style={styles.iconBtn}
                  >
                    <Ionicons name="trash-outline" size={18} color={colors.mutedText} />
                  </TouchableOpacity>
                </View>
              </View>

              {box.items.length > 0 ? (
                <View style={styles.itemsList}>
                  {box.items.map((entry) => (
                    <View key={entry.id} style={styles.itemRow}>
                      <Text style={styles.itemText} numberOfLines={1}>
                        • {entry.name}{' '}
                        <Text style={styles.itemQty}>×{entry.quantity}</Text>
                      </Text>
                      <TouchableOpacity
                        onPress={() => {
                          removeItemFromBox(box.id, entry.id);
                          showAck({
                            title: 'Item removed',
                            message: `"${entry.name}" removed from ${box.label}.`,
                            type: 'danger',
                          });
                        }}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="close-circle-outline" size={16} color={colors.subtleText} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.emptyBoxText}>No items added to this box yet.</Text>
              )}

              <TouchableOpacity
                onPress={() => {
                  setActiveBoxForItem(box);
                  setExtraItemName('');
                  setExtraItemQty('1');
                  setItemError(null);
                }}
                style={styles.addItemLink}
              >
                <Ionicons name="add-circle-outline" size={16} color={colors.primaryDark} />
                <Text style={styles.addItemLinkText}>Add item to box</Text>
              </TouchableOpacity>
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="📦"
            title="No boxes packed yet"
            message="Create labeled boxes organised by room so unpacking at your new home is effortless."
            actionTitle="Add First Box"
            onAction={openNewBoxModal}
          />
        }
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContent}
      />

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Add new packing box"
        style={styles.fab}
        onPress={openNewBoxModal}
      >
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>

      <Modal
        visible={boxModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setBoxModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New Packing Box</Text>

            <Text style={styles.fieldLabel}>Room</Text>
            <View style={styles.modalRooms}>
              {ROOMS.map((room) => (
                <TouchableOpacity
                  key={room}
                  onPress={() => handleRoomSelect(room)}
                  style={[
                    styles.roomChip,
                    newRoom === room && styles.roomChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.roomChipText,
                      newRoom === room && styles.roomChipTextActive,
                    ]}
                  >
                    {room}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <AppTextInput
              label="Unique Box Label"
              value={newLabel}
              onChangeText={(text) => {
                setNewLabel(text);
                setBoxError(null);
              }}
              placeholder="e.g. KIT-01"
              autoCapitalize="characters"
              error={boxError}
            />

            <View style={styles.inlineRow}>
              <AppTextInput
                label="First Item (optional)"
                value={initialItemName}
                onChangeText={setInitialItemName}
                placeholder="e.g. Dinner plates"
                style={styles.itemInput}
              />
              <AppTextInput
                label="Qty"
                value={initialItemQty}
                onChangeText={setInitialItemQty}
                keyboardType="number-pad"
                style={styles.qtyInput}
              />
            </View>

            <View style={styles.modalButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setBoxModalVisible(false)}
                style={styles.modalBtn}
              />
              <AppButton
                title="Create Box"
                onPress={handleCreateBox}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={Boolean(activeBoxForItem)}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveBoxForItem(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Add Item to {activeBoxForItem?.label}
            </Text>
            <View style={styles.inlineRow}>
              <AppTextInput
                label="Item Name"
                value={extraItemName}
                onChangeText={(text) => {
                  setExtraItemName(text);
                  setItemError(null);
                }}
                placeholder="e.g. Coffee mugs"
                error={itemError}
                style={styles.itemInput}
              />
              <AppTextInput
                label="Qty"
                value={extraItemQty}
                onChangeText={setExtraItemQty}
                keyboardType="number-pad"
                style={styles.qtyInput}
              />
            </View>
            <View style={styles.modalButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setActiveBoxForItem(null)}
                style={styles.modalBtn}
              />
              <AppButton
                title="Add Item"
                onPress={handleAddExtraItem}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  summaryBar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: fontSizes.lg,
    fontWeight: '800',
    color: colors.primaryDark,
  },
  summaryLabel: {
    fontSize: 11,
    color: colors.mutedText,
    fontWeight: '600',
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  roomFilterRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  roomChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  roomChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  roomChipText: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.mutedText,
  },
  roomChipTextActive: {
    color: colors.white,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSizes.md,
    fontWeight: '800',
    color: colors.text,
  },
  sectionCount: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
    color: colors.mutedText,
  },
  boxCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    ...shadows.card,
  },
  boxTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  boxLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  labelBadge: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  labelBadgeText: {
    color: colors.white,
    fontSize: fontSizes.xs,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  boxCountText: {
    fontSize: fontSizes.xs,
    color: colors.mutedText,
    fontWeight: '600',
  },
  boxActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radius.full,
    gap: 4,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  iconBtn: {
    padding: 6,
  },
  itemsList: {
    gap: 6,
    paddingVertical: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 4,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemText: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.text,
    marginRight: spacing.sm,
  },
  itemQty: {
    color: colors.mutedText,
    fontWeight: '700',
  },
  emptyBoxText: {
    fontSize: fontSizes.xs,
    color: colors.subtleText,
    fontStyle: 'italic',
    marginVertical: spacing.xs,
  },
  addItemLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: spacing.sm,
  },
  addItemLinkText: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fab,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  modalTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.md,
  },
  fieldLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  modalRooms: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.lg,
  },
  inlineRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  itemInput: {
    flex: 1,
  },
  qtyInput: {
    width: 72,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  modalBtn: {
    flex: 1,
  },
});
