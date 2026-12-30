import React from "react";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/common/Reveal";

interface SectionHeaderProps {
  badge: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  align?: "center" | "left";
}

export function SectionHeader({
  badge,
  title,
  highlight,
  subtitle,
  actions,
  align = "center",
}: SectionHeaderProps) {
  const isCenter = align === "center";

  return (
    <Reveal className={`mb-12 ${isCenter ? "text-center max-w-2xl mx-auto" : "flex flex-col md:flex-row md:items-end justify-between gap-4"}`}>
      <div className={isCenter ? "flex flex-col items-center" : ""}>
        <Badge className="mb-4 tracking-wider uppercase text-[11px] font-semibold">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan animate-pulse" />
          {badge}
        </Badge>
        <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-display font-bold tracking-tight leading-[1.12]">
          {title}{" "}
          {highlight && <span className="gradient-text">{highlight}</span>}
        </h2>
        {subtitle && (
          <p className={`mt-4 text-base text-muted-foreground leading-relaxed ${isCenter ? "max-w-xl" : "max-w-2xl"}`}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className={`flex flex-wrap items-center gap-2.5 ${isCenter ? "justify-center mt-6" : ""}`}>
          {actions}
        </div>
      )}
    </Reveal>
  );
}
