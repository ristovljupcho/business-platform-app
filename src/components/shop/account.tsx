"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, MapPin } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Frame,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/components/reui/frame";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { BillingAddressRequestSchema } from "@/lib/api/schemas";
import type {
  BillingAddressRequest,
  BillingAddressResponse,
} from "@/lib/api/types";
import { useShopProfile, useShopSession } from "@/lib/auth/session";
import { localizedError } from "@/lib/i18n/errors";
import { useI18n } from "@/lib/i18n/provider";
import { EmptyState, ErrorState, OrderBadge } from "./common";

const sections = {
  orders: { href: "/account", label: "Order history", icon: ClipboardList },
  addresses: {
    href: "/account/addresses",
    label: "Billing addresses",
    icon: MapPin,
  },
} as const;

const addressFields = [
  { name: "fullName", label: "Full name", max: 200, required: true },
  { name: "addressLine1", label: "Address line 1", max: 300, required: true },
  { name: "addressLine2", label: "Address line 2", max: 300, required: false },
  { name: "city", label: "City", max: 100, required: true },
  { name: "postalCode", label: "Postal code", max: 20, required: true },
  {
    name: "country",
    label: "Country code",
    max: 2,
    required: true,
    pattern: "[A-Za-z]{2}",
  },
] as const;

export function AccountLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <div className="site-container flex max-w-4xl flex-col gap-6 py-8">
      <h1 className="text-3xl font-medium tracking-tight">{t("My account")}</h1>
      <div className="grid items-start gap-6 md:grid-cols-[12rem_minmax(0,1fr)]">
        <nav
          aria-label={t("Account navigation")}
          className="flex min-w-0 flex-wrap gap-2 md:flex-col"
        >
          {Object.values(sections).map(({ href, label, icon: Icon }) => (
            <Button
              key={href}
              asChild
              size="sm"
              variant="ghost"
              className="justify-start aria-[current=page]:bg-muted dark:aria-[current=page]:bg-muted/50"
            >
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
              >
                <Icon data-icon="inline-start" aria-hidden="true" />
                <span>{t(label)}</span>
              </Link>
            </Button>
          ))}
        </nav>
        {children}
      </div>
    </div>
  );
}

export function AccountSection({
  section,
}: {
  section: keyof typeof sections;
}) {
  const { t } = useI18n();
  const { signedIn } = useShopSession();
  const profile = useShopProfile();
  const Content = section === "orders" ? OrderHistory : SavedAddresses;

  return (
    <Frame spacing="default" className="min-w-0">
      <FrameHeader>
        <FrameTitle>
          <h2 className="tracking-tight">{t(sections[section].label)}</h2>
        </FrameTitle>
      </FrameHeader>
      <FramePanel>
        {profile.isError ? (
          <ErrorState
            error={profile.error}
            retry={() => void profile.refetch()}
          />
        ) : (
          <Content enabled={profile.isSuccess && signedIn} />
        )}
      </FramePanel>
    </Frame>
  );
}

function AccountSectionSkeleton() {
  const { t } = useI18n();

  return (
    <div
      role="status"
      aria-label={t("Loading details")}
      className="flex flex-col gap-2"
    >
      <Skeleton className="h-4 w-32 max-w-full" />
      <Skeleton className="h-4 w-56 max-w-full" />
      <Skeleton className="h-4 w-24 max-w-full" />
    </div>
  );
}

function OrderHistory({ enabled }: { enabled: boolean }) {
  const { money, locale } = useI18n();
  const { api } = useShopSession();
  const orders = useQuery({
    queryKey: ["account", "orders"],
    queryFn: api.customerOrders,
    enabled,
  });

  if (orders.isError) {
    return (
      <ErrorState error={orders.error} retry={() => void orders.refetch()} />
    );
  }
  if (orders.isPending) return <AccountSectionSkeleton />;
  if (orders.data.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        description="Orders placed while signed in will appear here."
      />
    );
  }

  return (
    <ul className="flex flex-col divide-y text-sm">
      {orders.data.map((order) => (
        <li
          key={order.id}
          className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <time dateTime={order.createdAt}>
              {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
                new Date(order.createdAt),
              )}
            </time>
            <OrderBadge status={order.status} />
          </div>
          <p className="wrap-anywhere text-xs text-muted-foreground">
            {order.orderNumber}
          </p>
          <ul className="flex flex-col gap-1">
            {order.items.map((item) => (
              <li key={item.id} className="wrap-anywhere">
                {item.quantity} × {item.productName}
              </li>
            ))}
          </ul>
          <p className="font-medium tabular-nums">
            {money(order.total, order.currency)}
          </p>
        </li>
      ))}
    </ul>
  );
}

function SavedAddresses({ enabled }: { enabled: boolean }) {
  const { t, language } = useI18n();
  const { api } = useShopSession();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<BillingAddressResponse | "new">();
  const [removingId, setRemovingId] = useState<number>();
  const [validation, setValidation] = useState<string>();
  const queryKey = ["account", "addresses"];
  const addresses = useQuery({
    queryKey,
    queryFn: api.billingAddresses.list,
    enabled,
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey });
  const save = useMutation({
    mutationFn: (address: BillingAddressRequest) =>
      editing && editing !== "new"
        ? api.billingAddresses.update(editing.id, {
            address,
            version: editing.version,
          })
        : api.billingAddresses.create(address),
    onSuccess: async () => {
      setEditing(undefined);
      await refresh();
    },
  });
  const remove = useMutation({
    mutationFn: api.billingAddresses.delete,
    onSuccess: () => {
      setRemovingId(undefined);
      return refresh();
    },
  });
  const busy = save.isPending || remove.isPending;

  function startEdit(address: BillingAddressResponse | "new") {
    save.reset();
    setEditing(address);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = BillingAddressRequestSchema.safeParse({
      ...form,
      country: String(form.country).trim().toUpperCase(),
      addressLine2: form.addressLine2 || null,
    });
    if (parsed.success) save.mutate(parsed.data);
    else {
      const field = String(parsed.error.issues[0]?.path[0]);
      event.currentTarget
        .querySelector<HTMLInputElement>(`[name="${field}"]`)
        ?.focus();
      setValidation(t("Enter a valid billing address."));
      return;
    }
    setValidation(undefined);
  }

  if (addresses.isError) {
    return (
      <ErrorState
        error={addresses.error}
        retry={() => void addresses.refetch()}
      />
    );
  }
  if (addresses.isPending) return <AccountSectionSkeleton />;
  if (addresses.data.length === 0 && !editing) {
    return (
      <EmptyState
        title="No saved addresses"
        description="Save a billing address to your account."
        action="Add address"
        onAction={() => startEdit("new")}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4 text-sm">
      {addresses.data.length > 0 && (
        <ul className="flex flex-col divide-y">
          {addresses.data.map((address) => (
            <li
              key={address.id}
              className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0"
            >
              <address className="min-w-0 wrap-anywhere not-italic">
                <strong className="font-semibold">{address.fullName}</strong>
                <br />
                {address.addressLine1}
                {address.addressLine2 && `, ${address.addressLine2}`}
                <br />
                {address.postalCode} {address.city}, {address.country}
              </address>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => startEdit(address)}
                >
                  {t("Edit")}
                </Button>
                <AlertDialog
                  open={removingId === address.id}
                  onOpenChange={(open) => {
                    if (remove.isPending) return;
                    remove.reset();
                    setRemovingId(open ? address.id : undefined);
                  }}
                >
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busy || Boolean(editing)}
                    >
                      {t("Remove")}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        {t("Remove billing address")}
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        {address.addressLine1}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    {remove.error && (
                      <p role="alert" className="text-sm">
                        {localizedError(remove.error, language)}
                      </p>
                    )}
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={remove.isPending}>
                        {t("Cancel")}
                      </AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        disabled={remove.isPending}
                        onClick={(event) => {
                          event.preventDefault();
                          remove.mutate(address.id);
                        }}
                      >
                        {t("Remove")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing ? (
        <form
          key={editing === "new" ? "new" : editing.id}
          onSubmit={submit}
          aria-label={t("Billing address")}
          className="flex flex-col gap-3"
        >
          <fieldset className="grid gap-4 sm:grid-cols-2" disabled={busy}>
            {addressFields.map(({ name, label, max, required, ...options }) => (
              <div key={name} className="flex flex-col gap-2">
                <Label htmlFor={`billing-${name}`}>{t(label)}</Label>
                <Input
                  id={`billing-${name}`}
                  name={name}
                  maxLength={max}
                  required={required}
                  defaultValue={editing === "new" ? "" : (editing[name] ?? "")}
                  {...options}
                />
              </div>
            ))}
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button type="submit" size="sm">
                {t("Save address")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditing(undefined);
                  save.reset();
                  setValidation(undefined);
                }}
              >
                {t("Cancel")}
              </Button>
            </div>
          </fieldset>
          {validation && <p role="alert">{validation}</p>}
          {save.error && (
            <p role="alert">{localizedError(save.error, language)}</p>
          )}
        </form>
      ) : (
        <Button
          type="button"
          size="sm"
          className="self-start"
          onClick={() => startEdit("new")}
          disabled={busy}
        >
          {t("Add address")}
        </Button>
      )}
    </div>
  );
}
