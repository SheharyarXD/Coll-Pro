import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import {
  Building2,
  Calendar,
  FileText,
  Mail,
  Phone,
  Plus,
  Save,
  Smartphone,
  Trash2,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { TabsContent } from "@/components/ui/tabs.tsx";
import React, { useEffect, useState } from "react";
import { ApiResponse } from "@/types/api.ts";
import apiClient from "@/lib/api.ts";
import { API_ENDPOINTS } from "@/constants";
import { toast } from "@/components/ui/use-toast.ts";
import { useAuth } from "@/contexts/AuthContext.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import { DebtorSearchResult } from "@/Interfaces/DebtorInterface.ts";
import { useLanguage } from "../../contexts/LanguageContext";

interface ContactNumber {
  id: string | undefined;
  number: string;
  type: "mobile" | "home" | "work" | "other";
  label: string;
  isPrimary: boolean;
  isVerified: boolean;
  accountId: string;
  createdAt?: string;
}

type TabContactNumberProps = {
  debtor: DebtorSearchResult;
  handlePhoneCall: (phoneNumber?: string) => void;
};
const TabContactNumber: React.FC<TabContactNumberProps> = ({
  debtor,
  handlePhoneCall,
}) => {
  const { t } = useLanguage();
  const accountId: string = debtor.recordNo;
  const defaultNewContact: ContactNumber = {
    id: undefined,
    number: "",
    type: "mobile" as ContactNumber["type"],
    label: "",
    isPrimary: false,
    isVerified: false,
    accountId,
  };

  const [newContact, setNewContact] = useState(defaultNewContact);
  const { permissions } = useAuth();

  // Contact Numbers State
  const [contactNumbers, setContactNumbers] = useState<ContactNumber[]>([]);
  const [isAddingContact, setIsAddingContact] = useState(false);

  useEffect(() => {
    if (debtor?.product) {
      fetchContactNumbers();
    }
  }, [debtor]);

  const fetchContactNumbers = async () => {
    
    try {
      const response: ApiResponse = await apiClient.get(
        `${API_ENDPOINTS.CONTACT_NUMBER}?account.id=${accountId}`,
      );
      if (!response.success) {
        toast({
          title: t("message.something_wrong"),
          description: response.message,
          variant: "destructive",
        });
        return;
      }
      setContactNumbers(response.data);
    } catch (error) {
      console.error(error);
    }
  };
  const handleSaveContact = async () => {
    
    if (!newContact.number.trim()) {
      alert("Please enter a phone number");
      return;
    }
    const existingContact = contactNumbers.find(
      (contact) => contact.number === newContact.number,
    );
    if (existingContact) {
      alert("This phone number already exists");
      return;
    }

    const contactToAdd: ContactNumber = {
      id: Date.now().toString(),
      number: newContact.number,
      type: newContact.type,
      label:
        newContact.label ||
        `${newContact.type.charAt(0).toUpperCase() + newContact.type.slice(1)} Phone`,
      isPrimary: newContact.isPrimary,
      isVerified: newContact.isVerified,
      accountId: newContact.accountId,
      createdAt: new Date().toLocaleString(),
    };

    if (newContact.isPrimary) {
      setContactNumbers((prev) =>
        prev.map((contact) => ({ ...contact, isPrimary: false })),
      );
    }

    try {
      const response: ApiResponse = await apiClient.post(
        API_ENDPOINTS.CONTACT_NUMBER,
        contactToAdd,
      );
      if (response.success) {
        toast({
          title: t("message.contact_number_added"),
          description: t("message.contact_number_has_been_added_successfully"),
          variant: "default",
        });
        if (response.data) {
          setContactNumbers([response.data, ...contactNumbers]);
        }
      }
    } catch (error) {
      console.error("Error saving note:", error);
      alert("Error saving note. Please try again.");
    }
    setIsAddingContact(false);
    setNewContact(defaultNewContact);
  };

  const handleCancelAddContact = () => {
    setIsAddingContact(false);
    setNewContact(defaultNewContact);
  };
  const handleDeleteContact = async (contactId: string | undefined) => {
    
    // const contactToDelete = contactNumbers.find(c => c.id === contactId);
    // if (contactToDelete?.isPrimary && contactNumbers.length > 1) {
    //     alert('Cannot delete primary contact. Please set another contact as primary first.');
    //     return;
    // }

    if (confirm("Are you sure you want to delete this contact number?")) {
      try {
        const response: ApiResponse = await apiClient.delete(
          `${API_ENDPOINTS.CONTACT_NUMBER}/${contactId}`,
        );
        if (response.success) {
          toast({
            title: t("message.contact_number_deleted"),
            description: t("message.contact_number_has_been_deleted_successfully"),
            variant: "default",
          });
          setContactNumbers((prev) =>
            prev.filter((contact) => contact.id !== contactId),
          );
        }
      } catch (error) {
        console.error("Error saving note:", error);
        alert("Error saving note. Please try again.");
      }
    }
  };

  const getContactTypeIcon = (type: ContactNumber["type"]) => {
    switch (type) {
      case "mobile":
        return <Smartphone className="h-4 w-4 text-blue-600" />;
      case "home":
        return <Phone className="h-4 w-4 text-green-600" />;
      case "work":
        return <Building2 className="h-4 w-4 text-purple-600" />;
      case "other":
        return <Phone className="h-4 w-4 text-gray-600" />;
      default:
        return <Phone className="h-4 w-4 text-gray-600" />;
    }
  };

  const getContactTypeBadge = (type: ContactNumber["type"]) => {
    const colors = {
      mobile: "bg-blue-100 text-blue-800",
      home: "bg-green-100 text-green-800",
      work: "bg-purple-100 text-purple-800",
      other: "bg-gray-100 text-gray-800",
    };
    return <Badge className={colors[type]}>{type.toUpperCase()}</Badge>;
  };

  return (
    <TabsContent value="contact" className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact Numbers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                {t("label.contact_numbers")}
              </div>
              {permissions.includes("manage_contacts") && (
                <Button
                  onClick={() => setIsAddingContact(true)}
                  size="sm"
                  variant="outline"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {t("button.add_number")}
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isAddingContact && (
              <Card className="border-blue-200 bg-blue-50">
                <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="contactNumber">{t("label.phone_number")}</Label>
                        <Input
                          id="contactNumber"
                          value={newContact.number}
                          onChange={(e) =>
                            setNewContact((prev) => ({
                              ...prev,
                              number: e.target.value,
                            }))
                          }
                          placeholder={t("label.hard_collection_dialogs_case_details_placeholders_phone")}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="contactType">{t("label.type_1k7dm")}</Label>
                        <Select
                          value={newContact.type}
                          onValueChange={(value) =>
                            setNewContact((prev) => ({
                              ...prev,
                              type: value as ContactNumber["type"],
                            }))
                          }
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="mobile">{t("label.mobile")}</SelectItem>
                            <SelectItem value="home">{t("label.home")}</SelectItem>
                            <SelectItem value="work">{t("label.work")}</SelectItem>
                            <SelectItem value="other">{t("label.other")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="hidden">
                      <Label htmlFor="contactLabel">{t("label.label_optional")}</Label>
                      <Input
                        id="contactLabel"
                        value={newContact.label}
                        onChange={(e) =>
                          setNewContact((prev) => ({
                            ...prev,
                            label: e.target.value,
                          }))
                        }
                        placeholder={t("label.e_g_personal_mobile_office_line")}
                        className="mt-1"
                      />
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="isPrimary"
                          checked={newContact.isPrimary}
                          onChange={(e) =>
                            setNewContact((prev) => ({
                              ...prev,
                              isPrimary: e.target.checked,
                            }))
                          }
                          className="rounded"
                        />
                        <Label htmlFor="isPrimary" className="text-sm">
                          {t("label.set_as_primary_contact")}
                        </Label>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        onClick={handleCancelAddContact}
                      >
                        <X className="h-4 w-4 mr-2" />
                        {t("button.cancel")}
                      </Button>
                      <Button
                        onClick={handleSaveContact}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {t("button.save_contact")}
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {contactNumbers.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                <Phone className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">{t("label.no_contact_numbers_available")}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {contactNumbers.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-green-600" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{contact.number}</span>
                          {contact.isPrimary && (
                            <Badge
                              variant="default"
                              className="bg-blue-100 text-blue-800 text-xs"
                            >
                              {t("label.primary")}
                            </Badge>
                          )}
                          {contact.isVerified && (
                            <Badge
                              variant="default"
                              className="bg-green-100 text-green-800 text-xs"
                            >
                              {t("label.verified")}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 capitalize">
                          {contact.type}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {permissions.includes("make_calls") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handlePhoneCall(contact.number)}
                          className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                        >
                          <Phone className="h-4 w-4" />
                        </Button>
                      )}
                      {permissions.includes("manage_contacts") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteContact(contact.id)}
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              {t("label.contact_information")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-blue-600" />
                <div>
                  <p className="text-sm font-medium">{t("label.email_address")}</p>
                  <p className="text-sm text-gray-600">
                    {debtor.email || "N/A"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Building2 className="h-4 w-4 text-purple-600" />
                <div>
                  <p className="text-sm font-medium">{t("label.address")}</p>
                  <p className="text-sm text-gray-600"> {debtor.address || "Not Available"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-orange-600" />
                <div>
                  <p className="text-sm font-medium">{t("label.last_contact")}</p>
                  <p className="text-sm text-gray-600">
                    {new Date().toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-gray-600" />
                <div>
                  <p className="text-sm font-medium">{t("label.pinfl")}</p>
                  <p className="text-sm text-gray-600">
                    {debtor.pinfl || "N/A"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FileText className="h-4 w-4 text-gray-600" />
                <div>
                  <p className="text-sm font-medium">{t("label.contract_no")}</p>
                  <p className="text-sm text-gray-600">
                    {debtor.contractNo || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </TabsContent>
  );
};

export default TabContactNumber;
