"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type DashboardLayout, type GridItem } from "@commonplace/validators/dashboard";
import { WidgetRenderer } from "./WidgetRenderer";

interface DashboardGridProps {
  layout: DashboardLayout;
  onLayoutChange: (items: GridItem[]) => void;
}

function SortableWidget({ item }: { item: GridItem }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.widgetId,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    gridColumn: `span ${item.w}`,
    gridRow: `span ${item.h}`,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
    >
      <div
        {...attributes}
        {...listeners}
        className="h-6 bg-gray-50 border-b border-gray-100 cursor-grab active:cursor-grabbing flex items-center justify-center"
      >
        <div className="flex gap-0.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="w-1 h-1 rounded-full bg-gray-300" />
          ))}
        </div>
      </div>
      <div className="p-4">
        <WidgetRenderer widget={item.widget} />
      </div>
    </div>
  );
}

export function DashboardGrid({ layout, onLayoutChange }: DashboardGridProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = layout.items.findIndex((i) => i.widgetId === active.id);
    const newIndex = layout.items.findIndex((i) => i.widgetId === over.id);
    onLayoutChange(arrayMove(layout.items, oldIndex, newIndex));
  }

  if (layout.items.length === 0) {
    return (
      <div className="border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center">
        <p className="text-gray-400">Your dashboard is empty. Add your first entry to get started.</p>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext
        items={layout.items.map((i) => i.widgetId)}
        strategy={rectSortingStrategy}
      >
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: `repeat(${layout.columns}, minmax(0, 1fr))` }}
        >
          {layout.items.map((item) => (
            <SortableWidget key={item.widgetId} item={item} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
