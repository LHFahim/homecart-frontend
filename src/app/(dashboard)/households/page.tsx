import { HouseholdCartsPanel } from "@/components/household-carts-panel";
import { HouseholdCreateForm } from "@/components/household-create-form";
import { HouseholdHeader } from "@/components/household-header";
import { HouseholdMembers } from "@/components/household-members";
import { FormError } from "@/components/ui/dialog";
import { getCarts, type Cart } from "@/lib/carts-api";
import {
  getCurrentUserId,
  getHouseholds,
  type Household,
} from "@/lib/households-api";
import { toDisplayError } from "@/lib/utils";

// The API returns 20 per page unless asked for more.
const PAGE_SIZE = 100;

type CartsResult = { carts: Cart[]; error: string | null };

async function loadCarts(householdId?: string): Promise<CartsResult> {
  try {
    const { data } = await getCarts({ householdId, pageSize: PAGE_SIZE });

    return { carts: data, error: null };
  } catch (error: unknown) {
    return {
      carts: [],
      error: error instanceof Error ? error.message : "Unable to load carts.",
    };
  }
}

interface HouseholdsPageProps {
  searchParams: Promise<{ household?: string | string[] }>;
}

export default async function HouseholdsPage({
  searchParams,
}: HouseholdsPageProps) {
  const { household: requestedId } = await searchParams;
  // Load every cart alongside the households instead of waiting to know which
  // household is shown. The slow part is the round trip, not the extra rows.
  const allCarts = loadCarts();
  let households: Household[] = [];
  let currentUserId = "";

  try {
    households = (await getHouseholds({ pageSize: PAGE_SIZE })).data;
    currentUserId = (await getCurrentUserId()) ?? "";
  } catch (error: unknown) {
    return (
      <FormError
        message={
          error instanceof Error
            ? toDisplayError(error.message)
            : "Unable to load your households right now."
        }
      />
    );
  }

  const selected =
    households.find((household) => household.id === requestedId) ??
    households[0];

  if (!selected) {
    return (
      <div className="mx-auto mt-6 max-w-sm rounded-2xl border bg-card p-6 shadow-sm">
        <h1 className="text-xl font-semibold tracking-tight">
          Set up your household
        </h1>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">
          Carts belong to a household, so everyone at home sees the same ones.
          Joining someone else&apos;s? Ask them to add your email.
        </p>
        <HouseholdCreateForm />
      </div>
    );
  }

  let { carts, error: cartsError } = await allCarts;

  if (carts.length === PAGE_SIZE) {
    // Some carts may be missing, so ask for this household's alone.
    ({ carts, error: cartsError } = await loadCarts(selected.id));
  }

  return (
    <>
      <HouseholdHeader
        households={households.map(({ id, name }) => ({ id, name }))}
        selectedId={selected.id}
      />
      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_20rem]">
        <HouseholdCartsPanel
          key={`carts-${selected.id}`}
          householdId={selected.id}
          carts={carts.filter((cart) => cart.householdId === selected.id)}
          error={cartsError}
        />
        <HouseholdMembers
          key={`people-${selected.id}`}
          household={selected}
          currentUserId={currentUserId}
        />
      </div>
    </>
  );
}
