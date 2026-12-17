"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LayoutGrid, List, ListFilter, Search } from "lucide-react";
import { useCatalog } from "@/lib/shop/queries";
import { availableVariants, matchesFilters } from "@/lib/shop/model";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createFilterQuery } from "@/components/reui/filters/filters-query";
import type { FilterField } from "@/components/reui/filters/filters-types";
import { Badge } from "@/components/reui/badge";
import { LocalizedFilters } from "./localized-filters";
import {
  CatalogSkeleton,
  EmptyState,
  ErrorState,
  ProductPhoto,
} from "./common";

export function Catalog() {
  const { t, money, number } = useI18n();
  const catalog = useCatalog();
  const [query, setQuery] = useState(() => createFilterQuery());
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [view, setView] = useState<"grid" | "list">("grid");
  const searchInput = useRef<HTMLInputElement>(null);
  const data = catalog.data;
  const categories = data?.categories ?? [];
  const images = data?.images ?? [];
  const searchTerm = search.trim().toLowerCase();
  const hasFilters =
    categoryId !== null || search !== "" || query.rules.length > 0;
  const listView = view === "list";
  const fields: FilterField[] = [
    {
      id: "categoryId",
      label: "Category",
      type: "select",
      options: categories.map((category) => ({
        value: String(category.id),
        label: category.name,
      })),
      operators: [
        { value: "is", label: "is" },
        { value: "is_not", label: "is not" },
      ],
    },
    {
      id: "name",
      label: "Product name",
      type: "text",
      operators: [
        { value: "contains", label: "contains" },
        { value: "not_contains", label: "does not contain" },
      ],
    },
    {
      id: "price",
      label: "Price",
      type: "number",
      operators: [
        { value: "greater_than", label: "is above" },
        { value: "less_than", label: "is below" },
      ],
    },
  ];

  const products =
    data?.products
      .filter(
        (product) =>
          product.status === "ACTIVE" &&
          (categoryId === null || product.categoryId === categoryId) &&
          t(product.name).toLowerCase().includes(searchTerm),
      )
      .map((product) => {
        const variants = availableVariants(product, data.variants);
        return {
          product,
          variants,
          price: variants.length
            ? Math.min(...variants.map((variant) => variant.price))
            : null,
        };
      })
      .filter(({ product, price }) =>
        matchesFilters(query, {
          categoryId: product.categoryId,
          name: t(product.name),
          price,
        }),
      ) ?? [];
  products.sort((a, b) =>
    sort === "price-low"
      ? (a.price ?? Infinity) - (b.price ?? Infinity)
      : sort === "price-high"
        ? (b.price ?? -1) - (a.price ?? -1)
        : a.product.id - b.product.id,
  );

  function resetFilters() {
    setQuery(createFilterQuery());
    setCategoryId(null);
    setSearch("");
    searchInput.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <section className="bg-secondary/40" aria-labelledby="hero-title">
        <div className="site-container grid min-w-0 items-center gap-8 py-10 md:grid-cols-[1fr_1.15fr] md:py-14">
          <div className="flex min-w-0 flex-col items-start gap-6">
            <h1 id="hero-title" className="campaign-heading max-w-[12ch]">
              {t("Handmade jewellery")}
            </h1>
            <Button asChild size="lg">
              <Link href="#collection">{t("Shop the collection")}</Link>
            </Button>
          </div>
          <div className="relative aspect-[6/5] overflow-hidden rounded-xl">
            <Image
              src="/images/jewellery-hero.png"
              alt={t(
                "Sample handmade olive and stone bracelet on natural linen",
              )}
              fill
              fetchPriority="high"
              sizes="(max-width: 767px) calc(100vw - 2.5rem), 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
      <section
        id="collection"
        className="site-container flex flex-col gap-6 py-12 md:py-16"
        aria-labelledby="collection-title"
      >
        <h2 id="collection-title" className="page-heading">
          {t("The collection")}
        </h2>
        {data && (
          <>
            <div className="flex flex-col gap-3 border-y py-4">
              <div
                role="group"
                aria-label={t("Shop by category")}
                className="flex flex-wrap gap-2"
              >
                {[{ id: null, name: "All pieces" }, ...categories].map(
                  (category) => (
                    <Button
                      key={category.id ?? "all"}
                      type="button"
                      className="max-w-full"
                      variant={
                        categoryId === category.id ? "secondary" : "outline"
                      }
                      aria-pressed={categoryId === category.id}
                      onClick={() => setCategoryId(category.id)}
                    >
                      <span className="truncate">{t(category.name)}</span>
                    </Button>
                  ),
                )}
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <div className="relative w-full sm:w-52">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    ref={searchInput}
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    aria-label={t("Search products")}
                    placeholder={t("Search products")}
                    className="ps-8"
                  />
                </div>
                <LocalizedFilters
                  fields={fields}
                  query={query}
                  onQueryChange={setQuery}
                  className="min-w-0"
                  trigger={
                    <Button type="button" variant="outline">
                      <ListFilter data-icon="inline-start" aria-hidden="true" />
                      <span>{t("Filters")}</span>
                    </Button>
                  }
                />
                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger aria-label={t("Sort collection")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">{t("Featured")}</SelectItem>
                    <SelectItem value="price-low">
                      {t("Price: low to high")}
                    </SelectItem>
                    <SelectItem value="price-high">
                      {t("Price: high to low")}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <ButtonGroup
                  className="ms-auto"
                  aria-label={t("Collection view")}
                >
                  <Button
                    type="button"
                    variant={listView ? "outline" : "secondary"}
                    aria-pressed={!listView}
                    onClick={() => setView("grid")}
                  >
                    <LayoutGrid data-icon="inline-start" aria-hidden="true" />
                    <span>{t("Grid")}</span>
                  </Button>
                  <Button
                    type="button"
                    variant={listView ? "secondary" : "outline"}
                    aria-pressed={listView}
                    onClick={() => setView("list")}
                  >
                    <List data-icon="inline-start" aria-hidden="true" />
                    <span>{t("List")}</span>
                  </Button>
                </ButtonGroup>
              </div>
            </div>
            <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
              <p
                className="text-sm tabular-nums text-muted-foreground"
                aria-live="polite"
              >
                {number(products.length)}{" "}
                {products.length === 1 ? t("piece") : t("pieces")}
              </p>
              {hasFilters && products.length > 0 && (
                <Button type="button" variant="ghost" onClick={resetFilters}>
                  {t("Reset filters")}
                </Button>
              )}
            </div>
          </>
        )}
        {catalog.isPending ? (
          <CatalogSkeleton />
        ) : catalog.error ? (
          <ErrorState error={catalog.error} retry={() => catalog.refetch()} />
        ) : products.length === 0 ? (
          <EmptyState
            title={
              hasFilters ? "No matching products" : "Nothing here just yet"
            }
            action={hasFilters ? "Reset filters" : null}
            onAction={resetFilters}
          />
        ) : (
          <ul
            className={cn(
              "grid min-w-0",
              listView
                ? "gap-2"
                : "gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
            )}
          >
            {products.map(({ product, variants, price }) => (
              <li key={product.id}>
                <Link
                  href={`/products/${product.slug}`}
                  aria-label={t(product.name)}
                  className={cn(
                    "grid h-full min-w-0 gap-3 rounded-lg border bg-card p-3 outline-offset-4 transition-colors hover:border-primary/50 motion-reduce:transition-none",
                    listView &&
                      "grid-cols-[5rem_minmax(0,1fr)] items-center sm:grid-cols-[7rem_minmax(0,1fr)]",
                  )}
                >
                  <ProductPhoto
                    product={product}
                    images={images}
                    className="aspect-square rounded-md"
                    sizes={
                      listView ? "(max-width: 639px) 80px, 112px" : undefined
                    }
                  />
                  <div className="flex flex-col items-start gap-1 px-1">
                    <h3 className="text-lg leading-snug font-medium break-words [overflow-wrap:anywhere]">
                      {t(product.name)}
                    </h3>
                    <p className="text-sm tabular-nums text-muted-foreground">
                      {price === null ? t("Coming soon") : money(price)}
                    </p>
                    {variants.length > 0 &&
                      variants.every(
                        (variant) => variant.stockQuantity === 0,
                      ) && (
                        <Badge variant="warning-light">
                          {t("Out of stock")}
                        </Badge>
                      )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section
        id="our-way"
        className="border-y bg-secondary"
        aria-labelledby="approach-title"
      >
        <div className="site-container grid items-center gap-8 py-12 md:grid-cols-2 md:py-16 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
            <Image
              src="/images/jewellery-pearl.png"
              alt={t("Sample pearl bracelet on linen")}
              fill
              sizes="(max-width: 767px) calc(100vw - 2.5rem), 50vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col items-start gap-3">
            <h2 id="approach-title" className="page-heading">
              {t("Our story")}
            </h2>
            <p className="max-w-sm leading-relaxed text-muted-foreground">
              {t(
                "Simple forms and earthy colours, made to wear every day or give to someone close.",
              )}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
