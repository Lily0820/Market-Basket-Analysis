import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowUpDown, Plus, Pencil, Trash2 } from "lucide-react";
import { formatProductName } from "@/lib/csvParser";
import { Button } from "@/components/ui/button";
import { CrossSellRecord } from "@/hooks/useMarketBasketData";
import { EditRecordDialog } from "./EditRecordDialog";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

interface CrossSellTableProps {
  data: CrossSellRecord[];
  onAdd: (record: Omit<CrossSellRecord, "id">) => Promise<boolean>;
  onUpdate: (id: string, record: Partial<CrossSellRecord>) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}

type SortKey = "lift" | "confidence" | "support";

export function CrossSellTable({ data, onAdd, onUpdate, onDelete }: CrossSellTableProps) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("lift");
  const [sortAsc, setSortAsc] = useState(false);
  const [showAll, setShowAll] = useState(false);
  
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<CrossSellRecord | undefined>();
  const [dialogMode, setDialogMode] = useState<"add" | "edit">("add");

  const filteredData = data
    .filter(
      (item) =>
        item.antecedents.toLowerCase().includes(search.toLowerCase()) ||
        item.consequents.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const multiplier = sortAsc ? 1 : -1;
      return (a[sortKey] - b[sortKey]) * multiplier;
    });

  const displayData = showAll ? filteredData : filteredData.slice(0, 20);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const getLiftBadge = (lift: number) => {
    if (lift >= 5) return <Badge className="bg-lift-high text-accent-foreground">High ({lift.toFixed(2)})</Badge>;
    if (lift >= 3) return <Badge className="bg-lift-medium text-accent-foreground">Medium ({lift.toFixed(2)})</Badge>;
    return <Badge variant="secondary">Low ({lift.toFixed(2)})</Badge>;
  };

  const handleAddClick = () => {
    setSelectedRecord(undefined);
    setDialogMode("add");
    setEditDialogOpen(true);
  };

  const handleEditClick = (record: CrossSellRecord) => {
    setSelectedRecord(record);
    setDialogMode("edit");
    setEditDialogOpen(true);
  };

  const handleDeleteClick = (record: CrossSellRecord) => {
    setSelectedRecord(record);
    setDeleteDialogOpen(true);
  };

  const handleSave = async (record: Omit<CrossSellRecord, "id"> & { id?: string }) => {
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
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button onClick={handleAddClick} className="gap-2">
          <Plus className="h-4 w-4" />
          Add New
        </Button>
      </div>
      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">If Customer Buys</TableHead>
              <TableHead className="font-semibold">Recommend</TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" onClick={() => handleSort("support")} className="font-semibold">
                  Support <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" onClick={() => handleSort("confidence")} className="font-semibold">
                  Confidence <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" onClick={() => handleSort("lift")} className="font-semibold">
                  Lift <ArrowUpDown className="ml-1 h-3 w-3" />
                </Button>
              </TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayData.map((item) => (
              <TableRow key={item.id} className="hover:bg-muted/30 transition-colors">
                <TableCell className="font-medium">{formatProductName(item.antecedents)}</TableCell>
                <TableCell>
                  <span className="text-accent font-medium">{formatProductName(item.consequents)}</span>
                </TableCell>
                <TableCell>{(item.support * 100).toFixed(2)}%</TableCell>
                <TableCell>{(item.confidence * 100).toFixed(1)}%</TableCell>
                <TableCell>{getLiftBadge(item.lift)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleEditClick(item)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDeleteClick(item)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {displayData.length} of {filteredData.length} recommendations
        </p>
        {filteredData.length > 20 && (
          <Button variant="outline" size="sm" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show Less" : `Show All (${filteredData.length})`}
          </Button>
        )}
      </div>

      <EditRecordDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        record={selectedRecord}
        onSave={handleSave}
        type="cross-sell"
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
