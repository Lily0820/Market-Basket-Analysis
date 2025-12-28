import { useState } from "react";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { MetricCard } from "@/components/MetricCard";
import { CrossSellTable } from "@/components/CrossSellTable";
import { BundleCards } from "@/components/BundleCards";
import { CoLocationMap } from "@/components/CoLocationMap";
import { PromotionList } from "@/components/PromotionList";
import { LiftChart } from "@/components/LiftChart";
import {
  useCrossSellData,
  useBundleData,
  useCoLocateData,
  usePromotionData,
} from "@/hooks/useMarketBasketData";
import { 
  ShoppingCart, 
  Package, 
  TrendingUp,
  Percent,
  Menu,
  X,
  MapPin
} from "lucide-react";
import { Button } from "@/components/ui/button";

const Index = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    data: crossSell,
    loading: csLoading,
    addRecord: addCrossSell,
    updateRecord: updateCrossSell,
    deleteRecord: deleteCrossSell,
  } = useCrossSellData();

  const {
    data: bundles,
    loading: bundleLoading,
    addRecord: addBundle,
    updateRecord: updateBundle,
    deleteRecord: deleteBundle,
  } = useBundleData();

  const {
    data: coLocate,
    loading: clLoading,
    addRecord: addCoLocate,
    updateRecord: updateCoLocate,
    deleteRecord: deleteCoLocate,
  } = useCoLocateData();

  const {
    data: promotions,
    loading: promoLoading,
    addRecord: addPromotion,
    updateRecord: updatePromotion,
    deleteRecord: deletePromotion,
  } = usePromotionData();

  const loading = csLoading || bundleLoading || clLoading || promoLoading;

  const avgLift = crossSell.length > 0
    ? (crossSell.reduce((sum, r) => sum + r.lift, 0) / crossSell.length).toFixed(2)
    : "0";

  const highConfidenceRules = crossSell.filter((r) => r.confidence > 0.4).length;

  // Calculate co-locate score for overview
  const getCoLocateScore = (item: { support: number; lift: number; confidence: number }) => {
    return item.support * item.lift * item.confidence;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 mx-auto rounded-full border-4 border-accent border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Loading analysis data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-sidebar border-b border-sidebar-border h-14 flex items-center px-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-sidebar-foreground"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
        <span className="ml-3 font-semibold text-sidebar-foreground">Market Basket Analytics</span>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-foreground/50"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        lg:block fixed lg:relative z-50 lg:z-auto
        ${sidebarOpen ? 'block' : 'hidden'}
      `}>
        <DashboardSidebar activeTab={activeTab} onTabChange={(tab) => {
          setActiveTab(tab);
          setSidebarOpen(false);
        }} />
      </div>

      {/* Main content */}
      <main className="lg:ml-64 min-h-screen pt-14 lg:pt-0">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          {/* Page header */}
          <header className="mb-8 animate-fade-in">
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
              {activeTab === "overview" && "Dashboard Overview"}
              {activeTab === "cross-sell" && "Cross-Sell Recommendations"}
              {activeTab === "bundles" && "Bundle Suggestions"}
              {activeTab === "co-locate" && "Store Layout Optimization"}
              {activeTab === "promotions" && "Promotion Strategies"}
            </h1>
            <p className="mt-1 text-muted-foreground">
              {activeTab === "overview" && "Key insights from market basket analysis"}
              {activeTab === "cross-sell" && "Products frequently purchased together - Add, edit, or delete recommendations"}
              {activeTab === "bundles" && "Recommended product bundles for higher sales - Manage your bundle suggestions"}
              {activeTab === "co-locate" && "Optimal product placement recommendations - Customize store layout"}
              {activeTab === "promotions" && "Targeted discount strategies based on associations - Manage promotions"}
            </p>
          </header>

          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              {/* Metrics */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                  title="Cross-Sell Rules"
                  value={crossSell.length}
                  subtitle="Association rules found"
                  icon={<ShoppingCart className="h-5 w-5" />}
                  delay={0}
                />
                <MetricCard
                  title="Bundle Options"
                  value={bundles.length}
                  subtitle="Product bundles available"
                  icon={<Package className="h-5 w-5" />}
                  delay={100}
                />
                <MetricCard
                  title="Average Lift"
                  value={`${avgLift}x`}
                  subtitle="Across all rules"
                  trend="up"
                  icon={<TrendingUp className="h-5 w-5" />}
                  delay={200}
                />
                <MetricCard
                  title="High Confidence"
                  value={highConfidenceRules}
                  subtitle="Rules with >40% confidence"
                  icon={<Percent className="h-5 w-5" />}
                  delay={300}
                />
              </div>

              {/* Charts and insights */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border bg-card p-6 animate-slide-up" style={{ animationDelay: "200ms" }}>
                  <h3 className="mb-4 font-semibold">Top Product Associations by Lift</h3>
                  <LiftChart data={crossSell} />
                </div>

                <div className="rounded-xl border bg-card p-6 animate-slide-up" style={{ animationDelay: "300ms" }}>
                  <h3 className="mb-4 font-semibold">Top Co-Location Opportunities</h3>
                  <div className="space-y-3">
                    {coLocate.slice(0, 5).map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-success" />
                          <span className="text-sm font-medium truncate max-w-[200px]">
                            {item.antecedents.split(' - ')[1] || item.antecedents}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-accent">
                          {(getCoLocateScore(item) * 100).toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick insights */}
              <div className="rounded-xl border bg-card p-6 animate-slide-up" style={{ animationDelay: "400ms" }}>
                <h3 className="mb-4 font-semibold">Top Bundle Recommendations</h3>
                <BundleCards data={bundles.slice(0, 3)} showActions={false} />
              </div>
            </div>
          )}

          {/* Cross-Sell Tab */}
          {activeTab === "cross-sell" && (
            <div className="space-y-6">
              <div className="rounded-xl border bg-card p-6 animate-slide-up">
                <h3 className="mb-4 font-semibold">All Cross-Sell Recommendations</h3>
                <CrossSellTable
                  data={crossSell}
                  onAdd={addCrossSell}
                  onUpdate={updateCrossSell}
                  onDelete={deleteCrossSell}
                />
              </div>
            </div>
          )}

          {/* Bundles Tab */}
          {activeTab === "bundles" && (
            <div className="space-y-6 animate-fade-in">
              <BundleCards
                data={bundles}
                onAdd={addBundle}
                onUpdate={updateBundle}
                onDelete={deleteBundle}
              />
            </div>
          )}

          {/* Co-Location Tab */}
          {activeTab === "co-locate" && (
            <div className="space-y-6">
              <div className="rounded-xl border bg-card p-6 animate-slide-up">
                <h3 className="mb-4 font-semibold">Store Layout Recommendations</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Place these products near each other to increase basket sizes
                </p>
                <CoLocationMap
                  data={coLocate}
                  onAdd={addCoLocate}
                  onUpdate={updateCoLocate}
                  onDelete={deleteCoLocate}
                />
              </div>
            </div>
          )}

          {/* Promotions Tab */}
          {activeTab === "promotions" && (
            <div className="space-y-6">
              <div className="rounded-xl border bg-card p-6 animate-slide-up">
                <h3 className="mb-4 font-semibold">Suggested Promotions</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Discount the consequent product when customers buy the antecedent
                </p>
                <PromotionList
                  data={promotions}
                  onAdd={addPromotion}
                  onUpdate={updatePromotion}
                  onDelete={deletePromotion}
                />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
