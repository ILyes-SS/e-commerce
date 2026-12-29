"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import {
  createWilaya,
  deleteWilaya,
  updateWilaya,
} from "@/actions/admin/wilayas";
import DataTable from "@/components/admin/DataTable";
import {
  Field,
  FormDialog,
  number,
  RowActions,
  run,
  text,
} from "@/components/admin/form";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

type Wilaya = {
  id: string;
  name: string;
  price: number;
  _count: { orders: number };
};

export default function WilayaTab({ wilayas }: { wilayas: Wilaya[] }) {
  const [editing, setEditing] = useState<Wilaya | "new">();
  const wilaya = editing === "new" ? undefined : editing;
  return (
    <>
      <DataTable
        rows={wilayas}
        empty="No wilayas yet. Customers need one to order."
        searchText={(w) => w.name}
        toolbar={
          <Button className="h-10" onClick={() => setEditing("new")}>
            <Plus /> Add wilaya
          </Button>
        }
        columns={[
          { label: "Wilaya", cell: (w) => w.name },
          { label: "Delivery price", cell: (w) => formatPrice(w.price) },
          { label: "Orders", cell: (w) => w._count.orders },
        ]}
        actions={(w) => (
          <RowActions
            name={w.name}
            onEdit={() => setEditing(w)}
            onDelete={() => run(deleteWilaya(w.id), "Wilaya deleted")}
            blocked={w._count.orders > 0 && "It has orders"}
          />
        )}
      />
      {editing && (
        <FormDialog
          title={wilaya ? `Edit ${wilaya.name}` : "Add wilaya"}
          onClose={() => setEditing(undefined)}
          onSave={(form) => {
            const data = {
              name: text(form, "name"),
              price: number(form, "price") ?? 0,
            };
            return wilaya
              ? run(updateWilaya(wilaya.id, data), "Wilaya updated")
              : run(createWilaya(data), "Wilaya added");
          }}
        >
          <Field
            label="Name"
            name="name"
            required
            placeholder="Mostaganem"
            defaultValue={wilaya?.name}
          />
          <Field
            label="Delivery price (DA)"
            name="price"
            type="number"
            min="0"
            step="0.01"
            required
            defaultValue={wilaya?.price}
          />
        </FormDialog>
      )}
    </>
  );
}
