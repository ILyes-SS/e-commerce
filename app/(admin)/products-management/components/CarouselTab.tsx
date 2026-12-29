"use client";
import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import {
  createCarouselSlide,
  deleteCarouselSlide,
  reorderCarouselSlides,
  updateCarouselSlide,
} from "@/actions/admin/carousel";
import DataTable from "@/components/admin/DataTable";
import {
  Field,
  FormDialog,
  ImageField,
  optional,
  RowActions,
  run,
  text,
} from "@/components/admin/form";
import { Thumb } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";

type Slide = {
  id: string;
  imageUrl: string;
  title: string | null;
  linkUrl: string | null;
  sortOrder: number;
};

export default function CarouselTab({ slides }: { slides: Slide[] }) {
  const [editing, setEditing] = useState<Slide | "new">();
  const [moving, startMove] = useTransition();
  const slide = editing === "new" ? undefined : editing;

  function move(index: number, step: 1 | -1) {
    const ids = slides.map((s) => s.id);
    [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
    startMove(
      async () => void (await run(reorderCarouselSlides(ids), "Order saved"))
    );
  }

  return (
    <>
      <DataTable
        rows={slides}
        empty="No slides yet. Add one for the top of the home page."
        toolbar={
          <Button className="h-10" onClick={() => setEditing("new")}>
            <Plus /> Add slide
          </Button>
        }
        columns={[
          {
            label: "Slide",
            cell: (s) => (
              <span className="flex items-center gap-3">
                <Thumb src={s.imageUrl} className="h-14 w-24" />
                {s.title ?? "No title"}
              </span>
            ),
          },
          {
            label: "Link",
            cell: (s) => (
              <span className="break-all">{s.linkUrl ?? "–"}</span>
            ),
          },
          {
            label: "Position",
            cell: (s) => {
              const index = slides.indexOf(s);
              return (
                <span className="flex items-center gap-1">
                  {index + 1}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="max-md:size-11"
                    aria-label="Move up"
                    disabled={moving || index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="max-md:size-11"
                    aria-label="Move down"
                    disabled={moving || index === slides.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown />
                  </Button>
                </span>
              );
            },
          },
        ]}
        actions={(s) => (
          <RowActions
            name={s.title ?? "this slide"}
            onEdit={() => setEditing(s)}
            onDelete={() => run(deleteCarouselSlide(s.id), "Slide deleted")}
          />
        )}
      />
      {editing && (
        <FormDialog
          title={slide ? "Edit slide" : "Add slide"}
          onClose={() => setEditing(undefined)}
          onSave={(form) => {
            const data = {
              imageUrl: text(form, "imageUrl"),
              title: optional(form, "title"),
              linkUrl: optional(form, "linkUrl"),
              sortOrder:
                slide?.sortOrder ?? (slides.at(-1)?.sortOrder ?? -1) + 1,
            };
            return slide
              ? run(updateCarouselSlide(slide.id, data), "Slide updated")
              : run(createCarouselSlide(data), "Slide added");
          }}
        >
          <ImageField
            label="Photo link"
            name="imageUrl"
            required
            defaultValue={slide?.imageUrl}
          />
          <Field label="Title" name="title" defaultValue={slide?.title ?? ""} />
          <Field
            label="Opens"
            name="linkUrl"
            placeholder="/category/shoes"
            defaultValue={slide?.linkUrl ?? ""}
          />
        </FormDialog>
      )}
    </>
  );
}
