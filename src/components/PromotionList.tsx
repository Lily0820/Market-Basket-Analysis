import { useState } from "react";
import { formatProductName } from "@/lib/csvParser";
import { Badge } from "@/components/ui/badge";
import { Percent, ShoppingCart, ArrowRight, Tag, Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PromotionRecord } from "@/hooks/useMarketBasketData";
import { EditRecordDialog } from "./EditRecordDialog";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

interface PromotionListProps {
  data: PromotionRecord[];
  onAdd: (record: Omit<PromotionRecord, "id">) => Promise<boolean>;
  onUpdate: (id: string, record: Partial<PromotionRecord>) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}

export function PromotionList({ data, onAdd, onUpdate, onDelete }: PromotionListProps) {
  const [showAll, setShowAll] = useState(false);
  const displayData = showAll ? data : data.slice(0, 15);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<PromotionRecord | undefined>();
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");

  const formatPromoType = (type: string) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  // Calculate suggested discount based on lift
  const getSuggestedDiscount = (lift: number) => {
    if (lift >= 5) return 20;
    if (lift >= 3) return 15;
    if (lift >= 2) return 10;
    return 5;
  };

  const handleAddClick = () => {
    setSelectedRecord(undefined);
    setDialogMode("add");
    setEditDialogOpen(true);
  };

  const handleEditClick = (record: PromotionRecord) => {
    setSelectedRecord(record);
    setDialogMode("edit");
    setEditDialogOpen(true);
  };

  const handleDeleteClick = (record: PromotionRecord) => {
    setSelectedRecord(record);
    setDeleteDialogOpen(true);
  };

  const handleSave = async (record: Omit<PromotionRecord, "id"> & { id?: string }) => {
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
          Add Promotion
        </Button>
      </div>
      <div className="space-y-3">
        {displayData.map((promo) => (
          <div
            key={promo.id}
            className="group flex flex-col gap-3 p-4 rounded-lg bg-card border border-border/50 hover:border-promotion/30 transition-all animate-slide-up"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="rounded-lg bg-promotion/10 p-2 text-promotion shrink-0">
                  <ShoppingCart className="h-4 w-4" />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
                  <span className="font-medium truncate">{formatProductName(promo.antecedents)}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground hidden sm:block shrink-0" />
                  <span className="text-accent font-medium truncate">{formatProductName(promo.consequents)}</span>
                </div>
              </div>
              
              <Badge className="bg-promotion text-promotion-foreground flex items-center gap-1 shrink-0 w-fit">
                <Percent className="h-3 w-3" />
                {getSuggestedDiscount(promo.lift)}% off
              </Badge>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleEditClick(promo)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => handleDeleteClick(promo)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap pl-11 sm:pl-0">
              <Badge variant="outline" className="text-xs">
                Support: {(promo.support * 100).toFixed(2)}%
              </Badge>
              <Badge variant="outline" className="text-xs">
                Confidence: {(promo.confidence * 100).toFixed(1)}%
              </Badge>
              <Badge variant="outline" className="text-xs">
                Lift: {promo.lift.toFixed(2)}x
              </Badge>
              <Badge variant="secondary" className="text-xs flex items-center gap-1">
                <Tag className="h-3 w-3" />
                {formatPromoType(promo.promo_type)}
              </Badge>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {displayData.length} of {data.length} promotions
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
        type="promotion"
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
