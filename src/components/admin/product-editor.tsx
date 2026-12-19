"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Info,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { saveProductAction } from "@/app/actions/admin";
import { cn } from "@/lib/cn";

export type EditorCategory = { id: string; name: string };

export type EditorImage = { url: string; alt: string };
export type EditorVariant = {
  id?: string;
  options: string[];
  sku: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  lowStockThreshold: string;
  imageUrl: string;
};
export type EditorOptionDraft = { name: string; valuesText: string };

export type ProductEditorInitial = {
  id?: string;
  name: string;
  slug: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  benefitsText: string;
  ingredients: string;
  howToUse: string;
  skinType: string;
  fragranceNotes: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  images: EditorImage[];
  options: EditorOptionDraft[];
  variants: EditorVariant[];
};

const MAX_IMAGES = 8;

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseOptionDrafts(drafts: EditorOptionDraft[]) {
  return drafts.map((draft) => ({
    name: draft.name.trim(),
    values: Array.from(
      new Set(
        draft.valuesText
          .split(/[\n,]+/)
          .map((value) => value.trim())
          .filter(Boolean),
      ),
    ),
  }));
}

function emptyVariant(options: string[]): EditorVariant {
  return {
    options,
    sku: "",
    price: "",
    compareAtPrice: "",
    stock: "0",
    lowStockThreshold: "5",
    imageUrl: "",
  };
}

function reconcileVariants(
  groups: { name: string; values: string[] }[],
  previous: EditorVariant[],
) {
  if (groups.length === 0) {
    return [previous.find((variant) => variant.options.length === 0) ?? emptyVariant([])];
  }
  if (groups.some((group) => group.values.length === 0)) return [];

  const previousByKey = new Map(
    previous.map((variant) => [variant.options.join("|||"), variant]),
  );
  let combinations: string[][] = [[]];
  for (const group of groups) {
    combinations = combinations.flatMap((combination) =>
      group.values.map((value) => [...combination, value]),
    );
  }
  return combinations.map((options) => {
    const existing = previousByKey.get(options.join("|||"));
    return existing ? { ...existing, options } : emptyVariant(options);
  });
}

export function ProductEditor({
  categories,
  initial,
  hasOrders,
}: {
  categories: EditorCategory[];
  initial: ProductEditorInitial;
  hasOrders: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const [shortDescription, setShortDescription] = useState(initial.shortDescription);
  const [description, setDescription] = useState(initial.description);
  const [benefitsText, setBenefitsText] = useState(initial.benefitsText);
  const [ingredients, setIngredients] = useState(initial.ingredients);
  const [howToUse, setHowToUse] = useState(initial.howToUse);
  const [skinType, setSkinType] = useState(initial.skinType);
  const [fragranceNotes, setFragranceNotes] = useState(initial.fragranceNotes);
  const [status, setStatus] = useState(initial.status);
  const [featured, setFeatured] = useState(initial.featured);
  const [images, setImages] = useState<EditorImage[]>(initial.images);
  const [options, setOptions] = useState<EditorOptionDraft[]>(initial.options);
  const [variants, setVariants] = useState<EditorVariant[]>(initial.variants);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (error) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [error]);

  const primaryImage = images[0] ?? null;
  const busy = saving || uploading;

  function applyOptionDrafts(nextDrafts: EditorOptionDraft[] = options) {
    if (hasOrders) return;
    const groups = parseOptionDrafts(nextDrafts);
    setVariants((current) => reconcileVariants(groups, current));
  }

  function updateOption(index: number, patch: Partial<EditorOptionDraft>) {
    setOptions((current) =>
      current.map((option, optionIndex) =>
        optionIndex === index ? { ...option, ...patch } : option,
      ),
    );
  }

  function addOptionGroup() {
    if (hasOrders || options.length >= 2) return;
    setOptions((current) => [...current, { name: "", valuesText: "" }]);
  }

  function removeOptionGroup(index: number) {
    if (hasOrders) return;
    const next = options.filter((_, optionIndex) => optionIndex !== index);
    setOptions(next);
    setVariants((current) => reconcileVariants(parseOptionDrafts(next), current));
  }

  function updateVariant(index: number, patch: Partial<EditorVariant>) {
    setVariants((current) =>
      current.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, ...patch } : variant,
      ),
    );
  }

  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function removeImage(url: string) {
    setImages((current) => current.filter((image) => image.url !== url));
    setVariants((current) =>
      current.map((variant) =>
        variant.imageUrl === url ? { ...variant, imageUrl: "" } : variant,
      ),
    );
  }

  async function handleImageUpload(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setError(null);
    setNotice(null);

    if (images.length >= MAX_IMAGES) {
      setError("You can add up to eight images per product. Remove one before uploading another.");
      return;
    }

    const room = MAX_IMAGES - images.length;
    const selected = files.slice(0, room);
    setUploading(true);
    const uploaded: EditorImage[] = [];
    let firstError: string | null = null;

    for (const file of selected) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        firstError ??= `${file.name} is not a supported image. Use JPG, PNG or WebP.`;
        continue;
      }
      if (file.size > 8 * 1024 * 1024) {
        firstError ??= `${file.name} is larger than 8 MB.`;
        continue;
      }
      try {
        const body = new FormData();
        body.set("file", file);
        const response = await fetch("/api/admin/upload", { method: "POST", body });
        const result = (await response.json().catch(() => null)) as
          | { url?: string; error?: string }
          | null;
        if (!response.ok || !result?.url) {
          firstError ??= result?.error ?? "That image could not be uploaded.";
          continue;
        }
        uploaded.push({
          url: result.url,
          alt: name.trim() ? `${name.trim()} — M.A.K product image` : "M.A.K product image",
        });
      } catch {
        firstError ??= "That image could not be uploaded. Check your connection and try again.";
      }
    }

    if (uploaded.length > 0) {
      setImages((current) => [...current, ...uploaded].slice(0, MAX_IMAGES));
      setNotice(
        uploaded.length === 1
          ? "Image uploaded. Add alt text below so the storefront stays accessible."
          : `${uploaded.length} images uploaded. Add alt text below.`,
      );
    }
    if (firstError) setError(firstError);
    setUploading(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setNotice(null);

    const groups = parseOptionDrafts(options);
    const nextVariants = hasOrders
      ? variants
      : reconcileVariants(groups, variants);

    if (!hasOrders) setVariants(nextVariants);

    if (nextVariants.length === 0) {
      setError("Add at least one value to your option group to generate variants.");
      return;
    }

    for (const [index, variant] of nextVariants.entries()) {
      const label = variant.options.join(" / ") || `Variant ${index + 1}`;
      const price = Number(variant.price);
      if (!Number.isFinite(price) || !Number.isInteger(price) || price < 1) {
        setError(`Enter a valid whole-shilling price for ${label}.`);
        return;
      }
      const stock = Number(variant.stock);
      if (!Number.isFinite(stock) || !Number.isInteger(stock) || stock < 0) {
        setError(`Enter a valid stock quantity for ${label}.`);
        return;
      }
      const threshold = Number(variant.lowStockThreshold);
      if (!Number.isFinite(threshold) || !Number.isInteger(threshold) || threshold < 0) {
        setError(`Enter a valid low-stock threshold for ${label}.`);
        return;
      }
      if (variant.compareAtPrice.trim() !== "") {
        const compareAt = Number(variant.compareAtPrice);
        if (!Number.isFinite(compareAt) || !Number.isInteger(compareAt) || compareAt <= price) {
          setError(`Compare-at price for ${label} must be higher than its selling price.`);
          return;
        }
      }
    }

    setSaving(true);
    try {
      const result = await saveProductAction({
        id: initial.id,
        name,
        slug,
        categoryId,
        shortDescription,
        description,
        benefits: benefitsText
          .split(/\r?\n/)
          .map((benefit) => benefit.trim())
          .filter(Boolean),
        ingredients,
        howToUse,
        skinType,
        fragranceNotes,
        status,
        featured,
        images: images.map((image) => ({
          url: image.url,
          alt: image.alt.trim() || (name.trim() ? `${name.trim()} — M.A.K product image` : "M.A.K product image"),
        })),
        optionGroups: groups,
        variants: nextVariants.map((variant) => ({
          id: variant.id,
          options: variant.options,
          sku: variant.sku,
          price: Number(variant.price),
          compareAtPrice:
            variant.compareAtPrice.trim() === ""
              ? ""
              : Number(variant.compareAtPrice),
          stock: Number(variant.stock),
          lowStockThreshold: Number(variant.lowStockThreshold),
          imageUrl: variant.imageUrl,
        })),
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      router.push("/admin/products?saved=1");
      router.refresh();
    } catch {
      setError("We could not save the product just now. Please check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  const variantGroups = useMemo(
    () =>
      variants.map((variant, index) => ({
        variant,
        index,
        label: variant.options.join(" / ") || "Default variant",
      })),
    [variants],
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[22px] border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm leading-6 text-rose-900"
        >
          <X className="mt-1 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}
      {notice ? (
        <div role="status" className="rounded-[22px] border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm leading-6 text-emerald-900">
          {notice}
        </div>
      ) : null}

      <section className="panel p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-plum-800 text-xs font-extrabold text-white">
            1
          </span>
          <div>
            <p className="eyebrow">Product details</p>
            <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
              The essentials
            </h2>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="product-name" className="field-label">
              Product name
            </label>
            <input
              id="product-name"
              name="name"
              value={name}
              onChange={(event) => {
                const value = event.target.value;
                setName(value);
                if (!slugTouched) setSlug(slugify(value));
              }}
              required
              maxLength={140}
              placeholder="e.g. Hibiscus Glow Body Oil"
              className="field-input"
              disabled={busy}
            />
          </div>

          <div>
            <label htmlFor="product-slug" className="field-label">
              Product URL slug
            </label>
            <input
              id="product-slug"
              name="slug"
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(slugify(event.target.value));
              }}
              required
              maxLength={160}
              placeholder="hibiscus-glow-body-oil"
              className="field-input font-mono text-xs"
              disabled={busy}
            />
            <p className="field-help">Lowercase letters, numbers and dashes only. Must be unique.</p>
          </div>

          <div>
            <label htmlFor="product-category" className="field-label">
              Category
            </label>
            <select
              id="product-category"
              name="categoryId"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              required
              className="field-select"
              disabled={busy}
            >
              <option value="" disabled>
                Choose a category
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="product-short" className="field-label">
              Short description
            </label>
            <input
              id="product-short"
              name="shortDescription"
              value={shortDescription}
              onChange={(event) => setShortDescription(event.target.value)}
              required
              maxLength={220}
              placeholder="One clear line that sells the feeling."
              className="field-input"
              disabled={busy}
            />
            <p className="field-help">Shown under the product name and on cards.</p>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="product-description" className="field-label">
              Full description
            </label>
            <textarea
              id="product-description"
              name="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
              maxLength={5000}
              rows={5}
              placeholder="Tell the story: what it is, how it feels, and why someone will love it."
              className="field-textarea"
              disabled={busy}
            />
          </div>

          <div>
            <label htmlFor="product-benefits" className="field-label">
              Key benefits
            </label>
            <textarea
              id="product-benefits"
              name="benefits"
              value={benefitsText}
              onChange={(event) => setBenefitsText(event.target.value)}
              rows={4}
              placeholder={"One benefit per line\nUp to 48-hour moisture\nNon-greasy finish"}
              className="field-textarea"
              disabled={busy}
            />
            <p className="field-help">One benefit per line. Up to eight.</p>
          </div>

          <div>
            <label htmlFor="product-status" className="field-label">
              Publishing status
            </label>
            <select
              id="product-status"
              name="status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ProductEditorInitial["status"])
              }
              className="field-select"
              disabled={busy}
            >
              <option value="DRAFT">Draft — not visible on the storefront</option>
              <option value="PUBLISHED">Published — visible and buyable</option>
              <option value="ARCHIVED">Archived — hidden, kept for history</option>
            </select>
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl bg-lilac-25 px-3.5 py-3">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
                className="mt-0.5 h-4 w-4"
                disabled={busy}
              />
              <span className="text-xs leading-5 text-muted">
                <span className="font-extrabold text-plum-950">Feature on the homepage</span>
                <br />
                Featured products appear in “The M.A.K edit”.
              </span>
            </label>
          </div>
        </div>
      </section>

      <section className="panel p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-plum-800 text-xs font-extrabold text-white">
              2
            </span>
            <div>
              <p className="eyebrow">Product imagery</p>
              <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
                Images that make it sing
              </h2>
            </div>
          </div>
          <span className="text-[11px] font-bold text-muted">
            {images.length} / {MAX_IMAGES} images
          </span>
        </div>

        <div className="mt-5">
          <input
            ref={fileInputRef}
            id="product-images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            onChange={(event) => void handleImageUpload(event.target.files)}
            disabled={busy || images.length >= MAX_IMAGES}
          />
          <label
            htmlFor="product-images"
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center rounded-[24px] border border-dashed px-5 py-8 text-center transition",
              busy || images.length >= MAX_IMAGES
                ? "cursor-not-allowed border-line bg-lilac-25 opacity-60"
                : "border-lilac-400 bg-lilac-25/70 hover:border-orchid-500 hover:bg-lilac-50",
            )}
          >
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin text-plum-600" />
            ) : (
              <Upload className="h-6 w-6 text-plum-600" />
            )}
            <p className="mt-3 text-sm font-extrabold text-plum-950">
              {uploading ? "Uploading your images…" : "Upload product images"}
            </p>
            <p className="mt-1 text-xs leading-5 text-muted">
              JPG, PNG or WebP · up to 8 MB each. The first image is the main product photo.
            </p>
          </label>
        </div>

        {images.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950">
            Add at least one product image before saving. {primaryImage ? null : "The storefront card and product gallery will use it."}
          </p>
        ) : (
          <ul className="mt-5 space-y-3">
            {images.map((image, index) => (
              <li
                key={image.url}
                className="flex flex-col gap-4 rounded-[22px] border border-line bg-white p-3.5 sm:flex-row sm:items-center"
              >
                <div className="relative h-[92px] w-[76px] shrink-0 overflow-hidden rounded-[16px] bg-lilac-100">
                  <Image
                    src={image.url}
                    alt={image.alt || "Product image"}
                    fill
                    sizes="76px"
                    className="object-cover"
                  />
                  {index === 0 ? (
                    <span className="absolute left-1.5 top-1.5 rounded-full bg-plum-900 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.08em] text-white">
                      Main
                    </span>
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <label htmlFor={`image-alt-${index}`} className="field-label">
                    Alt text {index === 0 ? "· main image" : ""}
                  </label>
                  <input
                    id={`image-alt-${index}`}
                    value={image.alt}
                    onChange={(event) =>
                      setImages((current) =>
                        current.map((item, imageIndex) =>
                          imageIndex === index ? { ...item, alt: event.target.value } : item,
                        ),
                      )
                    }
                    placeholder="Describe the image for people using screen readers"
                    className="field-input py-2.5 text-xs"
                    disabled={busy}
                  />
                </div>
                <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
                  <button
                    type="button"
                    aria-label={`Move image ${index + 1} up`}
                    disabled={index === 0 || busy}
                    onClick={() => moveImage(index, -1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-plum-800 transition hover:bg-lilac-100 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move image ${index + 1} down`}
                    disabled={index === images.length - 1 || busy}
                    onClick={() => moveImage(index, 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-plum-800 transition hover:bg-lilac-100 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove image ${index + 1}`}
                    disabled={busy}
                    onClick={() => removeImage(image.url)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-plum-800 text-xs font-extrabold text-white">
              3
            </span>
            <div>
              <p className="eyebrow">Options &amp; inventory</p>
              <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
                Sizes, scents &amp; stock
              </h2>
            </div>
          </div>
          {!hasOrders && options.length < 2 ? (
            <button type="button" onClick={addOptionGroup} className="btn-secondary btn-small" disabled={busy}>
              <Plus className="h-3.5 w-3.5" />
              Add option type
            </button>
          ) : null}
        </div>

        <p className="mt-4 text-xs leading-6 text-muted">
          Add up to two option types, such as Size and Scent. Each value on its own line
          (or separated by commas) creates a variant. Every combination gets its own
          price, stock, optional SKU and optional image.
        </p>

        {hasOrders ? (
          <p className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            This product already has orders. Option types and variants are locked to keep
            order history accurate; you can still update prices, stock, SKUs, images and
            product details.
          </p>
        ) : null}

        {options.length === 0 ? (
          <p className="mt-5 rounded-[22px] border border-dashed border-lilac-300 bg-lilac-25/60 px-4 py-4 text-xs leading-5 text-muted">
            No option types — this product has one default variant. Add Size, Scent or
            another option if customers should choose between versions.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {options.map((option, index) => (
              <div key={index} className="rounded-[22px] border border-line bg-lilac-25/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-extrabold uppercase tracking-[0.13em] text-plum-700">
                    Option type {index + 1}
                  </p>
                  {!hasOrders ? (
                    <button
                      type="button"
                      onClick={() => removeOptionGroup(index)}
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold text-rose-700 transition hover:bg-rose-50"
                      disabled={busy}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  ) : null}
                </div>
                <div className="mt-3 grid gap-4 sm:grid-cols-[0.72fr_1.28fr]">
                  <div>
                    <label htmlFor={`option-name-${index}`} className="field-label">
                      Option name
                    </label>
                    <input
                      id={`option-name-${index}`}
                      value={option.name}
                      onChange={(event) => updateOption(index, { name: event.target.value })}
                      onBlur={() => applyOptionDrafts()}
                      placeholder={index === 0 ? "e.g. Size" : "e.g. Scent"}
                      className="field-input"
                      disabled={hasOrders || busy}
                    />
                  </div>
                  <div>
                    <label htmlFor={`option-values-${index}`} className="field-label">
                      Values
                    </label>
                    <textarea
                      id={`option-values-${index}`}
                      value={option.valuesText}
                      onChange={(event) =>
                        updateOption(index, { valuesText: event.target.value })
                      }
                      onBlur={() => applyOptionDrafts()}
                      rows={3}
                      placeholder={"30 ml\n50 ml\n100 ml"}
                      className="field-textarea min-h-20"
                      disabled={hasOrders || busy}
                    />
                    <p className="field-help">
                      One value per line. Leave the field or press Tab to rebuild the
                      variants below.
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-extrabold text-plum-950">
              Variants <span className="font-semibold text-muted">({variants.length})</span>
            </h3>
            {options.length > 0 && !hasOrders ? (
              <button
                type="button"
                onClick={() => applyOptionDrafts()}
                className="text-[11px] font-extrabold text-plum-700 underline decoration-orchid-400 underline-offset-2"
                disabled={busy}
              >
                Rebuild combinations
              </button>
            ) : null}
          </div>

          {variantGroups.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-dashed border-lilac-300 px-4 py-4 text-xs leading-5 text-muted">
              Add at least one value to each option type, then leave the field to generate
              your variant combinations.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {variantGroups.map(({ variant, index, label }) => (
                <div key={variant.id ?? `${label}-${index}`} className="rounded-[22px] border border-line bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-plum-950">{label}</p>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted/65">
                      {variant.id ? "Existing variant" : "New variant"}
                    </p>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label htmlFor={`variant-price-${index}`} className="field-label">
                        Price (UGX)
                      </label>
                      <input
                        id={`variant-price-${index}`}
                        type="number"
                        inputMode="numeric"
                        min={1}
                        step={1}
                        value={variant.price}
                        onChange={(event) => updateVariant(index, { price: event.target.value })}
                        placeholder="e.g. 58000"
                        className="field-input"
                        disabled={busy}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor={`variant-compare-${index}`} className="field-label">
                        Compare-at <span className="normal-case tracking-normal text-muted/70">(optional)</span>
                      </label>
                      <input
                        id={`variant-compare-${index}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        value={variant.compareAtPrice}
                        onChange={(event) =>
                          updateVariant(index, { compareAtPrice: event.target.value })
                        }
                        placeholder="Higher than price"
                        className="field-input"
                        disabled={busy}
                      />
                    </div>
                    <div>
                      <label htmlFor={`variant-stock-${index}`} className="field-label">
                        Stock
                      </label>
                      <input
                        id={`variant-stock-${index}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        value={variant.stock}
                        onChange={(event) => updateVariant(index, { stock: event.target.value })}
                        className="field-input"
                        disabled={busy}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor={`variant-low-${index}`} className="field-label">
                        Low-stock alert at
                      </label>
                      <input
                        id={`variant-low-${index}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        value={variant.lowStockThreshold}
                        onChange={(event) =>
                          updateVariant(index, { lowStockThreshold: event.target.value })
                        }
                        className="field-input"
                        disabled={busy}
                      />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label htmlFor={`variant-sku-${index}`} className="field-label">
                        SKU <span className="normal-case tracking-normal text-muted/70">(optional)</span>
                      </label>
                      <input
                        id={`variant-sku-${index}`}
                        value={variant.sku}
                        onChange={(event) => updateVariant(index, { sku: event.target.value })}
                        placeholder="e.g. MAK-BC-01-01"
                        className="field-input font-mono text-xs"
                        disabled={busy}
                      />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-1">
                      <label htmlFor={`variant-image-${index}`} className="field-label">
                        Variant image
                      </label>
                      <select
                        id={`variant-image-${index}`}
                        value={variant.imageUrl}
                        onChange={(event) => updateVariant(index, { imageUrl: event.target.value })}
                        className="field-select"
                        disabled={busy || images.length === 0}
                      >
                        <option value="">Use product images</option>
                        {images.map((image, imageIndex) => (
                          <option key={image.url} value={image.url}>
                            Image {imageIndex + 1}{imageIndex === 0 ? " (main)" : ""}
                          </option>
                        ))}
                        {variant.imageUrl && !images.some((image) => image.url === variant.imageUrl) ? (
                          <option value={variant.imageUrl}>Current custom image</option>
                        ) : null}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="panel p-5 sm:p-7">
        <details className="group" open={Boolean(initial.ingredients || initial.howToUse || initial.skinType || initial.fragranceNotes)}>
          <summary className="flex list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-plum-800 text-xs font-extrabold text-white">
                4
              </span>
              <div>
                <p className="eyebrow">Beauty details — optional</p>
                <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
                  Ingredients, ritual &amp; notes
                </h2>
              </div>
            </div>
            <span className="text-xs font-bold text-plum-700 group-open:hidden">Open</span>
            <span className="hidden text-xs font-bold text-plum-700 group-open:inline">Close</span>
          </summary>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="product-skin-type" className="field-label">
                Skin type / made for
              </label>
              <input
                id="product-skin-type"
                value={skinType}
                onChange={(event) => setSkinType(event.target.value)}
                placeholder="e.g. Dry, normal and mature skin"
                className="field-input"
                disabled={busy}
              />
            </div>
            <div>
              <label htmlFor="product-fragrance-notes" className="field-label">
                Fragrance / scent notes
              </label>
              <input
                id="product-fragrance-notes"
                value={fragranceNotes}
                onChange={(event) => setFragranceNotes(event.target.value)}
                placeholder="e.g. Top: bergamot · Heart: jasmine · Base: amber"
                className="field-input"
                disabled={busy}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="product-ingredients" className="field-label">
                Ingredients
              </label>
              <textarea
                id="product-ingredients"
                value={ingredients}
                onChange={(event) => setIngredients(event.target.value)}
                rows={4}
                placeholder="List the full ingredient declaration"
                className="field-textarea"
                disabled={busy}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="product-how-to-use" className="field-label">
                How to use
              </label>
              <textarea
                id="product-how-to-use"
                value={howToUse}
                onChange={(event) => setHowToUse(event.target.value)}
                rows={3}
                placeholder="A simple, lovely instruction for the customer."
                className="field-textarea"
                disabled={busy}
              />
            </div>
          </div>
        </details>
      </section>

      <div className="sticky bottom-3 z-20 flex flex-col gap-3 rounded-[24px] border border-line bg-white/95 p-4 shadow-soft backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <Link href="/admin/products" className="btn-ghost order-2 justify-center text-xs sm:order-1">
          <ArrowLeft className="h-4 w-4" />
          Cancel
        </Link>
        <div className="flex items-center gap-3 order-1 sm:order-2">
          {saving ? (
            <span className="hidden text-xs font-semibold text-muted sm:inline">Saving your changes…</span>
          ) : null}
          <button type="submit" disabled={busy} className="btn-primary flex-1 py-3.5 sm:flex-none">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save product
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
