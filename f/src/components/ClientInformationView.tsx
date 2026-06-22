import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/use-toast.ts";
import { API_ENDPOINTS } from "@/constants";
import { useApp } from "@/contexts/AppContext.tsx";
import { Client } from "@/Interfaces/Client.interface.ts";
import apiClient from "@/lib/api.ts";
import { ApiResponse } from "@/types/api.ts";
import { SystemSettingsData } from "@/types/system-settings";
import {
  Briefcase,
  Building,
  Code,
  Edit,
  Eye,
  Filter,
  Mail,
  Phone,
  Plus,
  Search,
  Trash2,
  User
} from "lucide-react";
import React, { useState } from "react";

type ClientFormProps = {
  client: Omit<Client, "id" | "createdDate" | "lastModified"> | Client;
  onChange: (field: string, value: any) => void;
  errors: { [key: string]: string };
  industries: string[];
  isEdit?: boolean;
};

const ClientForm = ({
                      client,
                      onChange,
                      errors,
                      industries,
                    }: ClientFormProps) => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="clientName" className="flex items-center space-x-1">
            <span>Client Name</span>
            <span className="text-red-500">*</span>
          </Label>
          <Input
              id="clientName"
              value={client.clientName}
              onChange={(e) => onChange("clientName", e.target.value)}
              placeholder="Enter client name"
              className={errors.clientName ? "border-red-500" : ""}
          />
          {errors.clientName && (
              <p className="text-sm text-red-500">{errors.clientName}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="clientCode" className="flex items-center space-x-1">
            <Code className="h-4 w-4 mr-1" />
            <span>Client Code</span>
            <span className="text-red-500">*</span>
          </Label>
          <Input
              id="clientCode"
              value={client.clientCode}
              onChange={(e) => onChange("clientCode", e.target.value)}
              placeholder="Enter client code"
              className={errors.clientCode ? "border-red-500" : ""}
          />
          {errors.clientCode && (
              <p className="text-sm text-red-500">{errors.clientCode}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label
              htmlFor="clientIndustry"
              className="flex items-center space-x-1"
          >
            <Briefcase className="h-4 w-4 mr-1" />
            <span>Industry</span>
            <span className="text-red-500">*</span>
          </Label>
          <Select
              value={client.clientIndustry}
              onValueChange={(value) => onChange("clientIndustry", value)}
          >
            <SelectTrigger
                className={errors.clientIndustry ? "border-red-500" : ""}
            >
              <SelectValue placeholder="Select industry" />
            </SelectTrigger>
            <SelectContent>
              {industries.map((industry) => (
                  <SelectItem key={industry} value={industry}>
                    {industry}
                  </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.clientIndustry && (
              <p className="text-sm text-red-500">{errors.clientIndustry}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="clientActive" className="flex items-center space-x-1">
            <span>Active Status</span>
          </Label>
          <div className="flex items-center space-x-2">
            <Switch
                id="clientActive"
                checked={client.clientActive}
                onCheckedChange={(checked) => onChange("clientActive", checked)}
            />
            <Label htmlFor="clientActive" className="cursor-pointer">
              {client.clientActive ? "Active" : "Inactive"}
            </Label>
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-medium">Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label
                htmlFor="clientContactPerson"
                className="flex items-center space-x-1"
            >
              <User className="h-4 w-4 mr-1" />
              <span>Contact Person</span>
            </Label>
            <Input
                id="clientContactPerson"
                value={client.clientContactPerson}
                onChange={(e) => onChange("clientContactPerson", e.target.value)}
                placeholder="Enter contact person name"
            />
          </div>

          <div className="space-y-2">
            <Label
                htmlFor="clientContactEmail"
                className="flex items-center space-x-1"
            >
              <Mail className="h-4 w-4 mr-1" />
              <span>Contact Email</span>
            </Label>
            <Input
                id="clientContactEmail"
                value={client.clientContactEmail}
                onChange={(e) => onChange("clientContactEmail", e.target.value)}
                placeholder="Enter contact email"
                className={errors.clientContactEmail ? "border-red-500" : ""}
            />
            {errors.clientContactEmail && (
                <p className="text-sm text-red-500">
                  {errors.clientContactEmail}
                </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
                htmlFor="clientContactPhone"
                className="flex items-center space-x-1"
            >
              <Phone className="h-4 w-4 mr-1" />
              <span>Contact Phone</span>
            </Label>
            <Input
                id="clientContactPhone"
                value={client.clientContactPhone}
                onChange={(e) => onChange("clientContactPhone", e.target.value)}
                placeholder="Enter contact phone"
                className={errors.clientContactPhone ? "border-red-500" : ""}
            />
            {errors.clientContactPhone && (
                <p className="text-sm text-red-500">
                  {errors.clientContactPhone}
                </p>
            )}
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-medium">Additional Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
                id="description"
                value={client.description || ""}
                onChange={(e) => onChange("description", e.target.value)}
                placeholder="Enter client description"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
                id="address"
                value={client.address || ""}
                onChange={(e) => onChange("address", e.target.value)}
                placeholder="Enter address"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Input
                id="city"
                value={client.city || ""}
                onChange={(e) => onChange("city", e.target.value)}
                placeholder="Enter city"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="state">State</Label>
            <Input
                id="state"
                value={client.state || ""}
                onChange={(e) => onChange("state", e.target.value)}
                placeholder="Enter state"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="zipCode">Zip Code</Label>
            <Input
                id="zipCode"
                value={client.zipCode || ""}
                onChange={(e) => onChange("zipCode", e.target.value)}
                placeholder="Enter zip code"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Input
                id="country"
                value={client.country || ""}
                onChange={(e) => onChange("country", e.target.value)}
                placeholder="Enter country"
            />
          </div>
        </div>
      </div>
    </div>
);

interface ClientInformationViewProps {
  data: SystemSettingsData;
  onDataChange: (data: SystemSettingsData) => void;
}

const ClientInformationView: React.FC<ClientInformationViewProps> = ({
                                                                       data,
                                                                       onDataChange,
                                                                     }) => {
  const { clients, setClients } = useApp();
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
      "all" | "active" | "inactive"
  >("all");
  const [filterIndustry, setFilterIndustry] = useState<string>("all");
  const [currentView, setCurrentView] = useState<
      "list" | "create" | "edit" | "view"
  >("list");

  const [newClient, setNewClient] = useState<
      Omit<Client, "id" | "createdDate" | "lastModified">
  >({
    clientName: "",
    clientCode: "",
    clientIndustry: "",
    clientContactPerson: "",
    clientContactEmail: "",
    clientContactPhone: "",
    clientActive: true,
    description: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    userId: null,
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const industries = [
    "Financial Services",
    "Healthcare",
    "Education",
    "Retail",
    "Manufacturing",
    "Technology",
    "Telecommunications",
    "Government",
    "Non-profit",
    "Legal Services",
    "Insurance",
    "Real Estate",
    "Hospitality",
    "Transportation",
    "Energy",
    "Other",
  ];

  const validateClient = (
      client: Omit<Client, "id" | "createdDate" | "lastModified">,
  ) => {
    const newErrors: { [key: string]: string } = {};

    if (!client.clientName.trim()) {
      newErrors.clientName = "Client name is required";
    }

    if (!client.clientCode.trim()) {
      newErrors.clientCode = "Client code is required";
    }

    if (!client.clientIndustry.trim()) {
      newErrors.clientIndustry = "Client industry is required";
    }

    if (
        client.clientContactEmail &&
        !/^\S+@\S+\.\S+$/.test(client.clientContactEmail)
    ) {
      newErrors.clientContactEmail = "Invalid email format";
    }

    if (
        client.clientContactPhone &&
        !/^\+?[0-9\s\-()]{8,20}$/.test(client.clientContactPhone)
    ) {
      newErrors.clientContactPhone = "Invalid phone number format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateClient = async () => {
    if (!validateClient(newClient)) return;

    const response: ApiResponse = await apiClient.post(
        API_ENDPOINTS.CLIENTS,
        newClient,
    );
    if (!response.success) {
      toast({
        title: "Error",
        description: response.message,
        variant: "destructive",
      });
      return;
    }
    const client: Client = response.data;

    setClients((prev) => [...prev, client]);
    setNewClient({
      clientName: "",
      clientCode: "",
      clientIndustry: "",
      clientContactPerson: "",
      clientContactEmail: "",
      clientContactPhone: "",
      clientActive: true,
      description: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      userId: null,
    });
    setIsCreateDialogOpen(false);
    setCurrentView("list");
  };

  const handleEditClient = () => {
    if (!selectedClient || !validateClient(selectedClient)) return;

    const updatedClient = {
      ...selectedClient,
      lastModified: new Date().toISOString().split("T")[0],
    };

    setClients((prev) =>
        prev.map((client) =>
            client.id === selectedClient.id ? updatedClient : client,
        ),
    );
    setIsEditDialogOpen(false);
    setSelectedClient(null);
    setCurrentView("list");
  };

  const handleDeleteClient = (clientId: number) => {
    setClients((prev) => prev.filter((client) => client.id !== clientId));
  };

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
        client.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.clientCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.clientContactPerson
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

    const matchesStatus =
        filterStatus === "all" ||
        (filterStatus === "active" && client.clientActive) ||
        (filterStatus === "inactive" && !client.clientActive);

    const matchesIndustry =
        filterIndustry === "all" || client.clientIndustry === filterIndustry;

    return matchesSearch && matchesStatus && matchesIndustry;
  });

  return (
      <div className="space-y-6">
        <Tabs
            value={currentView}
            onValueChange={(value) => setCurrentView(value as any)}
            className="w-full"
        >
          <div className="flex items-center justify-between mb-6">
            <TabsList>
              <TabsTrigger value="list">Client List</TabsTrigger>
              <TabsTrigger value="create">Create New Client</TabsTrigger>
            </TabsList>

            {currentView === "list" && (
                <Button
                    onClick={() => setCurrentView("create")}
                    className="bg-green-600 hover:bg-green-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Client
                </Button>
            )}
          </div>

          <TabsContent value="list" className="space-y-6">
            {/* Filters and Search */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Filter className="h-5 w-5" />
                  <span>Filters & Search</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="search">Search</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                          id="search"
                          placeholder="Search clients..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="statusFilter">Status</Label>
                    <Select
                        value={filterStatus}
                        onValueChange={(value: any) => setFilterStatus(value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="industryFilter">Industry</Label>
                    <Select
                        value={filterIndustry}
                        onValueChange={setFilterIndustry}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Industries</SelectItem>
                        {industries.map((industry) => (
                            <SelectItem key={industry} value={industry}>
                              {industry}
                            </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button
                        variant="outline"
                        onClick={() => {
                          setSearchTerm("");
                          setFilterStatus("all");
                          setFilterIndustry("all");
                        }}
                    >
                      Clear Filters
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Client List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Building className="h-5 w-5" />
                    <span>Client List ({filteredClients.length})</span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredClients.length === 0 ? (
                      <div className="text-center py-8">
                        <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">
                          No clients found matching your criteria.
                        </p>
                      </div>
                  ) : (
                      filteredClients.map((client) => (
                          <Card
                              key={client.id}
                              className="border-l-4 border-l-blue-500"
                          >
                            <CardContent className="p-6">
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-4 mb-2">
                                    <h3 className="text-lg font-semibold">
                                      {client.clientName}
                                    </h3>
                                    <Badge
                                        variant={
                                          client.clientActive ? "default" : "secondary"
                                        }
                                    >
                                      {client.clientActive ? "Active" : "Inactive"}
                                    </Badge>
                                    <Badge variant="outline">
                                      {client.clientCode}
                                    </Badge>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                                    <div className="flex items-center space-x-2">
                                      <Briefcase className="h-4 w-4" />
                                      <span>{client.clientIndustry}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <User className="h-4 w-4" />
                                      <span>{client.clientContactPerson}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <Mail className="h-4 w-4" />
                                      <span>{client.clientContactEmail}</span>
                                    </div>
                                  </div>
                                  <div className="mt-2 text-xs text-muted-foreground">
                                    Created: {client.createdDate} | Last Modified:{" "}
                                    {client.lastModified}
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        setSelectedClient(client);
                                        setIsViewDialogOpen(true);
                                      }}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        setSelectedClient(client);
                                        setIsEditDialogOpen(true);
                                      }}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleDeleteClient(client.id)}
                                      className="text-red-600 hover:text-red-700"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                      ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Plus className="h-5 w-5" />
                  <span>Create New Client</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ClientForm
                    client={newClient}
                    errors={errors}
                    industries={industries}
                    onChange={(field, value) =>
                        setNewClient((prev) => ({ ...prev, [field]: value }))
                    }
                />
                <div className="flex items-center justify-end space-x-4 mt-6">
                  <Button
                      variant="outline"
                      onClick={() => setCurrentView("list")}
                  >
                    Cancel
                  </Button>
                  <Button
                      onClick={handleCreateClient}
                      className="bg-green-600 hover:bg-green-700"
                  >
                    Create Client
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* View Client Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <Eye className="h-5 w-5" />
                <span>View Client Details</span>
              </DialogTitle>
            </DialogHeader>
            {selectedClient && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">
                        Client Name
                      </Label>
                      <p className="text-lg font-semibold">
                        {selectedClient.clientName}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">
                        Client Code
                      </Label>
                      <p className="text-lg">{selectedClient.clientCode}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">
                        Industry
                      </Label>
                      <p className="text-lg">{selectedClient.clientIndustry}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">
                        Status
                      </Label>
                      <Badge
                          variant={
                            selectedClient.clientActive ? "default" : "secondary"
                          }
                      >
                        {selectedClient.clientActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="text-lg font-medium mb-4">
                      Contact Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">
                          Contact Person
                        </Label>
                        <p>{selectedClient.clientContactPerson}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">
                          Email
                        </Label>
                        <p>{selectedClient.clientContactEmail}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-muted-foreground">
                          Phone
                        </Label>
                        <p>{selectedClient.clientContactPhone}</p>
                      </div>
                    </div>
                  </div>

                  {(selectedClient.description || selectedClient.address) && (
                      <>
                        <Separator />
                        <div>
                          <h3 className="text-lg font-medium mb-4">
                            Additional Information
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {selectedClient.description && (
                                <div>
                                  <Label className="text-sm font-medium text-muted-foreground">
                                    Description
                                  </Label>
                                  <p>{selectedClient.description}</p>
                                </div>
                            )}
                            {selectedClient.address && (
                                <div>
                                  <Label className="text-sm font-medium text-muted-foreground">
                                    Address
                                  </Label>
                                  <p>{selectedClient.address}</p>
                                  {selectedClient.city && (
                                      <p>
                                        {selectedClient.city}, {selectedClient.state}{" "}
                                        {selectedClient.zipCode}
                                      </p>
                                  )}
                                  {selectedClient.country && (
                                      <p>{selectedClient.country}</p>
                                  )}
                                </div>
                            )}
                          </div>
                        </div>
                      </>
                  )}

                  <Separator />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-muted-foreground">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">
                        Created Date
                      </Label>
                      <p>{selectedClient.createdDate}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">
                        Last Modified
                      </Label>
                      <p>{selectedClient.lastModified}</p>
                    </div>
                  </div>
                </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Client Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <Edit className="h-5 w-5" />
                <span>Edit Client</span>
              </DialogTitle>
            </DialogHeader>
            {selectedClient && (
                <div className="space-y-6">
                  <ClientForm
                      client={selectedClient}
                      errors={errors}
                      industries={industries}
                      onChange={(field, value) =>
                          setSelectedClient((prev) =>
                              prev ? { ...prev, [field]: value } : null,
                          )
                      }
                      isEdit={true}
                  />
                  <div className="flex items-center justify-end space-x-4">
                    <Button
                        variant="outline"
                        onClick={() => {
                          setIsEditDialogOpen(false);
                          setSelectedClient(null);
                        }}
                    >
                      Cancel
                    </Button>
                    <Button
                        onClick={handleEditClient}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                      Update Client
                    </Button>
                  </div>
                </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
  );
};

export default ClientInformationView;
