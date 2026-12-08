import {
  DndContext, closestCenter, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Rad } from "@/lib/admin/api";
import { flyttaRad } from "@/lib/admin/order";

type Props = {
  rader: Rad[];
  rubrikNyckel: string;
  disabled: boolean;
  onRedigera: (rad: Rad) => void;
  onSortera: (rader: Rad[]) => void;
};

function SorterbarRad({ rad, rubrikNyckel, disabled, onRedigera }: Omit<Props, "rader" | "onSortera"> & { rad: Rad }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: rad.id, disabled });
  const rubrik = String(rad[rubrikNyckel] ?? rad.id);
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`relative flex items-center gap-1 bg-card px-2 ${isDragging ? "z-10 shadow-lg ring-1 ring-border" : ""}`}>
      <Button ref={setActivatorNodeRef} type="button" variant="ghost" size="icon" disabled={disabled} {...attributes} {...listeners} aria-label={`Flytta ${rubrik}`} title={`Flytta ${rubrik}`} className="shrink-0 touch-none cursor-grab text-muted-foreground active:cursor-grabbing">
        <GripVertical aria-hidden />
      </Button>
      <Button variant="ghost" disabled={disabled} onClick={() => onRedigera(rad)} className="h-auto min-h-12 min-w-0 flex-1 justify-between gap-3 whitespace-normal rounded-none px-3 py-3.5 text-left hover:bg-secondary/60">
        <span className="min-w-0 truncate text-sm font-medium">{rubrik}</span>
        <span className="shrink-0 text-xs text-muted-foreground">Redigera →</span>
      </Button>
    </li>
  );
}

export function SortableAdminList({ rader, rubrikNyckel, disabled, onRedigera, onSortera }: Props) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  function slapp({ active, over }: DragEndEvent) {
    if (disabled || !over || active.id === over.id) return;
    onSortera(flyttaRad(rader, String(active.id), String(over.id)));
  }
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={slapp} accessibility={{ screenReaderInstructions: { draggable: "Tryck mellanslag för att lyfta posten, piltangenter för att flytta och mellanslag för att släppa. Escape avbryter." }, announcements: {
      onDragStart: ({ active }) => `Lyfte ${String(rader.find((rad) => rad.id === active.id)?.[rubrikNyckel] ?? "posten")}.`,
      onDragOver: ({ over }) => over ? `Position ${rader.findIndex((rad) => rad.id === over.id) + 1} av ${rader.length}.` : "Utanför listan.",
      onDragEnd: ({ over }) => over ? "Posten släpptes." : "Flytten avbröts.",
      onDragCancel: () => "Flytten avbröts.",
    } }}>
      <SortableContext items={rader.map((rad) => rad.id)} strategy={verticalListSortingStrategy}>
        <ul className="mt-4 divide-y divide-border/60 rounded-2xl border border-border bg-card" aria-busy={disabled}>
          {rader.map((rad) => <SorterbarRad key={rad.id} rad={rad} rubrikNyckel={rubrikNyckel} disabled={disabled} onRedigera={onRedigera} />)}
          {rader.length === 0 ? <li className="px-5 py-6 text-sm text-muted-foreground">Inga poster ännu.</li> : null}
        </ul>
      </SortableContext>
    </DndContext>
  );
}