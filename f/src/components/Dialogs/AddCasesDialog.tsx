import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import { useHardCollectionContext } from "@/contexts/HardCollectionContext";
import { AccountSearchResult, accountService } from "@/services/accountService";
import { Loader2 } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";

interface AddCasesDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdded?: () => void;
}

export const AddCasesDialog: React.FC<AddCasesDialogProps> = ({
  isOpen,
  onClose,
  onAdded,
}) => {
  const { t } = useLanguage();
  const { importCasesFromAccounts } = useHardCollectionContext();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AccountSearchResult[]>([]);
  const [selectedUids, setSelectedUids] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);

  const handleSearch = useCallback(async () => {
    
    setLoading(true);
    try {
      const list = await accountService.search({ query, limit: 10 });
      setSelectedUids([]);
      setResults(list);
    } catch (error) {
      console.error("Account search failed", error);
      toast({
        title: t("message.search_failed"),
        description:
          (error as Error).message || "Unable to search accounts right now",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [query, toast]);

  useEffect(() => {
    if (isOpen) {
      handleSearch();
    } else {
      setQuery("");
      setResults([]);
      setSelectedUids([]);
    }
  }, [isOpen, handleSearch]);

  const toggleSelection = (uid: string) => {
    setSelectedUids((prev) =>
      prev.includes(uid) ? prev.filter((item) => item !== uid) : [...prev, uid],
    );
  };

  const selectedItems = useMemo(
    () => results.filter((result) => selectedUids.includes(result.uid)),
    [results, selectedUids],
  );

  const handleAdd = async () => {
    
    if (!selectedItems.length) {
      toast({
        title: t("message.no_selection"),
        description: t("message.select_at_least_one_account_to_add"),
        variant: "destructive",
      });
      return;
    }

    setAdding(true);
    try {
      await importCasesFromAccounts(selectedItems);
      setSelectedUids([]);
      onAdded?.();
      onClose();
    } finally {
      setAdding(false);
    }
  };

  const formattedBalance = useCallback((value?: number) => {
    
    if (value === undefined || value === null) return "-";
    return new Intl.NumberFormat("en-US").format(value);
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t("label.add_cases_to_table")}</DialogTitle>
          <DialogDescription>
            {t("label.search_account_records_from_the_master_data_select_the_rows")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-2 flex-col sm:flex-row">
            <Input
              placeholder={t("label.search_accounts_by_name_id_or_phone")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <Button
              onClick={handleSearch}
              disabled={loading}
              className="flex-1 sm:flex-none"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> {t("button.searching")}
                </>
              ) : (
                "Search"
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("label.showing_up_to_10_samples_refine_the_search_or_add_filters_to")}
          </p>
          <Separator />
          <div className="max-h-72 overflow-y-auto space-y-2">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : results.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center">
                {t("label.nothing_to_show_yet_try_a_different_keyword")}
              </div>
            ) : (
              results.map((item) => (
                <label
                    key={item.uid}
                  className="flex items-center justify-between rounded border border-border p-3 cursor-pointer hover:border-blue-500"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                        checked={selectedUids.includes(item.uid)}
                        onChange={() => toggleSelection(item.uid)}
                      className="h-4 w-4"
                    />
                    <div>
                      <p className="font-semibold">{item.debtorName || "Untitled account"}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.accountNumber || "Account ID unknown"} · {item.phone || "No phone"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.region || "Region unknown"} {t("label.balance")} {formattedBalance(item.currentBalance)}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs uppercase tracking-wide text-blue-600">
                    {item.priority?.toUpperCase() || "MEDIUM"}
                  </span>
                </label>
              ))
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("button.cancel")}
          </Button>
          <Button onClick={handleAdd} disabled={adding || selectedItems.length === 0}>
            {adding ? "Adding..." : `Add ${selectedItems.length || 1} case(s)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
