import type { ReactNode } from "react";
import { PageContainer, PageHeader, PageTitle, Paragraph } from "@/components";

interface TablePageLayoutProps {
  actions?: ReactNode;
  children: ReactNode;
  subtitle?: string;
  title: string;
}

export function TablePageLayout({
  actions,
  children,
  subtitle,
  title,
}: TablePageLayoutProps) {
  return (
    <PageContainer variant="dashboard">
      <PageHeader
        variant="dashboard"
        className="flex items-start justify-between gap-4"
      >
        <div>
          <PageTitle variant="dashboard">{title}</PageTitle>
          {subtitle ? (
            <Paragraph muted className="mt-2 leading-normal md:text-base">
              {subtitle}
            </Paragraph>
          ) : null}
        </div>
        {actions}
      </PageHeader>
      {children}
    </PageContainer>
  );
}
