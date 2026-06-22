import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "./ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Button } from "./ui/button";
import { useLanguage } from "../contexts/LanguageContext";
import { ReportNavigation } from "./ReportNavigation";
import { Target, DollarSign, Activity, Users } from "lucide-react";

interface PromiseToPayData {
  collectorName: string;
  status: string;
  date: string;
  amount: string;
}

export const PromiseToPayReport: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<PromiseToPayData[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData([
          {
            collectorName: "John Doe",
            status: "Collected",
            date: "2023-10-20",
            amount: "$500",
          },
          {
            collectorName: "Jane Smith",
            status: "Pending",
            date: "2023-10-22",
            amount: "$750",
          },
          {
            collectorName: "Peter Jones",
            status: "Missed",
            date: "2023-10-18",
            amount: "$300",
          },
        ]);
      } catch (err) {
        setError(t("message.failed_to_fetch_promise_to_pay_report"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const relatedReports = [
    {
      path: "/customer-behavior",
      title: t("message.customer_behavior_report"),
      icon: Users,
    },
    {
      path: "/payment-history",
      title: t("button.payment_history"),
      icon: DollarSign,
    },
    {
      path: "/recovery-summary",
      title: t("message.recovery_summary_report"),
      icon: Target,
    },
    {
      path: "/daily-activity",
      title: t("button.daily_activity"),
      icon: Activity,
    },
  ];

  return (
    <div className="space-y-6">
      <ReportNavigation
        currentReport="/promise-to-pay"
        relatedReports={relatedReports}
      />

      <Card>
        <CardHeader>
          <CardTitle>{t("label.promise_to_pay_report_title")}</CardTitle>
          <CardDescription>
            {t("label.promise_to_pay_report_description")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700">
                {t("label.collector")}
              </label>
              <Select>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("label.all_collectors")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t("label.all_collectors")}
                  </SelectItem>
                  <SelectItem value="john_doe">{t("label.john_doe")}</SelectItem>
                  <SelectItem value="jane_smith">{t("label.jane_smith")}</SelectItem>
                  <SelectItem value="peter_jones">{t("label.peter_jones")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700">
                {t("label.status")}
              </label>
              <Select>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("label.label_all_statuses")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t("label.label_all_statuses")}
                  </SelectItem>
                  <SelectItem value="collected">
                    {t("label.collected")}
                  </SelectItem>
                  <SelectItem value="pending">
                    {t("label.pending")}
                  </SelectItem>
                  <SelectItem value="missed">{t("label.missed")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700">
                {t("button.date_range")}
              </label>
              <Select>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("label.all_time")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_time">
                    {t("label.all_time")}
                  </SelectItem>
                  <SelectItem value="last_7_days">
                    {t("label.last_7_days")}
                  </SelectItem>
                  <SelectItem value="last_30_days">
                    {t("label.last_30_days")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-md">
              {t("button.hard_collection_actions_generate_report")}
            </Button>
          </div>

          {loading && (
            <p>{t("label.loading_promise_to_pay_report")}</p>
          )}
          {error && <p className="text-red-500">{error}</p>}
          {data && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("label.collector_name")}</TableHead>
                  <TableHead>{t("label.status")}</TableHead>
                  <TableHead>{t("button.label_date")}</TableHead>
                  <TableHead>{t("label.amount")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((ptp, index) => (
                  <TableRow key={index}>
                    <TableCell>{ptp.collectorName}</TableCell>
                    <TableCell>{ptp.status}</TableCell>
                    <TableCell>{ptp.date}</TableCell>
                    <TableCell>{ptp.amount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
