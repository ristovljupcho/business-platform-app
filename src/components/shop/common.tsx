"use client";
import { useI18n } from "@/lib/i18n/provider";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PackageOpen, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { Alert, AlertTitle, AlertDescription } from "@/components/reui/alert";
import { Badge } from "@/components/reui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type {
  ProductImageResponse,
  ProductResponse,
  OrderStatus,
} from "@/lib/api/types";
import { productPhoto } from "@/lib/shop/model";
import { localizedError } from "@/lib/i18n/errors";

export function ErrorState({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  const { t, language } = useI18n();

  return (
    <Alert variant="destructive" role="alert">
      <AlertTitle>{t("Something went wrong")}</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3">
        <p>{localizedError(error, language)}</p>
        <Button type="button" variant="outline" onClick={retry}>
          {t("Retry")}
        </Button>
      </AlertDescription>
    </Alert>
  );
}

export function EmptyState({
  title,
  description,
  action = "Explore collection",
  href = "/#collection",
  onAction,
}: {
  title: string;
  description?: string;
  action?: string | null;
  href?: string;
  onAction?: () => void;
}) {
  const { t } = useI18n();
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <PackageOpen aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{t(title)}</EmptyTitle>
        {description && <EmptyDescription>{t(description)}</EmptyDescription>}
      </EmptyHeader>
      {action && (
        <EmptyContent>
          {onAction ? (
            <Button type="button" onClick={onAction}>
              {t(action)}
            </Button>
          ) : (
            <Button asChild>
              <Link href={href}>{t(action)}</Link>
            </Button>
          )}
        </EmptyContent>
      )}
    </Empty>
  );
}

export function ProductPhoto({
  product,
  images,
  variantId,
  className,
  detail = false,
  sizes,
}: {
  product: ProductResponse;
  images: ProductImageResponse[];
  variantId?: number;
  className?: string;
  detail?: boolean;
  sizes?: string;
}) {
  const { t } = useI18n();

  const [failedSources, setFailedSources] = useState<string[]>([]);
  const photo = productPhoto(
    product,
    failedSources.length
      ? images.filter((image) => !failedSources.includes(image.url))
      : images,
    variantId,
  );
  const src = photo.src;
  const visible = src !== null && !failedSources.includes(src);
  return (
    <>
      <div className={cn("relative overflow-hidden bg-muted", className)}>
        {visible ? (
          <Image
            key={src}
            src={src}
            alt={
              photo.sample
                ? t("Sample photography for {name}", { name: t(product.name) })
                : t(photo.alt)
            }
            fill
            sizes={
              sizes ??
              "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
            }
            className={detail ? "object-contain" : "object-cover"}
            loading={detail ? "eager" : "lazy"}
            unoptimized={!src.startsWith("/") || src.startsWith("//")}
            onError={() => setFailedSources((failed) => [...failed, src])}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <PackageOpen
              className="size-12 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="sr-only">{t("No product image")}</span>
          </div>
        )}
      </div>
      {detail && visible && photo.sample && (
        <figcaption className="text-xs text-muted-foreground">
          {t("AI-generated sample image")}
        </figcaption>
      )}
    </>
  );
}

export function Quantity({
  value,
  max,
  label,
  onChange,
  disabled,
}: {
  value: number;
  max: number;
  label: string;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={t("Decrease {label}", { label: t(String(label)) })}
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus aria-hidden="true" />
      </Button>
      <output
        className="min-w-6 text-center text-sm tabular-nums"
        aria-label={t("{label} quantity", { label: t(String(label)) })}
      >
        {value}
      </output>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={t("Increase {label}", { label: t(String(label)) })}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  );
}

export function CatalogSkeleton() {
  const { t } = useI18n();

  return (
    <div
      role="status"
      aria-label={t("Loading collection")}
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {[0, 1, 2, 3].map((id) => (
        <div key={id} className="grid gap-3 rounded-lg border bg-card p-3">
          <Skeleton className="aspect-square w-full" />
          <div className="grid gap-1 px-1">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-5 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  const { t } = useI18n();

  return (
    <div
      role="status"
      aria-label={t("Loading details")}
      className="grid gap-8 md:grid-cols-2"
    >
      <Skeleton className="aspect-square w-full" />
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

const statusVariants = {
  PLACED: "primary-light",
  CONFIRMED: "warning-light",
  COMPLETED: "success-light",
  CANCELLED: "destructive-light",
} as const;
export function OrderBadge({ status }: { status: OrderStatus }) {
  const { t } = useI18n();
  return (
    <Badge variant={statusVariants[status]}>
      {t(status.charAt(0) + status.slice(1).toLowerCase())}
    </Badge>
  );
}
