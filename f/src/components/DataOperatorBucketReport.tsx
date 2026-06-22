/**
 * KPI PAGE - DATA OPERATOR BUCKET REPORT
 * 
 * This component displays comprehensive KPI metrics for debt collectors across different age buckets.
 * 
 * KEY CONCEPTS:
 * - Buckets: Age ranges of debt (0-30, 31-60, 61-90, 91-120+ days)
 * - KPI: Key Performance Indicators measuring collector effectiveness
 * - Bonus: Performance-based compensation calculated from KPI scores
 * 
 * MAIN CALCULATIONS:
 * 1. Contact Rate = (Total Contactable / Total Calls) × 100
 * 2. PTP Rate = (Total PTP / Total Contactable) × 100
 * 3. PTP Kept Rate = (Total Paid / Total PTP) × 100
 * 4. Collection Rate = (Amount Paid / Amount PTP) × 100
 * 5. Total KPI % = Average of all 5 KPI scores
 * 6. Bonus = Bonus Base × (Total KPI % / 100)
 * 
 * For detailed documentation, see: KPI_PAGE_DOCUMENTATION.md
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { ReportNavigation } from './ReportNavigation';
import { 
  ArrowLeft, 
  Download,
  RefreshCw,
  Filter,
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Phone,
  Users,
  Target,
  Award,
  Percent,
  CheckCircle
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

/**
 * Interface defining the structure of bucket performance data
 * Each bucket contains metrics for a specific debt age range
 */
interface BucketData {
  operator: string; // Collector name
  bucket_0_30: {
    // RAW METRICS
    calls: number;                  // Total calls made in date range
    contacts: number;                // Successful contacts with debtors
    ptp: number;                     // Count of Payment Promises obtained
    ptp_kept: number;                // Count of promises actually fulfilled
    amount_collected: number;        // Sum of actual payments received (UZS)
    correct_total: number;           // Debtors who paid after making PTP
    
    // PERFORMANCE RATES (%)
    contact_rate: number;            // (contacts / calls) × 100
    ptp_rate: number;                // (ptp / contacts) × 100
    ptp_kept_rate: number;           // (ptp_kept / ptp) × 100
    collection_rate: number;         // (amount_collected / amount_ptp) × 100
    quality: number;                 // Call quality score from audits (0-100)
    
    // KPI SCORES (0-100)
    kpi_contact: number;             // KPI score for contact rate
    kpi_ptp_rate: number;            // KPI score for PTP rate
    kpi_ptp_kept: number;            // KPI score for PTP kept rate
    kpi_collection: number;          // KPI score for collection rate
    kpi_quality: number;             // KPI score for quality
    
    // FINAL CALCULATIONS
    total_kpi: number;               // Average of all 5 KPI scores
    bonus_base: number;              // Base bonus amount (UZS)
    bonus: number;                   // Earned bonus = bonus_base × (total_kpi / 100)
  };
  bucket_31_60: {
    calls: number;
    contacts: number;
    ptp: number;
    ptp_kept: number;
    amount_collected: number;
    correct_total: number;
    contact_rate: number;
    ptp_rate: number;
    ptp_kept_rate: number;
    collection_rate: number;
    quality: number;
    kpi_contact: number;
    kpi_ptp_rate: number;
    kpi_ptp_kept: number;
    kpi_collection: number;
    kpi_quality: number;
    total_kpi: number;
    bonus_base: number;
    bonus: number;
  };
  bucket_61_90: {
    calls: number;
    contacts: number;
    ptp: number;
    ptp_kept: number;
    amount_collected: number;
    correct_total: number;
    contact_rate: number;
    ptp_rate: number;
    ptp_kept_rate: number;
    collection_rate: number;
    quality: number;
    kpi_contact: number;
    kpi_ptp_rate: number;
    kpi_ptp_kept: number;
    kpi_collection: number;
    kpi_quality: number;
    total_kpi: number;
    bonus_base: number;
    bonus: number;
  };
  bucket_91_120: {
    calls: number;
    contacts: number;
    ptp: number;
    ptp_kept: number;
    amount_collected: number;
    correct_total: number;
    contact_rate: number;
    ptp_rate: number;
    ptp_kept_rate: number;
    collection_rate: number;
    quality: number;
    kpi_contact: number;
    kpi_ptp_rate: number;
    kpi_ptp_kept: number;
    kpi_collection: number;
    kpi_quality: number;
    total_kpi: number;
    bonus_base: number;
    bonus: number;
  };
  total: {
    calls: number;
    contacts: number;
    ptp: number;
    ptp_kept: number;
    amount_collected: number;
    total_kpi: number;
    total_bonus: number;
  };
}

const DataOperatorBucketReport: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedOperator, setSelectedOperator] = useState('all');
  const [selectedBucket, setSelectedBucket] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  // Mock data - replace with actual API call
  const operatorData: BucketData[] = [
    {
      operator: 'Alice Johnson',
      bucket_0_30: {
        calls: 450, contacts: 380, ptp: 285, ptp_kept: 228, amount_collected: 12500000,
        correct_total: 380, contact_rate: 84.4, ptp_rate: 75.0, ptp_kept_rate: 80.0,
        collection_rate: 65.8, quality: 92, kpi_contact: 95, kpi_ptp_rate: 90,
        kpi_ptp_kept: 88, kpi_collection: 85, kpi_quality: 92, total_kpi: 90,
        bonus_base: 500000, bonus: 450000
      },
      bucket_31_60: {
        calls: 380, contacts: 310, ptp: 220, ptp_kept: 165, amount_collected: 8200000,
        correct_total: 310, contact_rate: 81.6, ptp_rate: 71.0, ptp_kept_rate: 75.0,
        collection_rate: 58.2, quality: 88, kpi_contact: 92, kpi_ptp_rate: 85,
        kpi_ptp_kept: 82, kpi_collection: 78, kpi_quality: 88, total_kpi: 85,
        bonus_base: 400000, bonus: 340000
      },
      bucket_61_90: {
        calls: 320, contacts: 245, ptp: 165, ptp_kept: 115, amount_collected: 5800000,
        correct_total: 245, contact_rate: 76.6, ptp_rate: 67.3, ptp_kept_rate: 69.7,
        collection_rate: 52.4, quality: 85, kpi_contact: 88, kpi_ptp_rate: 80,
        kpi_ptp_kept: 78, kpi_collection: 72, kpi_quality: 85, total_kpi: 80,
        bonus_base: 350000, bonus: 280000
      },
      bucket_91_120: {
        calls: 280, contacts: 195, ptp: 125, ptp_kept: 80, amount_collected: 3500000,
        correct_total: 195, contact_rate: 69.6, ptp_rate: 64.1, ptp_kept_rate: 64.0,
        collection_rate: 45.7, quality: 82, kpi_contact: 82, kpi_ptp_rate: 75,
        kpi_ptp_kept: 72, kpi_collection: 65, kpi_quality: 82, total_kpi: 75,
        bonus_base: 300000, bonus: 225000
      },
      total: {
        calls: 1430, contacts: 1130, ptp: 795, ptp_kept: 588,
        amount_collected: 30000000, total_kpi: 82.5, total_bonus: 1295000
      }
    },
    {
      operator: 'Bob Smith',
      bucket_0_30: {
        calls: 420, contacts: 340, ptp: 255, ptp_kept: 195, amount_collected: 10800000,
        correct_total: 340, contact_rate: 81.0, ptp_rate: 75.0, ptp_kept_rate: 76.5,
        collection_rate: 62.5, quality: 89, kpi_contact: 92, kpi_ptp_rate: 88,
        kpi_ptp_kept: 85, kpi_collection: 82, kpi_quality: 89, total_kpi: 87,
        bonus_base: 500000, bonus: 435000
      },
      bucket_31_60: {
        calls: 360, contacts: 285, ptp: 200, ptp_kept: 145, amount_collected: 7500000,
        correct_total: 285, contact_rate: 79.2, ptp_rate: 70.2, ptp_kept_rate: 72.5,
        collection_rate: 55.8, quality: 86, kpi_contact: 90, kpi_ptp_rate: 83,
        kpi_ptp_kept: 80, kpi_collection: 75, kpi_quality: 86, total_kpi: 83,
        bonus_base: 400000, bonus: 332000
      },
      bucket_61_90: {
        calls: 300, contacts: 220, ptp: 145, ptp_kept: 98, amount_collected: 5200000,
        correct_total: 220, contact_rate: 73.3, ptp_rate: 65.9, ptp_kept_rate: 67.6,
        collection_rate: 49.5, quality: 83, kpi_contact: 85, kpi_ptp_rate: 78,
        kpi_ptp_kept: 75, kpi_collection: 68, kpi_quality: 83, total_kpi: 78,
        bonus_base: 350000, bonus: 273000
      },
      bucket_91_120: {
        calls: 260, contacts: 175, ptp: 110, ptp_kept: 68, amount_collected: 3100000,
        correct_total: 175, contact_rate: 67.3, ptp_rate: 62.9, ptp_kept_rate: 61.8,
        collection_rate: 42.8, quality: 80, kpi_contact: 80, kpi_ptp_rate: 72,
        kpi_ptp_kept: 68, kpi_collection: 62, kpi_quality: 80, total_kpi: 72,
        bonus_base: 300000, bonus: 216000
      },
      total: {
        calls: 1340, contacts: 1020, ptp: 710, ptp_kept: 506,
        amount_collected: 26600000, total_kpi: 80, total_bonus: 1256000
      }
    },
    {
      operator: 'Carol Davis',
      bucket_0_30: {
        calls: 480, contacts: 410, ptp: 315, ptp_kept: 265, amount_collected: 14200000,
        correct_total: 410, contact_rate: 85.4, ptp_rate: 76.8, ptp_kept_rate: 84.1,
        collection_rate: 68.5, quality: 94, kpi_contact: 97, kpi_ptp_rate: 92,
        kpi_ptp_kept: 92, kpi_collection: 88, kpi_quality: 94, total_kpi: 93,
        bonus_base: 500000, bonus: 465000
      },
      bucket_31_60: {
        calls: 400, contacts: 335, ptp: 245, ptp_kept: 190, amount_collected: 9100000,
        correct_total: 335, contact_rate: 83.8, ptp_rate: 73.1, ptp_kept_rate: 77.6,
        collection_rate: 61.2, quality: 91, kpi_contact: 95, kpi_ptp_rate: 88,
        kpi_ptp_kept: 85, kpi_collection: 82, kpi_quality: 91, total_kpi: 88,
        bonus_base: 400000, bonus: 352000
      },
      bucket_61_90: {
        calls: 340, contacts: 270, ptp: 185, ptp_kept: 135, amount_collected: 6500000,
        correct_total: 270, contact_rate: 79.4, ptp_rate: 68.5, ptp_kept_rate: 73.0,
        collection_rate: 55.6, quality: 87, kpi_contact: 90, kpi_ptp_rate: 82,
        kpi_ptp_kept: 80, kpi_collection: 75, kpi_quality: 87, total_kpi: 83,
        bonus_base: 350000, bonus: 290500
      },
      bucket_91_120: {
        calls: 300, contacts: 215, ptp: 140, ptp_kept: 95, amount_collected: 4000000,
        correct_total: 215, contact_rate: 71.7, ptp_rate: 65.1, ptp_kept_rate: 67.9,
        collection_rate: 48.4, quality: 84, kpi_contact: 85, kpi_ptp_rate: 78,
        kpi_ptp_kept: 75, kpi_collection: 68, kpi_quality: 84, total_kpi: 78,
        bonus_base: 300000, bonus: 234000
      },
      total: {
        calls: 1520, contacts: 1230, ptp: 885, ptp_kept: 685,
        amount_collected: 33800000, total_kpi: 85.5, total_bonus: 1341500
      }
    }
  ];

  /**
   * Format currency amounts in UZS (Uzbekistan Som)
   * Converts large numbers to millions (M) for readability
   * 
   * @param amount - Amount in UZS
   * @returns Formatted string (e.g., "12.5M UZS" or "500,000 UZS")
   */
  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M UZS`;
    }
    return `${amount.toLocaleString()} UZS`;
  };

  /**
   * Get performance badge based on value and type
   * 
   * @param value - The performance value (percentage)
   * @param type - 'rate' (for performance rates) or 'kpi' (for KPI scores)
   * @returns Badge component with appropriate color and text
   * 
   * THRESHOLDS:
   * - Rate: 70% base, 80%+ = Excellent, 70-79% = Good, 60-69% = Average, <60% = Needs Improvement
   * - KPI: 80% base, 90%+ = Excellent, 80-89% = Good, 70-79% = Average, <70% = Needs Improvement
   */
  const getPerformanceBadge = (value: number, type: 'rate' | 'kpi') => {
    
    const threshold = type === 'rate' ? 70 : 80;
    if (value >= threshold + 10) return <Badge className="bg-green-500">{t("label.excellent")}</Badge>;
    if (value >= threshold) return <Badge className="bg-blue-500">{t("label.good")}</Badge>;
    if (value >= threshold - 10) return <Badge className="bg-yellow-500">{t("label.average")}</Badge>;
    return <Badge className="bg-red-500">{t("label.needs_improvement")}</Badge>;
  };

  const handleExport = () => {
    // Export functionality
    console.log('Exporting data...');
  };

  /**
   * Export specific bucket data to CSV file
   * Creates a downloadable CSV file with all metrics for the selected bucket
   * 
   * @param bucketName - Name of bucket to export ('0-30', '31-60', '61-90', '91-120', or 'summary')
   * 
   * CSV COLUMNS:
   * - Summary: Operator, Total Calls, Total Contacts, Total PTP, Total PTP Kept, 
   *            Total Amount Collected, Total KPI %, Total Bonus
   * - Bucket: All metrics including rates, KPI scores, and bonus calculations
   */
  const exportBucketToCSV = (bucketName: string) => {
    let csvContent = '';
    let data: any[] = [];
    
    if (bucketName === 'summary') {
      // Summary export - aggregated totals across all buckets
      csvContent = 'Operator,Total Calls,Total Contacts,Total PTP,Total PTP Kept,Total Amount Collected,Total KPI %,Total Bonus\n';
      data = operatorData.map(op => [
        op.operator,
        op.total.calls,
        op.total.contacts,
        op.total.ptp,
        op.total.ptp_kept,
        op.total.amount_collected,
        op.total.total_kpi,
        op.total.total_bonus
      ]);
    } else {
      // Bucket-specific export - detailed metrics for one bucket
      csvContent = 'Operator,Calls,Contacts,PTP,PTP Kept,Amount Collected,Correct Total,Contact Rate,PTP Rate,PTP Kept %,Collection Rate,Quality,KPI Contact,KPI PTP Rate,KPI PTP Kept,KPI Collection,KPI Quality,Total KPI %,Bonus Base,Bonus\n';
      
      data = operatorData.map(op => {
        const bucket = bucketName === '0-30' ? op.bucket_0_30 :
                      bucketName === '31-60' ? op.bucket_31_60 :
                      bucketName === '61-90' ? op.bucket_61_90 :
                      op.bucket_91_120;
        
        return [
          op.operator,
          bucket.calls,
          bucket.contacts,
          bucket.ptp,
          bucket.ptp_kept,
          bucket.amount_collected,
          bucket.correct_total,
          bucket.contact_rate,
          bucket.ptp_rate,
          bucket.ptp_kept_rate,
          bucket.collection_rate,
          bucket.quality,
          bucket.kpi_contact,
          bucket.kpi_ptp_rate,
          bucket.kpi_ptp_kept,
          bucket.kpi_collection,
          bucket.kpi_quality,
          bucket.total_kpi,
          bucket.bonus_base,
          bucket.bonus
        ];
      });
    }
    
    // Add data rows
    data.forEach(row => {
      csvContent += row.join(',') + '\n';
    });
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `KPI_Report_${bucketName}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1000);
  };

  /**
   * CHART DATA PREPARATION
   * Transforms raw operator data into chart-friendly format
   */
  
  // Bucket Comparison Chart Data
  // Shows amount collected (in millions) across all buckets for each operator
  const bucketComparisonData = operatorData.map(op => ({
    name: op.operator,
    '0-30': op.bucket_0_30.amount_collected / 1000000,      // Convert to millions
    '31-60': op.bucket_31_60.amount_collected / 1000000,
    '61-90': op.bucket_61_90.amount_collected / 1000000,
    '91-120': op.bucket_91_120.amount_collected / 1000000
  }));

  // KPI Comparison Chart Data
  // Shows average performance rates across all buckets for each operator
  const kpiComparisonData = operatorData.map(op => ({
    name: op.operator,
    // Calculate average contact rate across all buckets
    'Contact Rate': ((op.bucket_0_30.contact_rate + op.bucket_31_60.contact_rate + op.bucket_61_90.contact_rate + op.bucket_91_120.contact_rate) / 4).toFixed(1),
    // Calculate average PTP rate across all buckets
    'PTP Rate': ((op.bucket_0_30.ptp_rate + op.bucket_31_60.ptp_rate + op.bucket_61_90.ptp_rate + op.bucket_91_120.ptp_rate) / 4).toFixed(1),
    // Calculate average collection rate across all buckets
    'Collection Rate': ((op.bucket_0_30.collection_rate + op.bucket_31_60.collection_rate + op.bucket_61_90.collection_rate + op.bucket_91_120.collection_rate) / 4).toFixed(1)
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  return (
    <div className="space-y-6 p-6">
      {/* Navigation */}
      <ReportNavigation  currentReport={t("label.currentreport")}/>

      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Target className="h-8 w-8 text-blue-600" />
                {t("message.kpi_page")}
              </CardTitle>
            </div>
            <div className="flex items-center space-x-3 mt-4 md:mt-0">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRefresh}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                {t("button.refresh")}
              </Button>
              <Button variant="default" size="sm" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                {t("button.export")}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">{t("label.period")}</label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">{t("label.today")}</SelectItem>
                  <SelectItem value="week">{t("label.this_week")}</SelectItem>
                  <SelectItem value="month">{t("label.this_month")}</SelectItem>
                  <SelectItem value="quarter">{t("label.this_quarter")}</SelectItem>
                  <SelectItem value="year">{t("label.this_year")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">{t("label.operator")}</label>
              <Select value={selectedOperator} onValueChange={setSelectedOperator}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("button.all_operators")}</SelectItem>
                  {operatorData.map(op => (
                    <SelectItem key={op.operator} value={op.operator}>{op.operator}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">{t("label.bucket")}</label>
              <Select value={selectedBucket} onValueChange={setSelectedBucket}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("label.all_buckets")}</SelectItem>
                  <SelectItem value="0-30">{t("label.0_30_days")}</SelectItem>
                  <SelectItem value="31-60">{t("label.31_60_days")}</SelectItem>
                  <SelectItem value="61-90">{t("label.61_90_days")}</SelectItem>
                  <SelectItem value="91-120">{t("label.91_120_days")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button variant="outline" className="w-full">
                <Filter className="h-4 w-4 mr-2" />
                {t("button.apply_filters")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700">{t("label.total_calls")}</p>
                <p className="text-3xl font-bold text-blue-900">
                  {operatorData.reduce((sum, op) => sum + op.total.calls, 0).toLocaleString()}
                </p>
              </div>
              <Phone className="h-10 w-10 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-700">{t("label.total_collected")}</p>
                <p className="text-3xl font-bold text-green-900">
                  {formatCurrency(operatorData.reduce((sum, op) => sum + op.total.amount_collected, 0))}
                </p>
              </div>
              <DollarSign className="h-10 w-10 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-700">{t("label.avg_kpi_score")}</p>
                <p className="text-3xl font-bold text-purple-900">
                  {(operatorData.reduce((sum, op) => sum + op.total.total_kpi, 0) / operatorData.length).toFixed(1)}%
                </p>
              </div>
              <Award className="h-10 w-10 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-700">{t("label.total_bonus")}</p>
                <p className="text-3xl font-bold text-orange-900">
                  {formatCurrency(operatorData.reduce((sum, op) => sum + op.total.total_bonus, 0))}
                </p>
              </div>
              <DollarSign className="h-10 w-10 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("label.collection_by_bucket")}</CardTitle>
            <CardDescription>{t("label.amount_collected_across_different_age_buckets")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={bucketComparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="0-30" fill="#0088FE" name="0-30 Days" />
                <Bar dataKey="31-60" fill="#00C49F" name="31-60 Days" />
                <Bar dataKey="61-90" fill="#FFBB28" name="61-90 Days" />
                <Bar dataKey="91-120" fill="#FF8042" name="91-120 Days" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("label.kpi_comparison")}</CardTitle>
            <CardDescription>{t("label.performance_metrics_across_operators")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={kpiComparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Contact Rate" stroke="#8884d8" strokeWidth={2} />
                <Line type="monotone" dataKey="PTP Rate" stroke="#82ca9d" strokeWidth={2} />
                <Line type="monotone" dataKey="Collection Rate" stroke="#ffc658" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Table */}
      <Tabs defaultValue="0-30" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="0-30">{t("label.0_30_days")}</TabsTrigger>
          <TabsTrigger value="31-60">{t("label.31_60_days")}</TabsTrigger>
          <TabsTrigger value="61-90">{t("label.61_90_days")}</TabsTrigger>
          <TabsTrigger value="91-120">{t("label.91_120_days")}</TabsTrigger>
          <TabsTrigger value="summary">{t("label.summary")}</TabsTrigger>
        </TabsList>

        {/* 0-30 Days Bucket */}
        <TabsContent value="0-30">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{t("label.0_30_days_bucket_performance")}</CardTitle>
                  <CardDescription>{t("label.detailed_metrics_for_accounts_0_30_days_past_due")}</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => exportBucketToCSV('0-30')}>
                  <Download className="h-4 w-4 mr-2" />
                  {t("button.call_log_actions_download_button")}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky left-0 bg-white z-10">{t("label.operator")}</TableHead>
                      <TableHead className="text-right">{t("label.calls")}</TableHead>
                      <TableHead className="text-right">{t("label.contacts")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_kept")}</TableHead>
                      <TableHead className="text-right">{t("label.amount_collected")}</TableHead>
                      <TableHead className="text-right">{t("label.correct_total")}</TableHead>
                      <TableHead className="text-right">{t("label.contact_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_kept_tbtep5")}</TableHead>
                      <TableHead className="text-right">{t("label.collection_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.quality")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_contact")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_ptp_rate")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_ptp_kept")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_collection")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_quality")}</TableHead>
                      <TableHead className="text-right bg-purple-50 font-bold">{t("label.total_kpi")}</TableHead>
                      <TableHead className="text-right bg-green-50">{t("label.bonus_base")}</TableHead>
                      <TableHead className="text-right bg-green-50 font-bold">{t("label.bonus")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {operatorData.map((op) => (
                      <TableRow key={op.operator}>
                        <TableCell className="font-medium sticky left-0 bg-white z-10">{op.operator}</TableCell>
                        <TableCell className="text-right">{op.bucket_0_30.calls}</TableCell>
                        <TableCell className="text-right">{op.bucket_0_30.contacts}</TableCell>
                        <TableCell className="text-right">{op.bucket_0_30.ptp}</TableCell>
                        <TableCell className="text-right">{op.bucket_0_30.ptp_kept}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(op.bucket_0_30.amount_collected)}</TableCell>
                        <TableCell className="text-right">{op.bucket_0_30.correct_total}</TableCell>
                        <TableCell className="text-right">{op.bucket_0_30.contact_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_0_30.ptp_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_0_30.ptp_kept_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_0_30.collection_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_0_30.quality}%</TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_0_30.kpi_contact >= 80 ? "default" : "secondary"}>
                            {op.bucket_0_30.kpi_contact}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_0_30.kpi_ptp_rate >= 80 ? "default" : "secondary"}>
                            {op.bucket_0_30.kpi_ptp_rate}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_0_30.kpi_ptp_kept >= 80 ? "default" : "secondary"}>
                            {op.bucket_0_30.kpi_ptp_kept}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_0_30.kpi_collection >= 80 ? "default" : "secondary"}>
                            {op.bucket_0_30.kpi_collection}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_0_30.kpi_quality >= 80 ? "default" : "secondary"}>
                            {op.bucket_0_30.kpi_quality}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-purple-50">
                          <div className="flex items-center justify-end gap-2">
                            <span className="font-bold text-purple-700">{op.bucket_0_30.total_kpi}%</span>
                            {getPerformanceBadge(op.bucket_0_30.total_kpi, 'kpi')}
                          </div>
                        </TableCell>
                        <TableCell className="text-right bg-green-50">{formatCurrency(op.bucket_0_30.bonus_base)}</TableCell>
                        <TableCell className="text-right bg-green-50 font-bold text-green-700">
                          {formatCurrency(op.bucket_0_30.bonus)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 31-60 Days Bucket */}
        <TabsContent value="31-60">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{t("label.31_60_days_bucket_performance")}</CardTitle>
                  <CardDescription>{t("label.detailed_metrics_for_accounts_31_60_days_past_due")}</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => exportBucketToCSV('31-60')}>
                  <Download className="h-4 w-4 mr-2" />
                  {t("button.call_log_actions_download_button")}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky left-0 bg-white z-10">{t("label.operator")}</TableHead>
                      <TableHead className="text-right">{t("label.calls")}</TableHead>
                      <TableHead className="text-right">{t("label.contacts")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_kept")}</TableHead>
                      <TableHead className="text-right">{t("label.amount_collected")}</TableHead>
                      <TableHead className="text-right">{t("label.correct_total")}</TableHead>
                      <TableHead className="text-right">{t("label.contact_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_kept_tbtep5")}</TableHead>
                      <TableHead className="text-right">{t("label.collection_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.quality")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_contact")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_ptp_rate")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_ptp_kept")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_collection")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_quality")}</TableHead>
                      <TableHead className="text-right bg-purple-50 font-bold">{t("label.total_kpi")}</TableHead>
                      <TableHead className="text-right bg-green-50">{t("label.bonus_base")}</TableHead>
                      <TableHead className="text-right bg-green-50 font-bold">{t("label.bonus")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {operatorData.map((op) => (
                      <TableRow key={op.operator}>
                        <TableCell className="font-medium sticky left-0 bg-white z-10">{op.operator}</TableCell>
                        <TableCell className="text-right">{op.bucket_31_60.calls}</TableCell>
                        <TableCell className="text-right">{op.bucket_31_60.contacts}</TableCell>
                        <TableCell className="text-right">{op.bucket_31_60.ptp}</TableCell>
                        <TableCell className="text-right">{op.bucket_31_60.ptp_kept}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(op.bucket_31_60.amount_collected)}</TableCell>
                        <TableCell className="text-right">{op.bucket_31_60.correct_total}</TableCell>
                        <TableCell className="text-right">{op.bucket_31_60.contact_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_31_60.ptp_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_31_60.ptp_kept_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_31_60.collection_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_31_60.quality}%</TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_31_60.kpi_contact >= 80 ? "default" : "secondary"}>
                            {op.bucket_31_60.kpi_contact}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_31_60.kpi_ptp_rate >= 80 ? "default" : "secondary"}>
                            {op.bucket_31_60.kpi_ptp_rate}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_31_60.kpi_ptp_kept >= 80 ? "default" : "secondary"}>
                            {op.bucket_31_60.kpi_ptp_kept}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_31_60.kpi_collection >= 80 ? "default" : "secondary"}>
                            {op.bucket_31_60.kpi_collection}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_31_60.kpi_quality >= 80 ? "default" : "secondary"}>
                            {op.bucket_31_60.kpi_quality}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-purple-50">
                          <div className="flex items-center justify-end gap-2">
                            <span className="font-bold text-purple-700">{op.bucket_31_60.total_kpi}%</span>
                            {getPerformanceBadge(op.bucket_31_60.total_kpi, 'kpi')}
                          </div>
                        </TableCell>
                        <TableCell className="text-right bg-green-50">{formatCurrency(op.bucket_31_60.bonus_base)}</TableCell>
                        <TableCell className="text-right bg-green-50 font-bold text-green-700">
                          {formatCurrency(op.bucket_31_60.bonus)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 61-90 Days Bucket */}
        <TabsContent value="61-90">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{t("label.61_90_days_bucket_performance")}</CardTitle>
                  <CardDescription>{t("label.detailed_metrics_for_accounts_61_90_days_past_due")}</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => exportBucketToCSV('61-90')}>
                  <Download className="h-4 w-4 mr-2" />
                  {t("button.call_log_actions_download_button")}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky left-0 bg-white z-10">{t("label.operator")}</TableHead>
                      <TableHead className="text-right">{t("label.calls")}</TableHead>
                      <TableHead className="text-right">{t("label.contacts")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_kept")}</TableHead>
                      <TableHead className="text-right">{t("label.amount_collected")}</TableHead>
                      <TableHead className="text-right">{t("label.correct_total")}</TableHead>
                      <TableHead className="text-right">{t("label.contact_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_kept_tbtep5")}</TableHead>
                      <TableHead className="text-right">{t("label.collection_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.quality")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_contact")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_ptp_rate")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_ptp_kept")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_collection")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_quality")}</TableHead>
                      <TableHead className="text-right bg-purple-50 font-bold">{t("label.total_kpi")}</TableHead>
                      <TableHead className="text-right bg-green-50">{t("label.bonus_base")}</TableHead>
                      <TableHead className="text-right bg-green-50 font-bold">{t("label.bonus")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {operatorData.map((op) => (
                      <TableRow key={op.operator}>
                        <TableCell className="font-medium sticky left-0 bg-white z-10">{op.operator}</TableCell>
                        <TableCell className="text-right">{op.bucket_61_90.calls}</TableCell>
                        <TableCell className="text-right">{op.bucket_61_90.contacts}</TableCell>
                        <TableCell className="text-right">{op.bucket_61_90.ptp}</TableCell>
                        <TableCell className="text-right">{op.bucket_61_90.ptp_kept}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(op.bucket_61_90.amount_collected)}</TableCell>
                        <TableCell className="text-right">{op.bucket_61_90.correct_total}</TableCell>
                        <TableCell className="text-right">{op.bucket_61_90.contact_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_61_90.ptp_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_61_90.ptp_kept_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_61_90.collection_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_61_90.quality}%</TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_61_90.kpi_contact >= 80 ? "default" : "secondary"}>
                            {op.bucket_61_90.kpi_contact}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_61_90.kpi_ptp_rate >= 80 ? "default" : "secondary"}>
                            {op.bucket_61_90.kpi_ptp_rate}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_61_90.kpi_ptp_kept >= 80 ? "default" : "secondary"}>
                            {op.bucket_61_90.kpi_ptp_kept}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_61_90.kpi_collection >= 80 ? "default" : "secondary"}>
                            {op.bucket_61_90.kpi_collection}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_61_90.kpi_quality >= 80 ? "default" : "secondary"}>
                            {op.bucket_61_90.kpi_quality}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-purple-50">
                          <div className="flex items-center justify-end gap-2">
                            <span className="font-bold text-purple-700">{op.bucket_61_90.total_kpi}%</span>
                            {getPerformanceBadge(op.bucket_61_90.total_kpi, 'kpi')}
                          </div>
                        </TableCell>
                        <TableCell className="text-right bg-green-50">{formatCurrency(op.bucket_61_90.bonus_base)}</TableCell>
                        <TableCell className="text-right bg-green-50 font-bold text-green-700">
                          {formatCurrency(op.bucket_61_90.bonus)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 91-120 Days Bucket */}
        <TabsContent value="91-120">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{t("label.91_120_days_bucket_performance")}</CardTitle>
                  <CardDescription>{t("label.detailed_metrics_for_accounts_91_120_days_past_due")}</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => exportBucketToCSV('91-120')}>
                  <Download className="h-4 w-4 mr-2" />
                  {t("button.call_log_actions_download_button")}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky left-0 bg-white z-10">{t("label.operator")}</TableHead>
                      <TableHead className="text-right">{t("label.calls")}</TableHead>
                      <TableHead className="text-right">{t("label.contacts")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_kept")}</TableHead>
                      <TableHead className="text-right">{t("label.amount_collected")}</TableHead>
                      <TableHead className="text-right">{t("label.correct_total")}</TableHead>
                      <TableHead className="text-right">{t("label.contact_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.ptp_kept_tbtep5")}</TableHead>
                      <TableHead className="text-right">{t("label.collection_rate")}</TableHead>
                      <TableHead className="text-right">{t("label.quality")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_contact")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_ptp_rate")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_ptp_kept")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_collection")}</TableHead>
                      <TableHead className="text-right bg-blue-50">{t("label.kpi_quality")}</TableHead>
                      <TableHead className="text-right bg-purple-50 font-bold">{t("label.total_kpi")}</TableHead>
                      <TableHead className="text-right bg-green-50">{t("label.bonus_base")}</TableHead>
                      <TableHead className="text-right bg-green-50 font-bold">{t("label.bonus")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {operatorData.map((op) => (
                      <TableRow key={op.operator}>
                        <TableCell className="font-medium sticky left-0 bg-white z-10">{op.operator}</TableCell>
                        <TableCell className="text-right">{op.bucket_91_120.calls}</TableCell>
                        <TableCell className="text-right">{op.bucket_91_120.contacts}</TableCell>
                        <TableCell className="text-right">{op.bucket_91_120.ptp}</TableCell>
                        <TableCell className="text-right">{op.bucket_91_120.ptp_kept}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(op.bucket_91_120.amount_collected)}</TableCell>
                        <TableCell className="text-right">{op.bucket_91_120.correct_total}</TableCell>
                        <TableCell className="text-right">{op.bucket_91_120.contact_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_91_120.ptp_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_91_120.ptp_kept_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_91_120.collection_rate.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{op.bucket_91_120.quality}%</TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_91_120.kpi_contact >= 80 ? "default" : "secondary"}>
                            {op.bucket_91_120.kpi_contact}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_91_120.kpi_ptp_rate >= 80 ? "default" : "secondary"}>
                            {op.bucket_91_120.kpi_ptp_rate}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_91_120.kpi_ptp_kept >= 80 ? "default" : "secondary"}>
                            {op.bucket_91_120.kpi_ptp_kept}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_91_120.kpi_collection >= 80 ? "default" : "secondary"}>
                            {op.bucket_91_120.kpi_collection}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-blue-50">
                          <Badge variant={op.bucket_91_120.kpi_quality >= 80 ? "default" : "secondary"}>
                            {op.bucket_91_120.kpi_quality}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right bg-purple-50">
                          <div className="flex items-center justify-end gap-2">
                            <span className="font-bold text-purple-700">{op.bucket_91_120.total_kpi}%</span>
                            {getPerformanceBadge(op.bucket_91_120.total_kpi, 'kpi')}
                          </div>
                        </TableCell>
                        <TableCell className="text-right bg-green-50">{formatCurrency(op.bucket_91_120.bonus_base)}</TableCell>
                        <TableCell className="text-right bg-green-50 font-bold text-green-700">
                          {formatCurrency(op.bucket_91_120.bonus)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Summary Tab */}
        <TabsContent value="summary">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{t("label.overall_performance_summary")}</CardTitle>
                  <CardDescription>{t("label.aggregated_metrics_across_all_buckets")}</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => exportBucketToCSV('summary')}>
                  <Download className="h-4 w-4 mr-2" />
                  {t("button.call_log_actions_download_button")}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("label.operator")}</TableHead>
                      <TableHead className="text-right">{t("label.total_calls")}</TableHead>
                      <TableHead className="text-right">{t("label.total_contacts")}</TableHead>
                      <TableHead className="text-right">{t("label.total_ptp")}</TableHead>
                      <TableHead className="text-right">{t("label.total_ptp_kept")}</TableHead>
                      <TableHead className="text-right">{t("label.total_collected")}</TableHead>
                      <TableHead className="text-right">{t("label.avg_kpi_score")}</TableHead>
                      <TableHead className="text-right">{t("label.total_bonus")}</TableHead>
                      <TableHead className="text-right">{t("button.performance")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {operatorData.map((op) => (
                      <TableRow key={op.operator}>
                        <TableCell className="font-medium">{op.operator}</TableCell>
                        <TableCell className="text-right">{op.total.calls}</TableCell>
                        <TableCell className="text-right">{op.total.contacts}</TableCell>
                        <TableCell className="text-right">{op.total.ptp}</TableCell>
                        <TableCell className="text-right">{op.total.ptp_kept}</TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(op.total.amount_collected)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {op.total.total_kpi.toFixed(1)}%
                            {getPerformanceBadge(op.total.total_kpi, 'kpi')}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-green-600">
                          {formatCurrency(op.total.total_bonus)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Progress value={op.total.total_kpi} className="w-20" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DataOperatorBucketReport;