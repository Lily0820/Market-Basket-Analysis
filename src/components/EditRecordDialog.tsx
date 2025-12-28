import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

/* =======================
   TYPES
======================= */

interface BaseRecord {
  id?: string;
  antecedents: string;
  consequents: string;
  support: number;
  confidence: number;
  lift: number;
}

interface PromotionFields {
  promo_type: string;
}

type RecordType = "cross-sell" | "bundle" | "co-locate" | "promotion";

interface EditRecordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record?: BaseRecord & Partial<PromotionFields>;
  onSave: (record: BaseRecord & Partial<PromotionFields>) => Promise<boolean>;
  type: RecordType;
  mode: "add" | "edit";
}

const promoTypes = ["Bundle", "Cross_Sell", "Upsell", "Seasonal", "Clearance"];

/* =======================
   COMPONENT
======================= */

export function EditRecordDialog({
  open,
  onOpenChange,
  record,
  onSave,
  type,
  mode,
}: EditRecordDialogProps) {
  const [formData, setFormData] = useState<BaseRecord & Partial<PromotionFields>>({
    antecedents: "",
    consequents: "",
    support: 0,
    confidence: 0,
    lift: 0,
    promo_type: "Bundle",
  });

  const [saving, setSaving] = useState(false);
  const [estimating, setEstimating] = useState(false);

  useEffect(() => {
    if (record && mode === "edit") {
      setFormData(record);
    } else {
      setFormData({
        antecedents: "",
        consequents: "",
        support: 0,
        confidence: 0,
        lift: 0,
        promo_type: "Bundle",
      });
    }
  }, [record, mode, open]);

  /* =======================
     AI METRIC ESTIMATION
  ======================= */

  const handleEstimateMetrics = async () => {
    if (!formData.antecedents.trim() || !formData.consequents.trim()) {
      toast.error("Please enter both products first");
      return;
    }

    setEstimating(true);

    try {
      const { data: existingData } = await supabase
        .from("cross_sell_recommendations")
        .select("antecedents, consequents, support, confidence, lift")
        .limit(20);

      const response = await supabase.functions.invoke("estimate-metrics", {
        body: {
          antecedent: formData.antecedents,
          consequent: formData.consequents,
          existingData: existingData || [],
        },
      });

      if (response.error) throw response.error;

      const metrics = response.data;

      setFormData((prev) => ({
        ...prev,
        support: metrics.support,
        confidence: metrics.confidence,
        lift: metrics.lift,
      }));

      toast.success("Metrics estimated using AI");
    } catch (err) {
      console.error(err);
      toast.error("Failed to estimate metrics");
    } finally {
      setEstimating(false);
    }
  };

  /* =======================
     🔥 FINAL FIX IS HERE
  ======================= */

  const handleSave = async () => {
    setSaving(true);

    const payload = { ...formData };

    // 🔥 REMOVE promo_type FOR NON-PROMOTION TABLES
    if (type !== "promotion") {
      delete (payload as any).promo_type;
    }

    const success = await onSave(payload);
    setSaving(false);

    if (success) {
      onOpenChange(false);
    }
  };

  /* =======================
     UI
  ======================= */

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "add" ? "Add" : "Edit"}{" "}
            {type === "cross-sell"
              ? "Cross-Sell Recommendation"
              : type === "bundle"
              ? "Bundle Suggestion"
              : type === "co-locate"
              ? "Co-Location Recommendation"
              : "Promotion"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div>
            <Label>If Customer Buys</Label>
            <Input
              value={formData.antecedents}
              onChange={(e) =>
                setFormData({ ...formData, antecedents: e.target.value })
              }
            />
          </div>

          <div>
            <Label>Recommend</Label>
            <Input
              value={formData.consequents}
              onChange={(e) =>
                setFormData({ ...formData, consequents: e.target.value })
              }
            />
          </div>

          {mode === "add" && (
            <Button
              variant="outline"
              onClick={handleEstimateMetrics}
              disabled={estimating}
            >
              Auto-Calculate
            </Button>
          )}

          <div className="grid grid-cols-3 gap-3">
            <Input
              type="number"
              value={formData.support}
              onChange={(e) =>
                setFormData({ ...formData, support: +e.target.value || 0 })
              }
            />
            <Input
              type="number"
              value={formData.confidence}
              onChange={(e) =>
                setFormData({ ...formData, confidence: +e.target.value || 0 })
              }
            />
            <Input
              type="number"
              value={formData.lift}
              onChange={(e) =>
                setFormData({ ...formData, lift: +e.target.value || 0 })
              }
            />
          </div>

          {type === "promotion" && (
            <div>
              <Label>Promotion Type</Label>
              <Select
                value={formData.promo_type}
                onValueChange={(v) =>
                  setFormData({ ...formData, promo_type: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {promoTypes.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
