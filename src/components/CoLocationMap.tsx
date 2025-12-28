import { useState } from "react";
import { formatProductName, formatCategory } from "@/lib/csvParser";
import { MapPin, ArrowRight, Plus, Pencil, Trash2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CoLocateRecord } from "@/hooks/useMarketBasketData";
import { EditRecordDialog } from "./EditRecordDialog";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

interface CoLocationMapProps {
  data: CoLocateRecord[];
  onAdd: (record: Omit<CoLocateRecord, "id">) => Promise<boolean>;
  onUpdate: (id: string, record: Partial<CoLocateRecord>) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}

export function CoLocationMap({ data, onAdd, onUpdate, onDelete }: CoLocationMapProps) {
  const [showAll, setShowAll] = useState(false);
  const displayData = showAll ? data : data.slice(0, 15);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<CoLocateRecord | undefined>();
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");

  // Calculate co-locate score for display
  const getCoLocateScore = (item: CoLocateRecord) => {
    return item.support * item.lift * item.confidence;
  };

  const maxScore = Math.max(...data.map((d) => getCoLocateScore(d)));

  const handleAddClick = () => {
    setSelectedRecord(undefined);
    setDialogMode("add");
    setEditDialogOpen(true);
  };

  const handleEditClick = (record: CoLocateRecord) => {
    setSelectedRecord(record);
    setDialogMode("edit");
    setEditDialogOpen(true);
  };

  const handleDeleteClick = (record: CoLocateRecord) => {
    setSelectedRecord(record);
    setDeleteDialogOpen(true);
  };

  const handleSave = async (record: Omit<CoLocateRecord, "id"> & { id?: string }) => {
    if (dialogMode === "add") {
      return await onAdd(record);
    } else if (selectedRecord) {
      return await onUpdate(selectedRecord.id, record);
    }
    return false;
  };

  const handleConfirmDelete = async () => {
    if (selectedRecord) {
      await onDelete(selectedRecord.id);
    }
    setDeleteDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={handleAddClick} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Recommendation
        </Button>
      </div>
      <div className="grid gap-3">
        {displayData.map((item) => {
          const coLocateScore = getCoLocateScore(item);
          const scorePercent = (coLocateScore / maxScore) * 100;
          return (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <div className="group relative overflow-hidden rounded-lg bg-card border border-border/50 p-4 cursor-pointer hover:border-accent/50 transition-all animate-slide-up">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-success/10 p-2 text-success shrink-0">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-sm flex-wrap">
                        <span className="font-medium">{formatProductName(item.antecedents)}</span>
                        <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                        <span className="text-accent font-medium">{formatProductName(item.consequents)}</span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-accent to-success transition-all duration-500"
                          style={{ width: `${scorePercent}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <Badge variant="outline" className="text-xs">
                          Support: {(item.support * 100).toFixed(2)}%
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          Confidence: {(item.confidence * 100).toFixed(1)}%
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          Lift: {item.lift.toFixed(2)}x
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-lg font-bold text-foreground">
                        {(coLocateScore * 100).toFixed(1)}
                      </span>
                      <p className="text-xs text-muted-foreground">Score</p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditClick(item);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteClick(item);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs">
                <div className="space-y-1 text-sm">
                  <p><strong>Categories:</strong> {formatCategory(item.antecedents)} → {formatCategory(item.consequents)}</p>
                  <p><strong>Co-locate Score:</strong> {(coLocateScore * 100).toFixed(2)}</p>
                </div>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Score = Support × Lift × Confidence. Higher scores indicate stronger co-location benefits.
        </p>
        {data.length > 15 && (
          <Button variant="outline" size="sm" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show Less" : `Show All (${data.length})`}
          </Button>
        )}
      </div>

      <EditRecordDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        record={selectedRecord}
        onSave={handleSave}
        type="co-locate"
        mode={dialogMode}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
