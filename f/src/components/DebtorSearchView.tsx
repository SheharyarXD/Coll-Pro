import React from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import DebtorAdvancedSearch from "./DebtorAdvancedSearch";
import { useLanguage } from "../contexts/LanguageContext";

const DebtorSearchView: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleViewDebtorDetails = (debtor: any) => {
    
    try {
      // Navigate to debtor details page with debtor data
      navigate("/debtor-details", { state: { debtor } });

      toast({
        title: t("message.loading_debtor_details"),
        description: `Opening details for ${debtor.name || "selected debtor"}`,
      });
    } catch (error) {
      toast({
        title: t("message.navigation_error"),
        description: t("message.failed_to_open_debtor_details_please_try_again"),
        variant: "destructive",
      });
    }
  };

  return <DebtorAdvancedSearch onViewDebtorDetails={handleViewDebtorDetails} />;
};

export default DebtorSearchView;
