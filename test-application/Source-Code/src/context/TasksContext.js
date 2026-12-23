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

export const TASK_CATEGORIES = [
  'Packing',
  'Transportation',
  'Documentation',
  'Utilities',
  'Moving Day',
];

const initialState = {
  tasks: [],
  hydratedUserId: null,
  storageError: null,
};

function getTasksStorageKey(userId) {
  return `@movingmate/tasks_v1_${userId}`;
}

export function tasksReducer(state, action) {
  switch (action.type) {
    case 'SET_TASKS':
      return {
        ...state,
        tasks: Array.isArray(action.payload.tasks) ? action.payload.tasks : [],
        hydratedUserId: action.payload.userId,
        storageError: null,
      };
    case 'SET_ERROR':
      return {
        ...state,
        storageError: action.payload,
      };
    case 'ADD_TASK': {
      const nowIso = new Date().toISOString();
      const newTask = {
        id: action.payload.id || createId('task'),
        title: String(action.payload.title ?? '').trim(),
        category: String(action.payload.category ?? 'Packing').trim(),
        notes: String(action.payload.notes ?? '').trim(),
        dueDate: action.payload.dueDate || nowIso,
        completed: false,
        completedAt: null,
        createdAt: nowIso,
      };
      return {
        ...state,
        tasks: [newTask, ...state.tasks],
      };
    }
    case 'UPDATE_TASK': {
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload.id
            ? {
                ...task,
                title: String(action.payload.title ?? task.title).trim(),
                category: String(action.payload.category ?? task.category).trim(),
                notes: String(action.payload.notes ?? task.notes).trim(),
                dueDate: action.payload.dueDate ?? task.dueDate,
              }
            : task
        ),
      };
    }
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      };
    case 'TOGGLE_COMPLETE':
      return {
        ...state,
        tasks: state.tasks.map((task) => {
          if (task.id !== action.payload) return task;
          const nextCompleted = !task.completed;
          return {
            ...task,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : null,
          };
        }),
      };
    case 'RESET_TASKS':
      return initialState;
    default:
      return state;
  }
}

const TasksContext = createContext(null);

export function TasksProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [state, dispatch] = useReducer(tasksReducer, initialState);
  const canPersistRef = useRef(false);

  const loadTasksForUser = useCallback(async (targetUserId) => {
    if (!targetUserId) {
      canPersistRef.current = false;
      dispatch({ type: 'RESET_TASKS' });
      return false;
    }

    canPersistRef.current = false;
    try {
      const raw = await AsyncStorage.getItem(getTasksStorageKey(targetUserId));
      const parsed = raw ? JSON.parse(raw) : [];
      const tasks = Array.isArray(parsed) ? parsed : [];
      dispatch({ type: 'SET_TASKS', payload: { tasks, userId: targetUserId } });
      canPersistRef.current = true;
      return true;
    } catch (err) {
      console.warn('MovingMate failed to load tasks:', err);
      // Do not overwrite potentially valid existing storage after a read failure
      dispatch({
        type: 'SET_ERROR',
        payload: 'Could not load your saved tasks from local storage.',
      });
      return false;
    }
  }, []);

  useEffect(() => {
    if (!userId) {
      canPersistRef.current = false;
      dispatch({ type: 'RESET_TASKS' });
      return;
    }
    loadTasksForUser(userId);
  }, [userId, loadTasksForUser]);

  useEffect(() => {
    if (!userId || !canPersistRef.current || state.hydratedUserId !== userId) {
      return;
    }
    let cancelled = false;
    AsyncStorage.setItem(getTasksStorageKey(userId), JSON.stringify(state.tasks)).catch(
      (err) => {
        if (!cancelled) {
          console.warn('MovingMate failed to save tasks:', err);
          dispatch({
            type: 'SET_ERROR',
            payload: 'Changes could not be saved locally. Please try again.',
          });
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [state.tasks, state.hydratedUserId, userId]);

  const addTask = useCallback((taskInput) => {
    const id = createId('task');
    dispatch({ type: 'ADD_TASK', payload: { ...taskInput, id } });
    return id;
  }, []);

  const updateTask = useCallback((taskInput) => {
    dispatch({ type: 'UPDATE_TASK', payload: taskInput });
  }, []);

  const deleteTask = useCallback((taskId) => {
    dispatch({ type: 'DELETE_TASK', payload: taskId });
  }, []);

  const toggleComplete = useCallback((taskId) => {
    dispatch({ type: 'TOGGLE_COMPLETE', payload: taskId });
  }, []);

  const refreshTasks = useCallback(() => loadTasksForUser(userId), [loadTasksForUser, userId]);

  return (
    <TasksContext.Provider
      value={{
        tasks: state.tasks,
        isHydrated: userId !== null && state.hydratedUserId === userId,
        storageError: state.storageError,
        addTask,
        updateTask,
        deleteTask,
        toggleComplete,
        refreshTasks,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) {
    throw new Error('useTasks must be used inside a TasksProvider.');
  }
  return ctx;
}
