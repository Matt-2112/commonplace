"use client";

import { useState, useReducer, useCallback, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc/client";
import { type DashboardLayout, type GridItem } from "@commonplace/validators/dashboard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { AddEntryModal } from "@/components/dashboard/AddEntryModal";

type Action =
  | { type: "MOVE_WIDGET"; widgetId: string; x: number; y: number }
  | { type: "SET_LAYOUT"; layout: DashboardLayout };

function reducer(state: DashboardLayout, action: Action): DashboardLayout {
  switch (action.type) {
    case "MOVE_WIDGET":
      return {
        ...state,
        items: state.items.map((item) =>
          item.widgetId === action.widgetId
            ? { ...item, x: action.x, y: action.y }
            : item,
        ),
      };
    case "SET_LAYOUT":
      return action.layout;
    default:
      return state;
  }
}

const EMPTY_LAYOUT: DashboardLayout = { columns: 3, items: [] };

export function DashboardClient() {
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [layout, dispatch] = useReducer(reducer, EMPTY_LAYOUT);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { isLoading, data: layoutData } = trpc.dashboard.getLayout.useQuery(undefined);

  useEffect(() => {
    if (layoutData) dispatch({ type: "SET_LAYOUT", layout: layoutData });
  }, [layoutData]);

  const saveLayout = trpc.dashboard.saveLayout.useMutation();

  const handleLayoutChange = useCallback(
    (items: GridItem[]) => {
      dispatch({ type: "SET_LAYOUT", layout: { ...layout, items } });

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        saveLayout.mutate({ layout: { ...layout, items } });
      }, 500);
    },
    [layout, saveLayout],
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading your dashboard…</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-serif font-bold text-gray-900">My Commonplace Book</h1>
        <button
          onClick={() => setShowAddEntry(true)}
          className="bg-brand-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-brand-700 transition-colors"
        >
          + Add entry
        </button>
      </div>

      <DashboardGrid layout={layout} onLayoutChange={handleLayoutChange} />

      {showAddEntry && <AddEntryModal onClose={() => setShowAddEntry(false)} />}
    </div>
  );
}
