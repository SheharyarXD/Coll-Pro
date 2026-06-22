import * as React from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DotsHorizontalIcon,
} from "@radix-ui/react-icons";

import { cn } from "@/lib/utils";
import { ButtonProps, buttonVariants } from "@/components/ui/button";
import {useLanguage} from "@/contexts/LanguageContext.tsx";

const Pagination = ({ className, ...props }: React.ComponentProps<"nav">) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn("mx-auto flex justify-center", className)}
    {...props}
  />
);
Pagination.displayName = "Pagination";

const PaginationContent = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<"ul">
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn("flex flex-row items-center gap-1", className)}
    {...props}
  />
));
PaginationContent.displayName = "PaginationContent";

const PaginationItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<"li">
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("", className)} {...props} />
));
PaginationItem.displayName = "PaginationItem";

type PaginationLinkProps = {
  isActive?: boolean;
  disabled?: boolean; // Add disabled prop
} & Pick<ButtonProps, "size"> &
  React.ComponentProps<"a">;

const PaginationLink = ({
  className,
  isActive,
  size = "icon",
  disabled, // Destructure disabled prop
  ...props
}: PaginationLinkProps) => (
  <a
    aria-current={isActive ? "page" : undefined}
    className={cn(
      buttonVariants({
        variant: isActive ? "outline" : "ghost",
        size,
      }),
      className,
      "cursor-pointer",
      disabled && "pointer-events-none opacity-50", // Apply styles when disabled
    )}
    {...props}
    tabIndex={disabled ? -1 : undefined} // Make it not focusable when disabled
    aria-disabled={disabled} // ARIA attribute for accessibility
    href={disabled ? undefined : props.href} // Remove href when disabled
  />
);
PaginationLink.displayName = "PaginationLink";

const PaginationPrevious = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => {
  const { t } = useLanguage();
  return (
      <PaginationLink
          aria-label={t("label.go_to_previous_page")}
          size="default"
          className={cn("px-1  gap-1 pl-2.5", className)}
          {...props}
      >
        <ChevronLeftIcon className="h-4 w-4" />
        <span>{t("button.previous")}</span>
      </PaginationLink>
  )
};
PaginationPrevious.displayName = "PaginationPrevious";

const PaginationNext = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => {
  const { t } = useLanguage();
  return (
      <PaginationLink
          aria-label={t("label.go_to_next_page")}
          size="default"
          className={cn("px-1 gap-1 pr-2.5", className)}
          {...props}
      >
        <span>{t("button.next")}</span>
        <ChevronRightIcon className="h-4 w-4"/>
      </PaginationLink>
  )
};
PaginationNext.displayName = "PaginationNext";
const PaginationFirst = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => {
  const { t } = useLanguage();
  return (
      <PaginationLink
          aria-label={t("label.go_to_first_page")}
          size="default"
          className={cn("px-1 gap-1 pr-2.5", className)}
          {...props}
      >
        <ChevronLeftIcon className="h-4 w-4"/>
        <span>{t("button.first")}</span>
      </PaginationLink>
  )
};
PaginationFirst.displayName = "PaginationFirst";
const PaginationLast = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => {
  const { t } = useLanguage();
  return (
      <PaginationLink
          aria-label={t("label.go_to_last_page")}
          size="default"
          className={cn("px-1 gap-1 pr-2.5", className)}
          {...props}
      >
        <span>{t("button.last_1elrq")}</span>
        <ChevronRightIcon className="h-4 w-4"/>
      </PaginationLink>
  )
};
PaginationLast.displayName = "PaginationLast";
const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<"span">) => {
  const { t } = useLanguage();
  return (
      <span
          aria-hidden
          className={cn("flex h-9 w-9 items-center justify-center", className)}
          {...props}
      >
    <DotsHorizontalIcon className="h-4 w-4"/>
    <span className="sr-only">{t("label.more_pages")}</span>
  </span>
  )
};
PaginationEllipsis.displayName = "PaginationEllipsis";

// 🔥 Complete Pagination Component
type CompletePaginationProps = {
  currentPage: number;
  totalPages: number;
  paginate: (page: number) => void;
  total?: number;
  numLinks?: number;
  limit?: number;
};

const CompletePagination: React.FC<CompletePaginationProps> = ({
  currentPage,
  totalPages,
  paginate,
  total,
  numLinks = 2,
  limit,

}) => {
  const { t } = useLanguage();
  if (totalPages <= 1) return null;
  let start = currentPage - numLinks > 0 ? currentPage - (numLinks - 1) : 1;
  let end =
    currentPage + numLinks < totalPages ? currentPage + numLinks : totalPages;

  return (
      <>
        {total && limit &&
            <div className="text-sm text-muted-foreground">
              {t("label.show", {start: (((currentPage -1) * limit) + 1), end: (currentPage * limit), total: total || 0})}
            </div>
        }
        <Pagination>
          <PaginationContent>
            {currentPage > 1 && (
                <>
                  <PaginationItem>
                  <PaginationFirst
                        onClick={() => paginate(1)}
                        disabled={currentPage === 1}
                    />
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationPrevious
                        onClick={() => paginate(currentPage - 1)}
                        disabled={currentPage === 1}
                    />
                  </PaginationItem>
                </>
            )}

            {start > 1 && (
                <PaginationItem>
                  <PaginationEllipsis/>
                </PaginationItem>
            )}

            {Array.from({length: end - start + 1}, (_, i) => {
              const page = start + i;
              return (
                  <PaginationItem key={page}>
                    <PaginationLink
                        onClick={() => paginate(page)}
                        isActive={currentPage === page}
                        disabled={currentPage === page}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
              );
            })}

            {end < totalPages && (
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
            )}

            {currentPage < totalPages && (
                <>
                  <PaginationItem>
                    <PaginationNext
                        onClick={() => paginate(currentPage + 1)}
                        disabled={currentPage === totalPages}
                    />
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLast
                        onClick={() => paginate(totalPages)}
                        disabled={currentPage === totalPages}
                    />
                  </PaginationItem>
                </>
            )}
          </PaginationContent>
        </Pagination>
      </>
  );
};

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
  PaginationFirst,
  PaginationLast,
  CompletePagination,
};
