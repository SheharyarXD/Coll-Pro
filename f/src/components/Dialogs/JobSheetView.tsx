import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/contexts/LanguageContext";
import { HardCollectionCase } from "@/types/hardCollection";
import { formatCurrency } from "@/utils/hardCollectionUtils";
import {
  AlertTriangle,
  Calendar,
  DollarSign,
  MapPin,
  Package,
  Phone,
  User,
} from "lucide-react";
import React from "react";

interface JobSheetViewProps {
  caseData: HardCollectionCase;
}

/**
 * Job Sheet View Component - Simplified Version
 *
 * Displays a simplified job sheet with essential information from case data
 */
export const JobSheetView: React.FC<JobSheetViewProps> = ({ caseData }) => {
  const { t, language } = useLanguage();

  const locale = (() => {
    if (!language) return "en-US";
    if (language.startsWith("uz")) return "uz-UZ";
    if (language.startsWith("ru")) return "ru-RU";
    return "en-US";
  })();

  const currentDate = new Date().toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // status can be a string (old enum) or an object { id, code, description, color }
  const statusLabel: string =
    typeof caseData.status === "string"
      ? caseData.status
      : caseData.status?.code ?? caseData.status?.description ?? "";

  const labels = {
    sheetTitle: t("label.sheet_title") || "Job Sheet",
    dept: t("label.department") || "Collections Department",
    debtorInfo: t("label.debtor_info") || "Debtor information",
    fio: t("label.placeholder_full_name") || "Name",
    phone: t("label.phone") || "Phone",
    address: t("label.address") || "Address",
    debtInfo: t("label.debt_info") || "Debt information",
    account: t("label.account") || "Account number",
    currentDebt: t("label.hard_collection_job_sheet_current_debt") || "Current balance",
    delay: t("label.delay") || "Days past due",
    priority: t("label.priority") || "Priority",
    status: t("label.status") || "Status",
    assigned: t("label.assigned") || "Assigned",
    products: t("label.hard_collection_job_sheet_products") || "Products",
    total: t("label.total") || "Total",
    nextAction: t("label.next_action") || "Next action",
    nextActionDate: t("label.hard_collection_job_sheet_next_action_date") || "Date",
    notes: t("label.notes") || "Notes",
    collector: t("label.collector") || "Collector",
    manager: t("label.manager") || "Manager",
  };

  return (
    <div className="bg-background text-foreground p-8 space-y-6">
      {/* Header */}
      <div className="border-b border-border pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{labels.sheetTitle}</h1>
            <p className="text-sm text-muted-foreground mt-1">{labels.dept}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">
              {(t("button.label_date") || "Date") + ": "}{currentDate}
            </p>
            <p className="text-sm font-semibold text-foreground">
              {(t("label.case_id") || "Case ID") + ": "}
              {caseData.id}
            </p>
          </div>
        </div>
      </div>

      {/* Essential Information - Simplified */}
      <Card className="border border-border bg-card">
        <CardContent className="p-6 text-foreground">
          <div className="grid grid-cols-2 gap-8">
            {/* Debtor Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-foreground flex items-center">
                <User className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
                {labels.debtorInfo}
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{labels.fio}</p>
                  <p className="text-base font-semibold text-foreground">
                    {caseData.debtorName}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm font-mono">
                    {caseData.debtorPhone || (t("label.not_available") || "Not available")}
                  </p>
                </div>
                {caseData.debtorAddress && (
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                    <p className="text-sm">{caseData.debtorAddress}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Debt Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-foreground flex items-center">
                <DollarSign className="h-5 w-5 mr-2 text-green-600 dark:text-green-400" />
                {labels.debtInfo}
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{labels.account}</p>
                  <p className="text-sm font-mono text-foreground">{caseData.accountNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{labels.currentDebt}</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {formatCurrency(caseData.currentBalance)}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <AlertTriangle
                    className={`h-4 w-4 ${
                      caseData.daysPastDue > 90
                        ? "text-red-600"
                        : caseData.daysPastDue > 30
                          ? "text-yellow-600"
                          : "text-green-600"
                    }`}
                  />
                  <p className="text-sm">
                    <span className="font-semibold">
                      {caseData.daysPastDue}
                    </span>{" "}
                    {labels.delay} {t("label.days") || "days"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status and Assignment */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="border border-border bg-card">
          <CardContent className="p-4 text-foreground">
            <p className="text-xs text-muted-foreground mb-2">{labels.priority}</p>
            <Badge
              variant={
                caseData.priority === "urgent"
                  ? "destructive"
                  : caseData.priority === "high"
                    ? "destructive"
                    : "default"
              }
              className="text-sm"
            >
              {caseData.priority.toUpperCase()}
            </Badge>
          </CardContent>
        </Card>
        <Card className="border border-border bg-card">
          <CardContent className="p-4 text-foreground">
            <p className="text-xs text-muted-foreground mb-2">{labels.status}</p>
            <Badge variant="outline" className="text-sm">
              {statusLabel.toUpperCase()}
            </Badge>
          </CardContent>
        </Card>
        <Card className="border border-border bg-card">
          <CardContent className="p-4 text-foreground">
            <p className="text-xs text-muted-foreground mb-2">{labels.assigned}</p>
            <p className="font-semibold text-sm">
              {caseData.assignedCollector}
            </p>
          </CardContent>
        </Card>
        <Card className="border border-border bg-card">
          <CardContent className="p-4 text-foreground">
            <p className="text-xs text-muted-foreground mb-2">{t("label.contact_attempts") || "Contact Attempts"}</p>
            <p className="font-semibold text-sm text-cyan-600 dark:text-cyan-400">
              {caseData.contactAttempts || 0}
            </p>
          </CardContent>
        </Card>
        <Card className="border border-border bg-card">
          <CardContent className="p-4 text-foreground">
            <p className="text-xs text-muted-foreground mb-2">{t("label.hard_collection_job_sheet_last_contact") || "Last Contact"}</p>
            <p className="font-semibold text-sm text-cyan-600 dark:text-cyan-400">
              {caseData.lastContactDate
                ? new Date(caseData.lastContactDate).toLocaleDateString(locale)
                : "-"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Products */}
      <Card className="border border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center text-cyan-400">
            <Package className="h-5 w-5 mr-2 text-purple-600 dark:text-purple-400" />
            {labels.products}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-foreground">
          <div className="space-y-2">
            {(caseData.products && caseData.products.length > 0) ? (
              <>
                {caseData.products.map((product) => (
                  <div
                    key={product.id}
                    className="flex justify-between items-center py-2 border-b border-border last:border-0"
                  >
                    <div>
                      <p className="font-medium text-sm">{product.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        {product.productType}
                      </p>
                    </div>
                    <p className="font-semibold text-green-600 dark:text-green-400">
                      {formatCurrency(product.amount)}
                    </p>
                  </div>
                ))}
                <Separator className="my-2" />
                <div className="flex justify-between items-center pt-2">
                  <span className="font-semibold">{labels.total}:</span>
                  <span className="text-lg font-bold text-green-600 dark:text-green-400">
                    {formatCurrency(
                      caseData.products.reduce((sum, p) => sum + p.amount, 0),
                    )}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("label.no_products") || "No products available"}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Next Action */}
      <Card className="bg-card border border-border">
        <CardContent className="p-4 text-foreground">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-xs text-muted-foreground">{labels.nextAction}</p>
                <p className="font-semibold">{caseData.nextAction}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">{labels.nextActionDate}</p>
              <p className="font-semibold">
                {new Date(caseData.nextActionDate).toLocaleDateString(locale)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes - Only if exists */}
      {caseData.notes && (
        <Card className="border border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">
              {labels.notes}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground whitespace-pre-wrap">
              {caseData.notes}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Footer - Simplified */}
      <div className="border-t border-border pt-6 mt-8">
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">{labels.collector}</p>
            <div className="border-b border-muted-foreground w-48 h-12"></div>
            <p className="text-sm font-medium">{caseData.assignedCollector}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">{currentDate}</p>
          </div>
          <div className="space-y-2 text-right">
            <p className="text-xs text-muted-foreground">{labels.manager}</p>
            <div className="border-b border-muted-foreground w-48 h-12"></div>
            <p className="text-sm font-medium">{t("label.text")}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
