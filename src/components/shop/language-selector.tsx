"use client";

import Image from "next/image";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/lib/i18n/provider";
import { languages } from "@/lib/i18n/messages";

export function LanguageSelector() {
  const { language, setLanguage, t } = useI18n();
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          ref={triggerRef}
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("Change language")}
          title={t("Change language")}
        >
          <Image
            src={`/flags/${language}.svg`}
            width={24}
            height={16}
            alt=""
            aria-hidden="true"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-44"
        aria-label={t("Language")}
      >
        {languages.map((item) => (
          <DropdownMenuItem
            key={item.code}
            onSelect={async () => {
              await setLanguage(item.code);
              triggerRef.current?.focus();
            }}
            aria-current={language === item.code ? "true" : undefined}
          >
            <Image
              src={`/flags/${item.code}.svg`}
              width={24}
              height={16}
              alt=""
              aria-hidden="true"
            />
            <span lang={item.code}>{item.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
