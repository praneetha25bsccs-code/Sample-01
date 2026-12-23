import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import { createId } from '../utils/id';
import { isDuplicateBoxLabel, normalizeBoxLabel } from '../utils/packingUtils';

function getPlanStorageKey(userId) {
  return `@movingmate/plan_v1_${userId}`;
}

export function createDefaultUtilityTransfers() {
  return [
    {
      id: 'util_electricity',
      name: 'Electricity',
      icon: 'flash-outline',
      provider: '',
      reminderDate: null,
      steps: [
        { id: 'el_1', label: 'Schedule disconnect at old home', done: false },
        { id: 'el_2', label: 'Submit new address activation', done: false },
        { id: 'el_3', label: 'Record final meter reading', done: false },
      ],
    },
    {
      id: 'util_water',
      name: 'Water',
      icon: 'water-outline',
      provider: '',
      reminderDate: null,
      steps: [
        { id: 'wa_1', label: 'Notify water board of move-out date', done: false },
        { id: 'wa_2', label: 'Activate account for new home', done: false },
        { id: 'wa_3', label: 'Capture final meter reading', done: false },
      ],
    },
    {
      id: 'util_gas',
      name: 'Gas',
      icon: 'flame-outline',
      provider: '',
      reminderDate: null,
      steps: [
        { id: 'ga_1', label: 'Request final gas bill & disconnect', done: false },
        { id: 'ga_2', label: 'Arrange new connection safety check', done: false },
        { id: 'ga_3', label: 'Verify pilot lights / supply after move', done: false },
      ],
    },
    {
      id: 'util_internet',
      name: 'Internet',
      icon: 'wifi-outline',
      provider: '',
      reminderDate: null,
      steps: [
        { id: 'in_1', label: 'Confirm coverage at new address', done: false },
        { id: 'in_2', label: 'Book installation appointment', done: false },
        { id: 'in_3', label: 'Pack router & return old equipment if needed', done: false },
      ],
    },
  ];
}

export function createDefaultMovingDayItems() {
  return [
    { id: 'md_1', title: 'Load labeled boxes by room priority', done: false },
    { id: 'md_2', title: 'Check all rooms, closets, and cupboards', done: false },
    { id: 'md_3', title: 'Transport belongings safely to new home', done: false },
    { id: 'md_4', title: 'Collect keys and hand over old keys', done: false },
    { id: 'md_5', title: 'Complete final home inspection', done: false },
  ];
}

const emptyData = () => ({
  boxes: [],
  addressReminders: [],
  utilityTransfers: createDefaultUtilityTransfers(),
  movingDayChecklist: createDefaultMovingDayItems(),
});

const initialState = {
  ...emptyData(),
  hydratedUserId: null,
  storageError: null,
};

function planReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE': {
      const data = action.payload.data || {};
      return {
        boxes: Array.isArray(data.boxes) ? data.boxes : [],
        addressReminders: Array.isArray(data.addressReminders)
          ? data.addressReminders
          : [],
        utilityTransfers:
          Array.isArray(data.utilityTransfers) && data.utilityTransfers.length > 0
            ? data.utilityTransfers
            : createDefaultUtilityTransfers(),
        movingDayChecklist:
          Array.isArray(data.movingDayChecklist) && data.movingDayChecklist.length > 0
            ? data.movingDayChecklist
            : createDefaultMovingDayItems(),
        hydratedUserId: action.payload.userId,
        storageError: null,
      };
    }
    case 'SET_ERROR':
      return { ...state, storageError: action.payload };
    case 'ADD_BOX':
      return { ...state, boxes: [action.payload, ...state.boxes] };
    case 'TOGGLE_BOX_STATUS':
      return {
        ...state,
        boxes: state.boxes.map((box) =>
          box.id === action.payload
            ? { ...box, status: box.status === 'packed' ? 'unpacked' : 'packed' }
            : box
        ),
      };
    case 'DELETE_BOX':
      return {
        ...state,
        boxes: state.boxes.filter((box) => box.id !== action.payload),
      };
    case 'ADD_ITEM_TO_BOX':
      return {
        ...state,
        boxes: state.boxes.map((box) =>
          box.id === action.payload.boxId
            ? { ...box, items: [...box.items, action.payload.item] }
            : box
        ),
      };
    case 'REMOVE_ITEM_FROM_BOX':
      return {
        ...state,
        boxes: state.boxes.map((box) =>
          box.id === action.payload.boxId
            ? {
                ...box,
                items: box.items.filter((item) => item.id !== action.payload.itemId),
              }
            : box
        ),
      };
    case 'ADD_ADDRESS_REMINDER':
      return {
        ...state,
        addressReminders: [action.payload, ...state.addressReminders],
      };
    case 'TOGGLE_ADDRESS_REMINDER':
      return {
        ...state,
        addressReminders: state.addressReminders.map((item) =>
          item.id === action.payload ? { ...item, done: !item.done } : item
        ),
      };
    case 'DELETE_ADDRESS_REMINDER':
      return {
        ...state,
        addressReminders: state.addressReminders.filter(
          (item) => item.id !== action.payload
        ),
      };
    case 'TOGGLE_UTILITY_STEP':
      return {
        ...state,
        utilityTransfers: state.utilityTransfers.map((util) =>
          util.id === action.payload.utilityId
            ? {
                ...util,
                steps: util.steps.map((step) =>
                  step.id === action.payload.stepId
                    ? { ...step, done: !step.done }
                    : step
                ),
              }
            : util
        ),
      };
    case 'UPDATE_UTILITY_META':
      return {
        ...state,
        utilityTransfers: state.utilityTransfers.map((util) =>
          util.id === action.payload.utilityId
            ? {
                ...util,
                provider:
                  action.payload.provider !== undefined
                    ? action.payload.provider
                    : util.provider,
                reminderDate:
                  action.payload.reminderDate !== undefined
                    ? action.payload.reminderDate
                    : util.reminderDate,
              }
            : util
        ),
      };
    case 'ADD_MOVING_DAY_ITEM':
      return {
        ...state,
        movingDayChecklist: [...state.movingDayChecklist, action.payload],
      };
    case 'TOGGLE_MOVING_DAY_ITEM':
      return {
        ...state,
        movingDayChecklist: state.movingDayChecklist.map((item) =>
          item.id === action.payload ? { ...item, done: !item.done } : item
        ),
      };
    case 'DELETE_MOVING_DAY_ITEM':
      return {
        ...state,
        movingDayChecklist: state.movingDayChecklist.filter(
          (item) => item.id !== action.payload
        ),
      };
    case 'RESET_STATE':
      return initialState;
    default:
      return state;
  }
}

const MovingPlanContext = createContext(null);

export function MovingPlanProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [state, dispatch] = useReducer(planReducer, initialState);
  const canPersistRef = useRef(false);

  useEffect(() => {
    if (!userId) {
      canPersistRef.current = false;
      dispatch({ type: 'RESET_STATE' });
      return;
    }

    let active = true;
    canPersistRef.current = false;
    AsyncStorage.getItem(getPlanStorageKey(userId))
      .then((raw) => {
        if (!active) return;
        const parsed = raw ? JSON.parse(raw) : emptyData();
        dispatch({ type: 'HYDRATE', payload: { userId, data: parsed } });
        canPersistRef.current = true;
      })
      .catch((err) => {
        if (!active) return;
        console.warn('MovingMate failed to load moving plan:', err);
        dispatch({
          type: 'SET_ERROR',
          payload: 'Could not load packing and reminder data.',
        });
      });

    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!userId || !canPersistRef.current || state.hydratedUserId !== userId) {
      return;
    }
    const payload = {
      boxes: state.boxes,
      addressReminders: state.addressReminders,
      utilityTransfers: state.utilityTransfers,
      movingDayChecklist: state.movingDayChecklist,
    };
    AsyncStorage.setItem(getPlanStorageKey(userId), JSON.stringify(payload)).catch(
      (err) => {
        console.warn('MovingMate failed to save moving plan:', err);
        dispatch({
          type: 'SET_ERROR',
          payload: 'Could not save packing and reminder changes.',
        });
      }
    );
  }, [
    state.boxes,
    state.addressReminders,
    state.utilityTransfers,
    state.movingDayChecklist,
    state.hydratedUserId,
    userId,
  ]);

  const addBox = useCallback(
    ({ label, room, itemName, quantity }) => {
      const normalized = normalizeBoxLabel(label);
      if (!normalized) {
        return { ok: false, error: 'Box label is required.' };
      }
      if (isDuplicateBoxLabel(state.boxes, normalized)) {
        return { ok: false, error: `Box label "${normalized}" already exists.` };
      }

      const items = [];
      const trimmedItem = String(itemName ?? '').trim();
      if (trimmedItem) {
        const parsedQty = Number(quantity);
        items.push({
          id: createId('item'),
          name: trimmedItem,
          quantity: Number.isFinite(parsedQty) && parsedQty > 0 ? Math.floor(parsedQty) : 1,
        });
      }

      const box = {
        id: createId('box'),
        label: normalized,
        room: room || 'Other',
        status: 'unpacked',
        items,
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_BOX', payload: box });
      return { ok: true, box };
    },
    [state.boxes]
  );

  const addItemToBox = useCallback((boxId, { name, quantity }) => {
    const trimmed = String(name ?? '').trim();
    if (!trimmed) {
      return { ok: false, error: 'Item name is required.' };
    }
    const parsedQty = Number(quantity);
    const qty = Number.isFinite(parsedQty) && parsedQty > 0 ? Math.floor(parsedQty) : 1;
    dispatch({
      type: 'ADD_ITEM_TO_BOX',
      payload: { boxId, item: { id: createId('item'), name: trimmed, quantity: qty } },
    });
    return { ok: true };
  }, []);

  const removeItemFromBox = useCallback((boxId, itemId) => {
    dispatch({ type: 'REMOVE_ITEM_FROM_BOX', payload: { boxId, itemId } });
  }, []);

  const toggleBoxStatus = useCallback((boxId) => {
    dispatch({ type: 'TOGGLE_BOX_STATUS', payload: boxId });
  }, []);

  const deleteBox = useCallback((boxId) => {
    dispatch({ type: 'DELETE_BOX', payload: boxId });
  }, []);

  const addAddressReminder = useCallback(({ organisation, reminderDate, notes }) => {
    const trimmedOrg = String(organisation ?? '').trim();
    if (!trimmedOrg) {
      return { ok: false, error: 'Organisation or provider name is required.' };
    }
    dispatch({
      type: 'ADD_ADDRESS_REMINDER',
      payload: {
        id: createId('addr'),
        organisation: trimmedOrg,
        reminderDate: reminderDate || null,
        notes: String(notes ?? '').trim(),
        done: false,
        createdAt: new Date().toISOString(),
      },
    });
    return { ok: true };
  }, []);

  const toggleAddressReminder = useCallback((id) => {
    dispatch({ type: 'TOGGLE_ADDRESS_REMINDER', payload: id });
  }, []);

  const deleteAddressReminder = useCallback((id) => {
    dispatch({ type: 'DELETE_ADDRESS_REMINDER', payload: id });
  }, []);

  const toggleUtilityStep = useCallback((utilityId, stepId) => {
    dispatch({ type: 'TOGGLE_UTILITY_STEP', payload: { utilityId, stepId } });
  }, []);

  const updateUtilityMeta = useCallback((utilityId, meta) => {
    dispatch({ type: 'UPDATE_UTILITY_META', payload: { utilityId, ...meta } });
  }, []);

  const addMovingDayItem = useCallback((title) => {
    const trimmed = String(title ?? '').trim();
    if (!trimmed) {
      return { ok: false, error: 'Checklist item cannot be empty.' };
    }
    dispatch({
      type: 'ADD_MOVING_DAY_ITEM',
      payload: { id: createId('md'), title: trimmed, done: false },
    });
    return { ok: true };
  }, []);

  const toggleMovingDayItem = useCallback((id) => {
    dispatch({ type: 'TOGGLE_MOVING_DAY_ITEM', payload: id });
  }, []);

  const deleteMovingDayItem = useCallback((id) => {
    dispatch({ type: 'DELETE_MOVING_DAY_ITEM', payload: id });
  }, []);

  return (
    <MovingPlanContext.Provider
      value={{
        boxes: state.boxes,
        addressReminders: state.addressReminders,
        utilityTransfers: state.utilityTransfers,
        movingDayChecklist: state.movingDayChecklist,
        storageError: state.storageError,
        addBox,
        addItemToBox,
        removeItemFromBox,
        toggleBoxStatus,
        deleteBox,
        addAddressReminder,
        toggleAddressReminder,
        deleteAddressReminder,
        toggleUtilityStep,
        updateUtilityMeta,
        addMovingDayItem,
        toggleMovingDayItem,
        deleteMovingDayItem,
      }}
    >
      {children}
    </MovingPlanContext.Provider>
  );
}

export function useMovingPlan() {
  const ctx = useContext(MovingPlanContext);
  if (!ctx) {
    throw new Error('useMovingPlan must be used inside a MovingPlanProvider.');
  }
  return ctx;
}
