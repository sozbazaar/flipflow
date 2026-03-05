"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { ItemForm } from "@/components/ItemForm";
import { use } from "react";

export default function EditItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const item = useLiveQuery(() => db.items.get(id), [id]);

  if (item === undefined) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (item === null) {
    return <p className="text-center text-stone-400 mt-10">Item not found.</p>;
  }

  return <ItemForm existing={item} />;
}
