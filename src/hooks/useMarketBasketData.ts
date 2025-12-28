import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/* =======================
   TYPES
======================= */

export interface CrossSellRecord {
  id: string;
  antecedents: string;
  consequents: string;
  support: number;
  confidence: number;
  lift: number;
}

export interface BundleRecord {
  id: string;
  antecedents: string;
  consequents: string;
  support: number;
  confidence: number;
  lift: number;
}

export interface CoLocateRecord {
  id: string;
  antecedents: string;
  consequents: string;
  support: number;
  confidence: number;
  lift: number;
}

export interface PromotionRecord {
  id: string;
  antecedents: string;
  consequents: string;
  support: number;
  confidence: number;
  lift: number;
  promo_type: string;
}

/* =======================
   CROSS SELL
======================= */

export function useCrossSellData() {
  const [data, setData] = useState<CrossSellRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const { data, error } = await supabase
      .from("cross_sell_recommendations")
      .select("*")
      .order("lift", { ascending: false });

    if (error) {
      console.error(error);
      toast.error(error.message);
    } else {
      setData(data || []);
    }
    setLoading(false);
  };

  const addRecord = async (record: Omit<CrossSellRecord, "id">) => {
    const { error } = await supabase
      .from("cross_sell_recommendations")
      .insert([record]);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Record added");
    fetchData();
    return true;
  };

  const updateRecord = async (id: string, record: Partial<CrossSellRecord>) => {
    const { error } = await supabase
      .from("cross_sell_recommendations")
      .update(record)
      .eq("id", id);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Record updated");
    fetchData();
    return true;
  };

  const deleteRecord = async (id: string) => {
    const { error } = await supabase
      .from("cross_sell_recommendations")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Record deleted");
    fetchData();
    return true;
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, loading, addRecord, updateRecord, deleteRecord };
}

/* =======================
   BUNDLE
======================= */

export function useBundleData() {
  const [data, setData] = useState<BundleRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const { data, error } = await supabase
      .from("bundle_suggestions")
      .select("*")
      .order("lift", { ascending: false });

    if (error) {
      console.error(error);
      toast.error(error.message);
    } else {
      setData(data || []);
    }
    setLoading(false);
  };

  const addRecord = async (record: Omit<BundleRecord, "id">) => {
    const { error } = await supabase
      .from("bundle_suggestions")
      .insert([record]);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Bundle added");
    fetchData();
    return true;
  };

  const updateRecord = async (id: string, record: Partial<BundleRecord>) => {
    const { error } = await supabase
      .from("bundle_suggestions")
      .update(record)
      .eq("id", id);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Bundle updated");
    fetchData();
    return true;
  };

  const deleteRecord = async (id: string) => {
    const { error } = await supabase
      .from("bundle_suggestions")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Bundle deleted");
    fetchData();
    return true;
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, loading, addRecord, updateRecord, deleteRecord };
}

/* =======================
   CO-LOCATE
======================= */

export function useCoLocateData() {
  const [data, setData] = useState<CoLocateRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const { data, error } = await supabase
      .from("co_locate_recommendations")
      .select("*")
      .order("lift", { ascending: false });

    if (error) {
      console.error(error);
      toast.error(error.message);
    } else {
      setData(data || []);
    }
    setLoading(false);
  };

  const addRecord = async (record: Omit<CoLocateRecord, "id">) => {
    const { error } = await supabase
      .from("co_locate_recommendations")
      .insert([record]);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Record added");
    fetchData();
    return true;
  };

  const updateRecord = async (id: string, record: Partial<CoLocateRecord>) => {
    const { error } = await supabase
      .from("co_locate_recommendations")
      .update(record)
      .eq("id", id);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Record updated");
    fetchData();
    return true;
  };

  const deleteRecord = async (id: string) => {
    const { error } = await supabase
      .from("co_locate_recommendations")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Record deleted");
    fetchData();
    return true;
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, loading, addRecord, updateRecord, deleteRecord };
}

/* =======================
   PROMOTIONS (FIXED)
======================= */

export function usePromotionData() {
  const [data, setData] = useState<PromotionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const { data, error } = await supabase
      .from("store_layout_promotions")
      .select("*")
      .order("lift", { ascending: false });

    if (error) {
      console.error(error);
      toast.error(error.message);
    } else {
      setData(data || []);
    }
    setLoading(false);
  };

  const addRecord = async (
    record: Omit<PromotionRecord, "id" | "promo_type">
  ) => {
    const { error } = await supabase
      .from("store_layout_promotions")
      .insert([
        {
          ...record,
          promo_type: "Bundle",
        },
      ]);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Promotion added");
    fetchData();
    return true;
  };

  const updateRecord = async (
    id: string,
    record: Partial<PromotionRecord>
  ) => {
    const { error } = await supabase
      .from("store_layout_promotions")
      .update(record)
      .eq("id", id);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Promotion updated");
    fetchData();
    return true;
  };

  const deleteRecord = async (id: string) => {
    const { error } = await supabase
      .from("store_layout_promotions")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      toast.error(error.message);
      return false;
    }

    toast.success("Promotion deleted");
    fetchData();
    return true;
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, loading, addRecord, updateRecord, deleteRecord };
}
