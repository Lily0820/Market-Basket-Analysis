import { useState } from "react";
import { formatProductName } from "@/lib/csvParser";
import { Package, TrendingUp, Percent, Plus, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BundleRecord } from "@/hooks/useMarketBasketData";
import { EditRecordDialog } from "./EditRecordDialog";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

interface BundleCardsProps {
  data: BundleRecord[];
  onAdd?: (record: Omit<BundleRecord, "id">) => Promise<boolean>;
  onUpdate?: (id: string, record: Partial<BundleRecord>) => Promise<boolean>;
  onDelete?: (id: string) => Promise<boolean>;
  showActions?: boolean;
}

export function BundleCards({ data, onAdd, onUpdate, onDelete, showActions = true }: BundleCardsProps) {
  const [showAll, setShowAll] = useState(false);
  const displayData = showAll ? data : data.slice(0, 12);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<BundleRecord | undefined>();
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");

  const handleAddClick = () => {
    setSelectedRecord(undefined);
    setDialogMode("add");
    setEditDialogOpen(true);
  };

  const handleEditClick = (record: BundleRecord) => {
    setSelectedRecord(record);
    setDialogMode("edit");
    setEditDialogOpen(true);
  };

  const handleDeleteClick = (record: BundleRecord) => {
    setSelectedRecord(record);
    setDeleteDialogOpen(true);
  };

  const handleSave = async (record: Omit<BundleRecord, "id"> & { id?: string }) => {
    if (dialogMode === "add" && onAdd) {
      return await onAdd(record);
    } else if (selectedRecord && onUpdate) {
      return await onUpdate(selectedRecord.id, record);
    }
    return false;
  };

  const handleConfirmDelete = async () => {
    if (selectedRecord && onDelete) {
      await onDelete(selectedRecord.id);
    }
    setDeleteDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      {showActions && onAdd && (
        <div className="flex justify-end">
          <Button onClick={handleAddClick} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Bundle
          </Button>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {displayData.map((bundle, idx) => {
          const products = [bundle.antecedents, bundle.consequents];
          return (
            <div
              key={bundle.id || idx}
              className={cn(
                "group relative overflow-hidden rounded-xl border bg-card p-5 transition-all duration-300",
                "hover:shadow-lg hover:shadow-accent/10 hover:border-accent/30 animate-slide-up"
              )}
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="absolute top-0 right-0 h-20 w-20 translate-x-8 -translate-y-8 rounded-full bg-accent/5 transition-transform group-hover:scale-150" />
              
              {showActions && onUpdate && onDelete && (
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleEditClick(bundle)}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => handleDeleteClick(bundle)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              )}
              
              <div className="relative space-y-4">
                <div className="flex items-center gap-2 text-accent">
                  <Package className="h-5 w-5" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Bundle #{idx + 1}</span>
                </div>
                
                <div className="space-y-2">
                  {products.map((product, pIdx) => (
                    <div
                      key={pIdx}
                      className="flex items-center gap-2"
                    >
                      <span className="h-2 w-2 rounded-full bg-accent/60" />
                      <span className="text-sm font-medium">{formatProductName(product)}</span>
                    </div>
                  ))}
                </div>
                
                <div className="space-y-2 pt-3 border-t border-border/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <TrendingUp className="h-4 w-4" />
                      <span className="text-xs">Lift</span>
                    </div>
                    <span className="text-lg font-bold text-accent">{bundle.lift.toFixed(2)}x</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Percent className="h-4 w-4" />
                      <span className="text-xs">Support</span>
                    </div>
                    <span className="text-sm font-semibold">{(bundle.support * 100).toFixed(2)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <span className="text-xs">Confidence</span>
                    </div>
                    <span className="text-sm font-semibold">{(bundle.confidence * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {data.length > 12 && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show Less" : `Show All ${data.length} Bundles`}
          </Button>
        </div>
      )}

      {showActions && (
        <>
          <EditRecordDialog
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            record={selectedRecord}
            onSave={handleSave}
            type="bundle"
            mode={dialogMode}
          />

          <DeleteConfirmDialog
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            onConfirm={handleConfirmDelete}
          />
        </>
      )}
    </div>
  );
}
