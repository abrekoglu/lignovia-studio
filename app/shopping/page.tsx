import { AppShell } from "@/components/layout/app-shell";
import { ErrorBanner } from "@/components/layout/error-banner";
import { ShoppingListPanel } from "@/components/ops/shopping-list-panel";
import { listAggregatedShoppingMaterials } from "@/lib/db/shopping-list";
import { tr } from "@/lib/i18n/tr";

export default async function ShoppingPage() {
  const result = await listAggregatedShoppingMaterials();

  return (
    <AppShell title={tr.shoppingList} subtitle={tr.shoppingListSubtitle}>
      {result.error ? (
        <ErrorBanner message={`${tr.shoppingListLoadError}: ${result.error}`} />
      ) : (
        <ShoppingListPanel items={result.data ?? []} />
      )}
    </AppShell>
  );
}
