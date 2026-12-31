"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CartItem, CartItemPriority } from "@/lib/cart-items-api";
import {
  getChosenSection,
  guessSection,
  SHOP_SECTIONS,
} from "@/lib/shop-sections";

const SELECT_CLASS =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export interface CartItemFormValues {
  name: string;
  quantity: number;
  /** The chosen shop section, or empty to go by the name. */
  category: string;
  note: string;
  estimatedPrice: number | null;
  actualPrice: number | null;
  priority: CartItemPriority;
}

interface CartItemFormProps {
  item?: CartItem;
  defaultName: string;
  pending: boolean;
  error: string | null;
  onSubmit: (values: CartItemFormValues) => void;
}

function toPrice(value: FormDataEntryValue | null): number | null {
  const text = String(value ?? "").trim();

  return text === "" ? null : Number(text);
}

export function CartItemForm({
  item,
  defaultName,
  pending,
  error,
  onSubmit,
}: CartItemFormProps) {
  const [name, setName] = useState(item?.name ?? defaultName);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    onSubmit({
      name: name.trim(),
      quantity: Number(data.get("quantity")),
      category: String(data.get("category")),
      note: String(data.get("note")).trim(),
      estimatedPrice: toPrice(data.get("estimatedPrice")),
      actualPrice: toPrice(data.get("actualPrice")),
      priority: String(data.get("priority")) as CartItemPriority,
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <FormError message={error} />
      <div className="grid grid-cols-2 items-end gap-4">
        <div className="col-span-2 space-y-2">
          <Label htmlFor="item-name">Item</Label>
          <Input
            id="item-name"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="off"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="item-quantity">Quantity</Label>
          <Input
            id="item-quantity"
            name="quantity"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="any"
            defaultValue={item?.quantity ?? 1}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="item-priority">Priority</Label>
          <select
            id="item-priority"
            name="priority"
            defaultValue={item?.priority ?? "NORMAL"}
            className={SELECT_CLASS}
          >
            <option value="HIGH">High</option>
            <option value="NORMAL">Normal</option>
            <option value="LOW">Low</option>
          </select>
        </div>
        <div className="col-span-2 space-y-2">
          <Label htmlFor="item-section">Shop section</Label>
          <select
            id="item-section"
            name="category"
            defaultValue={getChosenSection(item?.category) ?? ""}
            className={SELECT_CLASS}
          >
            <option value="">
              {name.trim() ? `Automatic (${guessSection(name)})` : "Automatic"}
            </option>
            {SHOP_SECTIONS.map((section) => (
              <option key={section}>{section}</option>
            ))}
          </select>
        </div>
        <div className={item ? "space-y-2" : "col-span-2 space-y-2"}>
          <Label htmlFor="item-estimated-price">Estimated price each</Label>
          <Input
            id="item-estimated-price"
            name="estimatedPrice"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            defaultValue={item?.estimatedPrice ?? ""}
            placeholder="Optional"
          />
        </div>
        {item && (
          <div className="space-y-2">
            <Label htmlFor="item-actual-price">Price paid each</Label>
            <Input
              id="item-actual-price"
              name="actualPrice"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              defaultValue={item.actualPrice ?? ""}
              placeholder="Optional"
            />
          </div>
        )}
        <div className="col-span-2 space-y-2">
          <Label htmlFor="item-note">Note</Label>
          <Input
            id="item-note"
            name="note"
            defaultValue={item?.note ?? ""}
            placeholder="Brand, size or colour"
          />
        </div>
      </div>
      <Button type="submit" disabled={pending} className="mt-5 w-full">
        {pending ? "Saving..." : item ? "Save changes" : "Add item"}
      </Button>
    </form>
  );
}
