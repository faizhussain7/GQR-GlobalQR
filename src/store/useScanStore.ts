import { isSecretCode, ParsedQRData } from "@/src/utils/qrParser";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

export interface ScanHistoryItem extends ParsedQRData {
  id: string;
  timestamp: number;
  favourite?: boolean;
  note?: string;
}

interface ScanStore {
  currentScan: ParsedQRData | null;
  scanHistory: ScanHistoryItem[];

  setCurrentScan: (scan: ParsedQRData | null) => void;
  addToHistory: (scan: ParsedQRData) => Promise<void>;
  loadHistory: () => Promise<void>;
  clearHistory: () => Promise<void>;
  removeFromHistory: (id: string) => Promise<void>;
  importHistory: (items: ScanHistoryItem[]) => Promise<number>;
  updateHistoryItem: (id: string, patch: Pick<ScanHistoryItem, "favourite" | "note">) => Promise<void>;
}

const HISTORY_STORAGE_KEY = "@qr_scan_history";
const MAX_HISTORY_ITEMS = 100;

export const useScanStore = create<ScanStore>((set, get) => ({
  currentScan: null,
  scanHistory: [],

  setCurrentScan: (scan) => set({ currentScan: scan }),

  addToHistory: async (scan) => {
    if (isSecretCode(scan.raw)) return;

    const historyItem: ScanHistoryItem = {
      ...scan,
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
    };

    const currentHistory = get().scanHistory;

    
    const previous = currentHistory.find((item) => item.raw === scan.raw);
    const others = currentHistory.filter((item) => item.raw !== scan.raw);

    const newHistory = [
      { ...historyItem, favourite: previous?.favourite, note: previous?.note },
      ...others,
    ].filter((item, index) => index < MAX_HISTORY_ITEMS || item.favourite);

    set({ scanHistory: newHistory });

    try {
      await AsyncStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(newHistory)
      );
    } catch (error) {
      console.error("Error saving scan history:", error);
    }
  },

  loadHistory: async () => {
    try {
      const storedHistory = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
      if (storedHistory) {
        const stored: ScanHistoryItem[] = JSON.parse(storedHistory);
        const history = stored.filter((item) => !isSecretCode(item.raw));
        set({ scanHistory: history });
        if (history.length !== stored.length) {
          await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
        }
      }
    } catch (error) {
      console.error("Error loading scan history:", error);
    }
  },

  clearHistory: async () => {
    set({ scanHistory: [] });
    try {
      await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (error) {
      console.error("Error clearing scan history:", error);
    }
  },

  removeFromHistory: async (id) => {
    const newHistory = get().scanHistory.filter((item) => item.id !== id);
    set({ scanHistory: newHistory });

    try {
      await AsyncStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(newHistory)
      );
    } catch (error) {
      console.error("Error removing from history:", error);
    }
  },

  importHistory: async (items) => {
    const current = get().scanHistory;
    const known = new Set(current.map((item) => item.raw));
    const fresh = items.filter((item) => !known.has(item.raw) && Boolean(known.add(item.raw)));
    const merged = [...current, ...fresh]
      .sort((a, b) => b.timestamp - a.timestamp)
      .filter((item, index) => index < MAX_HISTORY_ITEMS || item.favourite);
    set({ scanHistory: merged });

    try {
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(merged));
    } catch (error) {
      console.error("Error importing history:", error);
    }
    return fresh.filter((item) => merged.includes(item)).length;
  },

  updateHistoryItem: async (id, patch) => {
    const newHistory = get().scanHistory.map((item) => (item.id === id ? { ...item, ...patch } : item));
    set({ scanHistory: newHistory });

    try {
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(newHistory));
    } catch (error) {
      console.error("Error updating history:", error);
    }
  },
}));
