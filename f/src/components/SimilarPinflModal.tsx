import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import { Button } from "@/components/ui/button";
import { Badge } from "./ui/badge";
import { Label } from "./ui/label";
import { Eye, PhoneCall, Users, X } from "lucide-react";
import { Checkbox } from "@radix-ui/react-checkbox";
import { useToast } from "@/components/ui/use-toast.ts";
import React, { useEffect } from "react";
import { ApiResponse } from "@/types/api.ts";
import apiClient from "@/lib/api.ts";
import { API_ENDPOINTS } from "@/constants";
import { DebtorSearchResult } from "@/Interfaces/DebtorInterface.ts";
import { formatCurrency } from "@/lib/utils.ts";
import { useAuth } from "@/contexts/AuthContext.tsx";
import { Dialog, DialogContent } from "@/components/ui/dialog.tsx";
import AccountDetailsModal from "@/components/AccountDetailsModal.tsx";
import { useLanguage } from "../contexts/LanguageContext";

interface SimilarPinflModalProps {
  isOpen: boolean;
  onClose: (selectedAccounts: string[]) => void;
  pinfl: string;
  selectedAccounts?: string[];
}
export const SimilarPinflModal: React.FC<SimilarPinflModalProps> = ({
  isOpen,
  onClose,
  pinfl,
  selectedAccounts
}) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { statusObj, statusColorObj } = useAuth();
  const [similarPinflRecords, setSimilarPinflRecords] = React.useState<
    DebtorSearchResult[]
  >([]);
  const [selectedPinflRecords, setSelectedPinflRecords] = React.useState<
    string[]
  >(selectedAccounts || []);
  const [currentPhoneNumber, setCurrentPhoneNumber] = React.useState<
    string | null
  >(null);
  const [currentContactName, setCurrentContactName] = React.useState<
    string | null
  >(null);
  const [isAccountDetailOpen, setIsAccountDetailOpen] =
    React.useState<boolean>(false);
  const [debtor, setDebtor] = React.useState<DebtorSearchResult>(
    {} as DebtorSearchResult,
  );
  const currentCallData = React.useMemo(() => {
    return (
      similarPinflRecords.find((record) =>
        selectedPinflRecords.includes(record.recordNo),
      ) || null
    );
  }, [selectedPinflRecords, similarPinflRecords]);
  useEffect(() => {
    getAccountsByPinfl();
  }, [pinfl]);
  const getAccountsByPinfl = async () => {
    
    if (!pinfl) return;
    const response: ApiResponse = await apiClient.get(
      `${API_ENDPOINTS.ACCOUNT}?pinfl=${pinfl}`,
    );
    if (response.success) {
      setSimilarPinflRecords(response.data);
    } else {
      toast({
        title: t("message.error"),
        description: t("message.failed_to_fetch_similar_pinfl_records"),
        variant: "destructive",
      });
    }
  };

  const handleCloseSimilarPinfl = () => {
    // Close the modal logic here
    onClose(selectedPinflRecords);
  };
  const handleToggleSelectPinflRecord = (recordId: string) => {
    setSelectedPinflRecords((prevSelected) => {
      if (prevSelected.includes(recordId)) {
        return prevSelected.filter((id) => id !== recordId);
      } else {
        return [...prevSelected, recordId];
      }
    });
  };
  const handleSelectAllPinflRecords = () => {
    if (selectedPinflRecords.length === similarPinflRecords.length) {
      setSelectedPinflRecords([]);
    } else {
      setSelectedPinflRecords(
        similarPinflRecords.map((record) => record.recordNo),
      );
    }
  };
  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleCloseSimilarPinfl}>
        <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto p-0">
          {/*<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">*/}
          <Card className="">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-xl font-semibold">

                {t("label.pinfl")} {pinfl}
                <br/>
                {t("label.similar_pinfl_records")}
                {selectedPinflRecords.length > 0 && (
                    <span className="ml-2 text-sm font-normal text-blue-600">
                    ({selectedPinflRecords.length} {t("label.selected")}
                  </span>
                )}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-gray-600 mb-4">
                  {t("label.found")} {similarPinflRecords.length} {t("label.record_s_with_the_same_pinfl")}
                </div>

                {/* Bulk Actions Bar */}
                {similarPinflRecords.length > 0 && (
                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="select-all"
                            checked={
                              selectedPinflRecords.length ===
                                similarPinflRecords.length &&
                              similarPinflRecords.length > 0
                            }
                            onCheckedChange={handleSelectAllPinflRecords}
                          />
                          <Label
                            htmlFor="select-all"
                            className="text-sm font-medium cursor-pointer"
                          >
                            {t("button.select_all")}{similarPinflRecords.length})
                          </Label>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {similarPinflRecords.length > 0 ? (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {similarPinflRecords.map((record) => (
                      <Card
                        key={record.recordNo}
                        className={`border transition-all ${
                          selectedPinflRecords.includes(record.recordNo)
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-blue-300"
                        }`}
                        onClick={() => handleToggleSelectPinflRecord(record.recordNo)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <Checkbox
                              id={`${record.recordNo}`}
                              checked={selectedPinflRecords.includes(
                                record.recordNo,
                              )}
                              onCheckedChange={() =>
                                handleToggleSelectPinflRecord(record.recordNo)
                              }
                            />

                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="font-semibold text-lg">
                                  {record.name}
                                </h3>
                                <Badge
                                  style={{
                                    background:
                                      statusColorObj?.[
                                        record?.status || "#ffff"
                                      ] || "#fffff",
                                  }}
                                >
                                  {statusObj[record.status || "Inactive"] ||
                                    "Inactive"}
                                </Badge>
                              </div>
                              <div className="grid grid-cols-2 gap-1 text-sm">
                                <div>
                                  <span className="text-gray-600">
                                    {t("label.account")}
                                  </span>
                                  <span className="ml-2 font-medium">
                                    {record.recordNo}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-gray-600">
                                    {t("label.contract")}
                                  </span>
                                  <span className="ml-2 font-medium">
                                    {record.contractNo}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-gray-600">
                                    {t("label.products")}
                                  </span>
                                  <span className="ml-2 font-medium">
                                    {record.product?.length}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-gray-600">{t("label.amount")}</span>
                                  <span className="ml-2 font-medium text-red-600">
                                    {formatCurrency(record.debtAmount)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  
                                  setDebtor(record);
                                  setIsAccountDetailOpen(true);
                                  toast({
                                    title: t("button.record_selected"),
                                    description: `Viewing details for ${record.recordNo}`,
                                  });
                                }}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                {t("button.hard_collection_view_label")}
                              </Button>
                              {/*<Button*/}
                              {/*    variant="outline"*/}
                              {/*    size="sm"*/}
                              {/*    onClick={() => {*/}
                              {/*        // Initiate call to this record*/}
                              {/*        setCurrentPhoneNumber(currentCallData?.phoneNumber || '+998 90 123 45 67');*/}
                              {/*        setCurrentContactName(record.name);*/}
                              {/*        toast({*/}
                              {/*            title: "Ready to Call",*/}
                              {/*            description: `Prepared to call ${record.name}`,*/}
                              {/*        });*/}
                              {/*    }}*/}
                              {/*>*/}
                              {/*    <PhoneCall className="h-4 w-4 mr-1"/>*/}
                              {/*    Call*/}
                              {/*</Button>*/}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                    <p>{t("label.no_similar_pinfl_records_found")}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          {/*</div>*/}
        </DialogContent>
      </Dialog>
      {/*Account Details Modal*/}
      {isAccountDetailOpen && (
        <AccountDetailsModal
          isOpen={isAccountDetailOpen}
          onClose={() => setIsAccountDetailOpen(false)}
          customer={debtor}
          totalDebtAmount={debtor?.totalAmount || 0}
          riskInfo={{
            level: "Low",
            color: "success",
          }}
        />
      )}
    </>
  );
};
