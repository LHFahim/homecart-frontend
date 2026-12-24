import {
  HouseholdCartsPanel,
  type CartProgress,
} from "@/components/household-carts-panel";
import { HouseholdCreateForm } from "@/components/household-create-form";
import { HouseholdHeader } from "@/components/household-header";
import { HouseholdMembers } from "@/components/household-members";
import { FormError } from "@/components/ui/dialog";
import { getCartItems } from "@/lib/cart-items-api";
import { getCarts, type Cart } from "@/lib/carts-api";
import {
  getCurrentUserId,
  getHouseholds,
  type Household,
} from "@/lib/households-api";
import { toDisplayError } from "@/lib/utils";

// The API returns 20 per page unless asked for more.
const PAGE_SIZE = 100;
const CARTS_WITH_PROGRESS = 20;

/** Item counts for the newest carts. A cart that fails to load has no entry. */
async function getProgress(
  carts: Cart[],
): Promise<Record<string, CartProgress>> {
  const entries = await Promise.all(
    carts.slice(0, CARTS_WITH_PROGRESS).map(async ({ id }) => {
      try {
        const items = await getCartItems(id);
        const bought = items.filter((item) => item.isPurchased).length;

        return [[id, { bought, total: items.length }] as const];
      } catch {
        return [];
      }
    }),
  );

  return Object.fromEntries(entries.flat());
}

interface HouseholdsPageProps {
  searchParams: Promise<{ household?: string | string[] }>;
}

export default async function HouseholdsPage({
  searchParams,
}: HouseholdsPageProps) {
  const { household: requestedId } = await searchParams;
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

  let carts: Cart[] = [];
  let progress: Record<string, CartProgress> = {};
  let cartsError: string | null = null;

  try {
    carts = (
      await getCarts({ householdId: selected.id, pageSize: PAGE_SIZE })
    ).data;
    progress = await getProgress(carts);
  } catch (error: unknown) {
    cartsError =
      error instanceof Error ? error.message : "Unable to load carts.";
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
          carts={carts}
          progress={progress}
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
