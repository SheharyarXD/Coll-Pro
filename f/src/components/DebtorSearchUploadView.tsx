import React, { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Search,
  User,
  Upload,
  FileText,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  DollarSign,
  AlertCircle,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Save,
  Plus,
  Eye,
  Filter,
  Download,
  RefreshCw,
  UserPlus,
  Building,
  Clock,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Info,
  Loader2,
  Database,
  Settings,
  History,
  Target,
  Users,
  Globe,
  Mail,
  Home,
  Briefcase,
  Package,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/helper.ts";
import { useLanguage } from "../contexts/LanguageContext";

interface DebtorData {
  id: string;
  contractNumber: string;
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  region: string;
  district: string;
  pinfl: string;
  passportSeries: string;
  birthDate: string;
  age: number;
  gender: string;
  totalDebt: number;
  currentOverdue: number;
  maxOverdue: number;
  overdueDays: number;
  lastPayment: string;
  lastContact: string;
  status: "active" | "inactive" | "resolved" | "critical";
  riskLevel: "low" | "medium" | "high" | "critical";
  products: string[];
  brand: string;
  imei?: string;
  notes?: string;
  contactHistory: ContactRecord[];
  paymentHistory: PaymentRecord[];
  createdAt: string;
  updatedAt: string;
}

interface ContactRecord {
  id: string;
  date: string;
  type: "call" | "sms" | "email" | "visit";
  outcome: "successful" | "failed" | "partial";
  notes: string;
  operator: string;
}

interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  method: "cash" | "card" | "transfer" | "other";
  status: "completed" | "pending" | "failed";
  notes?: string;
}

interface SearchFilters {
  contractNumber?: string;
  fullName?: string;
  phone?: string;
  pinfl?: string;
  region?: string;
  status?: string;
  riskLevel?: string;
  debtRange?: { min: number; max: number };
  overdueRange?: { min: number; max: number };
}

const DebtorSearchUploadView: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [debtors, setDebtors] = useState<DebtorData[]>([]);
  const [searchResults, setSearchResults] = useState<DebtorData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedDebtor, setSelectedDebtor] = useState<DebtorData | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filters, setFilters] = useState<SearchFilters>({});
  const [activeTab, setActiveTab] = useState<string>("search");
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [uploadData, setUploadData] = useState<Partial<DebtorData>>({});
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Mock data for demonstration
  const mockDebtors: DebtorData[] = [
    {
      id: "1",
      contractNumber: "CON-2024-001",
      fullName: "Иванов Иван Иванович",
      phone: "+998901234567",
      email: "ivan@example.com",
      address: "ул. Навои 123, кв. 45",
      region: "Ташкент",
      district: "Чиланзарский",
      pinfl: "12345678901234",
      passportSeries: "AA1234567",
      birthDate: "1990-05-15",
      age: 34,
      gender: "Мужской",
      totalDebt: 2500000,
      currentOverdue: 500000,
      maxOverdue: 800000,
      overdueDays: 15,
      lastPayment: "2024-01-15",
      lastContact: "2024-01-20",
      status: "active",
      riskLevel: "medium",
      products: ["iPhone 15", "AirPods Pro"],
      brand: "Apple",
      imei: "123456789012345",
      notes: "Клиент обещал погасить задолженность до конца месяца",
      contactHistory: [
        {
          id: "1",
          date: "2024-01-20",
          type: "call",
          outcome: "successful",
          notes: "Клиент принял звонок, обещал оплатить в течение недели",
          operator: "Менеджер 1",
        },
      ],
      paymentHistory: [
        {
          id: "1",
          date: "2024-01-15",
          amount: 1000000,
          method: "transfer",
          status: "completed",
          notes: "Частичная оплата",
        },
      ],
      createdAt: "2024-01-01",
      updatedAt: "2024-01-20",
    },
    {
      id: "2",
      contractNumber: "CON-2024-002",
      fullName: "Петрова Мария Сергеевна",
      phone: "+998901234568",
      email: "maria@example.com",
      address: "ул. Регистан 456, кв. 78",
      region: "Самарканд",
      district: "Центральный",
      pinfl: "23456789012345",
      passportSeries: "BB2345678",
      birthDate: "1985-08-22",
      age: 39,
      gender: "Женский",
      totalDebt: 1800000,
      currentOverdue: 0,
      maxOverdue: 0,
      overdueDays: 0,
      lastPayment: "2024-01-18",
      lastContact: "2024-01-19",
      status: "active",
      riskLevel: "low",
      products: ["Samsung Galaxy S24"],
      brand: "Samsung",
      imei: "234567890123456",
      notes: "Добросовестный плательщик",
      contactHistory: [],
      paymentHistory: [
        {
          id: "2",
          date: "2024-01-18",
          amount: 1800000,
          method: "card",
          status: "completed",
          notes: "Полная оплата",
        },
      ],
      createdAt: "2024-01-02",
      updatedAt: "2024-01-19",
    },
    {
      id: "3",
      contractNumber: "CON-2024-003",
      fullName: "Сидоров Петр Алексеевич",
      phone: "+998901234569",
      address: "ул. Исмаила Самани 789, кв. 12",
      region: "Бухара",
      district: "Старый город",
      pinfl: "34567890123456",
      passportSeries: "CC3456789",
      birthDate: "1975-12-10",
      age: 49,
      gender: "Мужской",
      totalDebt: 3200000,
      currentOverdue: 1200000,
      maxOverdue: 1500000,
      overdueDays: 45,
      lastPayment: "2023-12-15",
      lastContact: "2024-01-10",
      status: "critical",
      riskLevel: "critical",
      products: ["iPad Pro", "MacBook Air"],
      brand: "Apple",
      imei: "345678901234567",
      notes: "Критический должник, требует особого внимания",
      contactHistory: [
        {
          id: "3",
          date: "2024-01-10",
          type: "call",
          outcome: "failed",
          notes: "Не отвечает на звонки",
          operator: "Менеджер 2",
        },
      ],
      paymentHistory: [
        {
          id: "3",
          date: "2023-12-15",
          amount: 500000,
          method: "cash",
          status: "completed",
          notes: "Последний платеж",
        },
      ],
      createdAt: "2024-01-03",
      updatedAt: "2024-01-10",
    },
  ];

  useEffect(() => {
    setDebtors(mockDebtors);
    setSearchResults(mockDebtors);
  }, []);

  const handleSearch = useCallback(async () => {
    
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      let results = [...debtors];

      if (searchQuery) {
        results = results.filter(
          (debtor) =>
            debtor.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            debtor.contractNumber
              .toLowerCase()
              .includes(searchQuery.toLowerCase()) ||
            debtor.phone.includes(searchQuery) ||
            debtor.pinfl.includes(searchQuery),
        );
      }

      if (filters.region) {
        results = results.filter((debtor) => debtor.region === filters.region);
      }

      if (filters.status) {
        results = results.filter((debtor) => debtor.status === filters.status);
      }

      if (filters.riskLevel) {
        results = results.filter(
          (debtor) => debtor.riskLevel === filters.riskLevel,
        );
      }

      if (filters.debtRange) {
        results = results.filter(
          (debtor) =>
            debtor.totalDebt >= filters.debtRange!.min &&
            debtor.totalDebt <= filters.debtRange!.max,
        );
      }

      setSearchResults(results);
      toast({
        title: t("label.successful"),
        description: `Найдено ${results.length} записей`,
      });
    } catch (error: any) {
      toast({
        title: t("message.error"),
        description: error?.message || 'Something went wrong!',
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filters, debtors, toast]);

  const handleUploadData = async (debtorData: Partial<DebtorData>) => {
    
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      if (isEditing && selectedDebtor) {
        // Update existing debtor
        const updatedDebtor = {
          ...selectedDebtor,
          ...debtorData,
          updatedAt: new Date().toISOString(),
        };
        const updatedDebtors = debtors.map((d) =>
          d.id === selectedDebtor.id ? updatedDebtor : d,
        );
        setDebtors(updatedDebtors);
        setSearchResults(updatedDebtors);
        setSelectedDebtor(updatedDebtor);
      } else {
        // Create new debtor
        const newDebtor: DebtorData = {
          id: Math.random().toString(36).substr(2, 9),
          contractNumber: debtorData.contractNumber || `CON-${Date.now()}`,
          fullName: debtorData.fullName || "",
          phone: debtorData.phone || "",
          email: debtorData.email || "",
          address: debtorData.address || "",
          region: debtorData.region || "",
          district: debtorData.district || "",
          pinfl: debtorData.pinfl || "",
          passportSeries: debtorData.passportSeries || "",
          birthDate: debtorData.birthDate || "",
          age: debtorData.age || 0,
          gender: debtorData.gender || "",
          totalDebt: debtorData.totalDebt || 0,
          currentOverdue: debtorData.currentOverdue || 0,
          maxOverdue: debtorData.maxOverdue || 0,
          overdueDays: debtorData.overdueDays || 0,
          lastPayment: debtorData.lastPayment || "",
          lastContact: debtorData.lastContact || "",
          status: debtorData.status || "active",
          riskLevel: debtorData.riskLevel || "low",
          products: debtorData.products || [],
          brand: debtorData.brand || "",
          imei: debtorData.imei || "",
          notes: debtorData.notes || "",
          contactHistory: [],
          paymentHistory: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        const updatedDebtors = [...debtors, newDebtor];
        setDebtors(updatedDebtors);
        setSearchResults(updatedDebtors);
      }

      setShowUploadModal(false);
      setUploadData({});
      setIsEditing(false);
      setSelectedDebtor(null);

      toast({
        title: isEditing ? "Данные обновлены" : "Должник добавлен",
        description: isEditing
          ? "Информация о должнике успешно обновлена"
          : "Новый должник добавлен в систему",
      });
    } catch (error: any) {
      toast({
        title: t("label.error"),
        description: error?.message || t("message.something_went_wrong"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDebtor = async (id: string) => {
    
    try {
      const updatedDebtors = debtors.filter((d) => d.id !== id);
      setDebtors(updatedDebtors);
      setSearchResults(updatedDebtors);

      toast({
        title: t("label.successful"),
        description: t("message.text_ocf9lf"),
      });
    } catch (error: any) {
      toast({
        title: t("label.error"),
        description: error?.message || t("message.something_went_wrong"),
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Активный</Badge>;
      case "inactive":
        return <Badge className="bg-gray-100 text-gray-800">Неактивный</Badge>;
      case "resolved":
        return <Badge className="bg-blue-100 text-blue-800">Решен</Badge>;
      case "critical":
        return <Badge className="bg-red-100 text-red-800">Критический</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Неизвестно</Badge>;
    }
  };

  const getRiskBadge = (riskLevel: string) => {
    switch (riskLevel) {
      case "low":
        return <Badge className="bg-green-100 text-green-800">Низкий</Badge>;
      case "medium":
        return <Badge className="bg-yellow-100 text-yellow-800">Средний</Badge>;
      case "high":
        return <Badge className="bg-orange-100 text-orange-800">Высокий</Badge>;
      case "critical":
        return <Badge className="bg-red-100 text-red-800">Критический</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Неизвестно</Badge>;
    }
  };

  const exportDebtorData = () => {
    
    const csvContent = [
      [
        "Contract Number",
        "Full Name",
        "Phone",
        "Region",
        "Total Debt",
        "Current Overdue",
        "Status",
        "Risk Level",
      ].join(","),
      ...searchResults.map((debtor) =>
        [
          debtor.contractNumber,
          debtor.fullName,
          debtor.phone,
          debtor.region,
          debtor.totalDebt,
          debtor.currentOverdue,
          debtor.status,
          debtor.riskLevel,
        ].join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `debtors_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Поиск и управление должниками</h1>
          <p className="text-gray-600 mt-2">
            Поиск должников и управление их данными
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportDebtorData}>
            <Download className="w-4 h-4 mr-2" />
            Экспорт
          </Button>
          <Button
            onClick={() => {
              setShowUploadModal(true);
              setIsEditing(false);
              setUploadData({});
            }}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Добавить должника
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Поиск должников</CardTitle>
          <CardDescription>
            Найдите должников по различным критериям
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[300px]">
              <Label>Поиск по имени, номеру договора, телефону или ПИНФЛ</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder={t("label.placeholder_text")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleSearch} disabled={loading}>
                  {loading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4 mr-2" />
                  )}
                  Поиск
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Регион</Label>
              <Select
                value={filters.region || ""}
                onValueChange={(value) =>
                  setFilters({ ...filters, region: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("message.text")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Все регионы</SelectItem>
                  <SelectItem value="Ташкент">Ташкент</SelectItem>
                  <SelectItem value="Самарканд">Самарканд</SelectItem>
                  <SelectItem value="Бухара">Бухара</SelectItem>
                  <SelectItem value="Наманган">Наманган</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Статус</Label>
              <Select
                value={filters.status || ""}
                onValueChange={(value) =>
                  setFilters({ ...filters, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("label.text")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Все статусы</SelectItem>
                  <SelectItem value="active">Активный</SelectItem>
                  <SelectItem value="inactive">Неактивный</SelectItem>
                  <SelectItem value="resolved">Решен</SelectItem>
                  <SelectItem value="critical">Критический</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Уровень риска</Label>
              <Select
                value={filters.riskLevel || ""}
                onValueChange={(value) =>
                  setFilters({ ...filters, riskLevel: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("label.text")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Все уровни</SelectItem>
                  <SelectItem value="low">Низкий</SelectItem>
                  <SelectItem value="medium">Средний</SelectItem>
                  <SelectItem value="high">Высокий</SelectItem>
                  <SelectItem value="critical">Критический</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Действия</Label>
              <div className="flex gap-2 mt-2">
                <Button variant="outline" onClick={() => setFilters({})}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Сбросить
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Результаты поиска</CardTitle>
              <CardDescription>
                Найдено {searchResults.length} записей
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSearch()}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Обновить
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {searchResults.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Договор</TableHead>
                    <TableHead>ФИО</TableHead>
                    <TableHead>Телефон</TableHead>
                    <TableHead>Регион</TableHead>
                    <TableHead>Общий долг</TableHead>
                    <TableHead>Просрочка</TableHead>
                    <TableHead>Статус</TableHead>
                    <TableHead>Риск</TableHead>
                    <TableHead>Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {searchResults.map((debtor) => (
                    <TableRow key={debtor.id}>
                      <TableCell className="font-medium">
                        {debtor.contractNumber}
                      </TableCell>
                      <TableCell>{debtor.fullName}</TableCell>
                      <TableCell>{debtor.phone}</TableCell>
                      <TableCell>{debtor.region}</TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(debtor.totalDebt)}
                      </TableCell>
                      <TableCell
                        className={
                          debtor.currentOverdue > 0
                            ? "text-red-600 font-medium"
                            : "text-green-600"
                        }
                      >
                        {formatCurrency(debtor.currentOverdue)}
                      </TableCell>
                      <TableCell>{getStatusBadge(debtor.status)}</TableCell>
                      <TableCell>{getRiskBadge(debtor.riskLevel)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedDebtor(debtor)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedDebtor(debtor);
                              setUploadData(debtor);
                              setIsEditing(true);
                              setShowUploadModal(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteDebtor(debtor.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>Должники не найдены</p>
              <p className="text-sm">Попробуйте изменить условия поиска</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Debtor Details Modal */}
      {selectedDebtor && !showUploadModal && (
        <Dialog
          open={!!selectedDebtor}
          onOpenChange={() => setSelectedDebtor(null)}
        >
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Детали должника</DialogTitle>
              <DialogDescription>
                Подробная информация о должнике {selectedDebtor.fullName}
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="info" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="info">Информация</TabsTrigger>
                <TabsTrigger value="financial">Финансы</TabsTrigger>
                <TabsTrigger value="contacts">Контакты</TabsTrigger>
                <TabsTrigger value="history">История</TabsTrigger>
              </TabsList>

              <TabsContent value="info" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">Личная информация</h4>
                    <div className="space-y-2 text-sm">
                      <p>
                        <strong>ФИО:</strong> {selectedDebtor.fullName}
                      </p>
                      <p>
                        <strong>Дата рождения:</strong>{" "}
                        {selectedDebtor.birthDate}
                      </p>
                      <p>
                        <strong>Возраст:</strong> {selectedDebtor.age} лет
                      </p>
                      <p>
                        <strong>Пол:</strong> {selectedDebtor.gender}
                      </p>
                      <p>
                        <strong>ПИНФЛ:</strong> {selectedDebtor.pinfl}
                      </p>
                      <p>
                        <strong>Паспорт:</strong>{" "}
                        {selectedDebtor.passportSeries}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">
                      Контактная информация
                    </h4>
                    <div className="space-y-2 text-sm">
                      <p>
                        <strong>Телефон:</strong> {selectedDebtor.phone}
                      </p>
                      <p>
                        <strong>{t("label.email")}</strong>{" "}
                        {selectedDebtor.email || "Не указан"}
                      </p>
                      <p>
                        <strong>Адрес:</strong> {selectedDebtor.address}
                      </p>
                      <p>
                        <strong>Регион:</strong> {selectedDebtor.region}
                      </p>
                      <p>
                        <strong>Район:</strong> {selectedDebtor.district}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Продукты</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedDebtor.products.map((product, index) => (
                      <Badge key={index} variant="outline">
                        {product}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    <strong>Бренд:</strong> {selectedDebtor.brand}
                  </p>
                  {selectedDebtor.imei && (
                    <p className="text-sm text-gray-600">
                      <strong>{t("label.imei")}</strong> {selectedDebtor.imei}
                    </p>
                  )}
                </div>

                {selectedDebtor.notes && (
                  <div>
                    <h4 className="font-semibold mb-2">Примечания</h4>
                    <p className="text-sm text-gray-600">
                      {selectedDebtor.notes}
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="financial" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">Общий долг</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-red-600">
                        {formatCurrency(selectedDebtor.totalDebt)}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">
                        Текущая просрочка
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-orange-600">
                        {formatCurrency(selectedDebtor.currentOverdue)}
                      </p>
                      <p className="text-sm text-gray-600">
                        Дней просрочки: {selectedDebtor.overdueDays}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">
                      Максимальная просрочка
                    </h4>
                    <p className="text-lg font-semibold text-red-600">
                      {formatCurrency(selectedDebtor.maxOverdue)}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Последний платеж</h4>
                    <p className="text-sm text-gray-600">
                      {selectedDebtor.lastPayment}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  {getStatusBadge(selectedDebtor.status)}
                  {getRiskBadge(selectedDebtor.riskLevel)}
                </div>
              </TabsContent>

              <TabsContent value="contacts" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">История контактов</h4>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Добавить контакт
                  </Button>
                </div>

                {selectedDebtor.contactHistory.length > 0 ? (
                  <div className="space-y-3">
                    {selectedDebtor.contactHistory.map((contact) => (
                      <div key={contact.id} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{contact.type}</Badge>
                            <Badge
                              variant={
                                contact.outcome === "successful"
                                  ? "default"
                                  : "destructive"
                              }
                            >
                              {contact.outcome}
                            </Badge>
                          </div>
                          <span className="text-sm text-gray-500">
                            {contact.date}
                          </span>
                        </div>
                        <p className="text-sm">{contact.notes}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Оператор: {contact.operator}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Phone className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>Контакты не найдены</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="history" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">История платежей</h4>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Добавить платеж
                  </Button>
                </div>

                {selectedDebtor.paymentHistory.length > 0 ? (
                  <div className="space-y-3">
                    {selectedDebtor.paymentHistory.map((payment) => (
                      <div key={payment.id} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">
                              {formatCurrency(payment.amount)}
                            </span>
                            <Badge variant="outline">{payment.method}</Badge>
                            <Badge
                              variant={
                                payment.status === "completed"
                                  ? "default"
                                  : "destructive"
                              }
                            >
                              {payment.status}
                            </Badge>
                          </div>
                          <span className="text-sm text-gray-500">
                            {payment.date}
                          </span>
                        </div>
                        {payment.notes && (
                          <p className="text-sm text-gray-600">
                            {payment.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <CreditCard className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>История платежей не найдена</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}

      {/* Upload/Edit Modal */}
      {showUploadModal && (
        <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {isEditing ? "Редактировать должника" : "Добавить должника"}
              </DialogTitle>
              <DialogDescription>
                {isEditing
                  ? "Обновите информацию о должнике"
                  : "Введите данные нового должника"}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contractNumber">Номер договора *</Label>
                  <Input
                    id="contractNumber"
                    value={uploadData.contractNumber || ""}
                    onChange={(e) =>
                      setUploadData({
                        ...uploadData,
                        contractNumber: e.target.value,
                      })
                    }
                    placeholder={t("label.con_2024_001")}
                  />
                </div>

                <div>
                  <Label htmlFor="fullName">ФИО *</Label>
                  <Input
                    id="fullName"
                    value={uploadData.fullName || ""}
                    onChange={(e) =>
                      setUploadData({ ...uploadData, fullName: e.target.value })
                    }
                    placeholder={t("label.text")}
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Телефон *</Label>
                  <Input
                    id="phone"
                    value={uploadData.phone || ""}
                    onChange={(e) =>
                      setUploadData({ ...uploadData, phone: e.target.value })
                    }
                    placeholder={t("label.998901234567")}
                  />
                </div>

                <div>
                  <Label htmlFor="email">{t("label.email")}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={uploadData.email || ""}
                    onChange={(e) =>
                      setUploadData({ ...uploadData, email: e.target.value })
                    }
                    placeholder={t("label.example_email_com")}
                  />
                </div>

                <div>
                  <Label htmlFor="pinfl">ПИНФЛ *</Label>
                  <Input
                    id="pinfl"
                    value={uploadData.pinfl || ""}
                    onChange={(e) =>
                      setUploadData({ ...uploadData, pinfl: e.target.value })
                    }
                    placeholder={t("label.12345678901234")}
                  />
                </div>

                <div>
                  <Label htmlFor="passportSeries">Серия и номер паспорта</Label>
                  <Input
                    id="passportSeries"
                    value={uploadData.passportSeries || ""}
                    onChange={(e) =>
                      setUploadData({
                        ...uploadData,
                        passportSeries: e.target.value,
                      })
                    }
                    placeholder={t("label.aa1234567")}
                  />
                </div>

                <div>
                  <Label htmlFor="birthDate">Дата рождения</Label>
                  <Input
                    id="birthDate"
                    type="date"
                    value={uploadData.birthDate || ""}
                    onChange={(e) =>
                      setUploadData({
                        ...uploadData,
                        birthDate: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="gender">Пол</Label>
                  <Select
                    value={uploadData.gender || ""}
                    onValueChange={(value) =>
                      setUploadData({ ...uploadData, gender: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.text")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Мужской">Мужской</SelectItem>
                      <SelectItem value="Женский">Женский</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="region">Регион</Label>
                  <Select
                    value={uploadData.region || ""}
                    onValueChange={(value) =>
                      setUploadData({ ...uploadData, region: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("message.text")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ташкент">Ташкент</SelectItem>
                      <SelectItem value="Самарканд">Самарканд</SelectItem>
                      <SelectItem value="Бухара">Бухара</SelectItem>
                      <SelectItem value="Наманган">Наманган</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="district">Район</Label>
                  <Input
                    id="district"
                    value={uploadData.district || ""}
                    onChange={(e) =>
                      setUploadData({ ...uploadData, district: e.target.value })
                    }
                    placeholder={t("label.text")}
                  />
                </div>

                <div>
                  <Label htmlFor="totalDebt">Общий долг</Label>
                  <Input
                    id="totalDebt"
                    type="number"
                    value={uploadData.totalDebt || ""}
                    onChange={(e) =>
                      setUploadData({
                        ...uploadData,
                        totalDebt: parseFloat(e.target.value),
                      })
                    }
                    placeholder={t("label.0")}
                  />
                </div>

                <div>
                  <Label htmlFor="currentOverdue">Текущая просрочка</Label>
                  <Input
                    id="currentOverdue"
                    type="number"
                    value={uploadData.currentOverdue || ""}
                    onChange={(e) =>
                      setUploadData({
                        ...uploadData,
                        currentOverdue: parseFloat(e.target.value),
                      })
                    }
                    placeholder={t("label.0")}
                  />
                </div>

                <div>
                  <Label htmlFor="status">Статус</Label>
                  <Select
                    value={uploadData.status || ""}
                    onValueChange={(value) =>
                      setUploadData({ ...uploadData, status: value as any })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.text")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Активный</SelectItem>
                      <SelectItem value="inactive">Неактивный</SelectItem>
                      <SelectItem value="resolved">Решен</SelectItem>
                      <SelectItem value="critical">Критический</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="riskLevel">Уровень риска</Label>
                  <Select
                    value={uploadData.riskLevel || ""}
                    onValueChange={(value) =>
                      setUploadData({ ...uploadData, riskLevel: value as any })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.text")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Низкий</SelectItem>
                      <SelectItem value="medium">Средний</SelectItem>
                      <SelectItem value="high">Высокий</SelectItem>
                      <SelectItem value="critical">Критический</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="address">Адрес</Label>
                <Input
                  id="address"
                  value={uploadData.address || ""}
                  onChange={(e) =>
                    setUploadData({ ...uploadData, address: e.target.value })
                  }
                  placeholder={t("label.123_45")}
                />
              </div>

              <div>
                <Label htmlFor="notes">Примечания</Label>
                <Textarea
                  id="notes"
                  value={uploadData.notes || ""}
                  onChange={(e) =>
                    setUploadData({ ...uploadData, notes: e.target.value })
                  }
                  placeholder={t("label.text")}
                  rows={3}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowUploadModal(false)}
                >
                  Отмена
                </Button>
                <Button
                  onClick={() => handleUploadData(uploadData)}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  {isEditing ? "Обновить" : "Добавить"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default DebtorSearchUploadView;
