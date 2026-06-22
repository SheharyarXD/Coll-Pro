import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/components/ui/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { ReportNavigation } from './ReportNavigation';
import { 
  ArrowLeft, 
  Home, 
  BarChart3, 
  Activity, 
  Users, 
  Target, 
  TrendingUp,
  TrendingDown,
  Award,
  Star,
  Download,
  RefreshCw,
  Filter,
  Calendar,
  GraduationCap,
  Edit,
  Save,
  X,
  Plus,
  MessageSquare,
  User,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar
} from 'recharts';

interface CollectorGradeData {
  id: string;
  collectorName: string;
  department: string;
  overallGrade: string;
  gradeScore: number;
  manualGrade?: string;
  manualScore?: number;
  isManualOverride: boolean;
  performanceMetrics: {
    collectionRate: number;
    contactRate: number;
    promiseToPayRate: number;
    customerSatisfaction: number;
    complianceScore: number;
  };
  monthlyTrend: Array<{
    month: string;
    grade: string;
    score: number;
  }>;
  strengths: string[];
  improvementAreas: string[];
  lastEvaluation: string;
  nextReview: string;
  manualComments?: string;
  gradedBy?: string;
  gradeDate?: string;
}

interface ManualGradeForm {
  collectorId: string;
  manualGrade: string;
  manualScore: number;
  comments: string;
  effectiveDate: string;
}

interface GradeDistribution {
  grade: string;
  count: number;
  percentage: number;
  color: string;
}

interface DepartmentGrade {
  department: string;
  averageGrade: string;
  averageScore: number;
  collectorCount: number;
  trend: 'up' | 'down' | 'stable';
}

export const GradeReport: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [data, setData] = useState<CollectorGradeData[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('current');
  const [activeTab, setActiveTab] = useState<string>('overview');
  
  // Manual grading states
  const [isManualGradeDialogOpen, setIsManualGradeDialogOpen] = useState<boolean>(false);
  const [selectedCollector, setSelectedCollector] = useState<CollectorGradeData | null>(null);
  const [manualGradeForm, setManualGradeForm] = useState<ManualGradeForm>({
    collectorId: '',
    manualGrade: '',
    manualScore: 0,
    comments: '',
    effectiveDate: new Date().toISOString().split('T')[0]
  });
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData([
          {
            id: "collector-001",
            collectorName: "John Doe",
            department: "Collections",
            overallGrade: "A",
            gradeScore: 92,
            isManualOverride: false,
            performanceMetrics: {
              collectionRate: 88,
              contactRate: 95,
              promiseToPayRate: 85,
              customerSatisfaction: 90,
              complianceScore: 98
            },
            monthlyTrend: [
              { month: "Jan", grade: "B+", score: 87 },
              { month: "Feb", grade: "A-", score: 89 },
              { month: "Mar", grade: "A", score: 92 },
              { month: "Apr", grade: "A", score: 94 },
              { month: "May", grade: "A", score: 92 }
            ],
            strengths: ["Excellent compliance", "High contact rate", "Strong customer relations"],
            improvementAreas: ["Collection efficiency", "Follow-up consistency"],
            lastEvaluation: "2024-05-15",
            nextReview: "2024-06-15"
          },
          {
            id: "collector-002",
            collectorName: "Jane Smith",
            department: "Collections",
            overallGrade: "A-",
            gradeScore: 89,
            manualGrade: "A",
            manualScore: 95,
            isManualOverride: true,
            manualComments: "Exceptional performance in customer relations and compliance. Manually upgraded for outstanding teamwork.",
            gradedBy: "Manager Smith",
            gradeDate: "2024-05-20",
            performanceMetrics: {
              collectionRate: 92,
              contactRate: 87,
              promiseToPayRate: 88,
              customerSatisfaction: 85,
              complianceScore: 95
            },
            monthlyTrend: [
              { month: "Jan", grade: "B", score: 82 },
              { month: "Feb", grade: "B+", score: 85 },
              { month: "Mar", grade: "A-", score: 87 },
              { month: "Apr", grade: "A-", score: 89 },
              { month: "May", grade: "A-", score: 89 }
            ],
            strengths: ["Outstanding collection rate", "Consistent performance", "Good compliance"],
            improvementAreas: ["Customer satisfaction", "Contact rate improvement"],
            lastEvaluation: "2024-05-15",
            nextReview: "2024-06-15"
          },
          {
            id: "collector-003",
            collectorName: "Peter Jones",
            department: "Recovery",
            overallGrade: "B+",
            gradeScore: 84,
            isManualOverride: false,
            performanceMetrics: {
              collectionRate: 78,
              contactRate: 82,
              promiseToPayRate: 90,
              customerSatisfaction: 88,
              complianceScore: 92
            },
            monthlyTrend: [
              { month: "Jan", grade: "B", score: 78 },
              { month: "Feb", grade: "B", score: 80 },
              { month: "Mar", grade: "B+", score: 82 },
              { month: "Apr", grade: "B+", score: 84 },
              { month: "May", grade: "B+", score: 84 }
            ],
            strengths: ["High PTP success", "Good customer satisfaction", "Steady improvement"],
            improvementAreas: ["Collection rate", "Contact efficiency"],
            lastEvaluation: "2024-05-15",
            nextReview: "2024-06-15"
          },
          {
            id: "collector-004",
            collectorName: "Sarah Wilson",
            department: "Legal Recovery",
            overallGrade: "A+",
            gradeScore: 96,
            isManualOverride: false,
            performanceMetrics: {
              collectionRate: 95,
              contactRate: 98,
              promiseToPayRate: 92,
              customerSatisfaction: 94,
              complianceScore: 100
            },
            monthlyTrend: [
              { month: "Jan", grade: "A", score: 91 },
              { month: "Feb", grade: "A", score: 93 },
              { month: "Mar", grade: "A+", score: 95 },
              { month: "Apr", grade: "A+", score: 96 },
              { month: "May", grade: "A+", score: 96 }
            ],
            strengths: ["Perfect compliance", "Exceptional collection rate", "Outstanding customer service"],
            improvementAreas: ["Maintain current excellence"],
            lastEvaluation: "2024-05-15",
            nextReview: "2024-06-15"
          },
          {
            id: "collector-005",
            collectorName: "Mike Brown",
            department: "Collections",
            overallGrade: "C+",
            gradeScore: 72,
            manualGrade: "B-",
            manualScore: 78,
            isManualOverride: true,
            manualComments: "Shows significant improvement and dedication. Adjusted grade to reflect recent training completion and positive attitude.",
            gradedBy: "Manager Johnson",
            gradeDate: "2024-05-18",
            performanceMetrics: {
              collectionRate: 65,
              contactRate: 75,
              promiseToPayRate: 70,
              customerSatisfaction: 78,
              complianceScore: 85
            },
            monthlyTrend: [
              { month: "Jan", grade: "C", score: 68 },
              { month: "Feb", grade: "C", score: 69 },
              { month: "Mar", grade: "C+", score: 71 },
              { month: "Apr", grade: "C+", score: 72 },
              { month: "May", grade: "C+", score: 72 }
            ],
            strengths: ["Improving trend", "Good compliance awareness"],
            improvementAreas: ["Collection rate", "Contact rate", "PTP success", "Customer relations"],
            lastEvaluation: "2024-05-15",
            nextReview: "2024-06-15"
          }
        ]);
      } catch (err) {
        setError(t("message.failed_to_fetch_grade_report_data"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'A': return 'bg-green-100 text-green-800 border-green-200';
      case 'A-': return 'bg-green-50 text-green-700 border-green-200';
      case 'B+': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'B': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'B-': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'C+': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'C': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'C-': return 'bg-red-100 text-red-800 border-red-200';
      case 'D': return 'bg-red-200 text-red-900 border-red-300';
      case 'F': return 'bg-red-300 text-red-900 border-red-400';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600';
    if (score >= 80) return 'text-green-600';
    if (score >= 70) return 'text-blue-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Manual grading functions
  const handleOpenManualGrade = (collector: CollectorGradeData) => {
    setSelectedCollector(collector);
    setManualGradeForm({
      collectorId: collector.id,
      manualGrade: collector.manualGrade || collector.overallGrade,
      manualScore: collector.manualScore || collector.gradeScore,
      comments: collector.manualComments || '',
      effectiveDate: new Date().toISOString().split('T')[0]
    });
    setIsManualGradeDialogOpen(true);
  };

  const handleSaveManualGrade = async () => {
    
    if (!selectedCollector) return;
    
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      // Update the data
      setData(prevData => 
        prevData?.map(collector => 
          collector.id === selectedCollector.id 
            ? {
                ...collector,
                manualGrade: manualGradeForm.manualGrade,
                manualScore: manualGradeForm.manualScore,
                isManualOverride: true,
                manualComments: manualGradeForm.comments,
                gradedBy: "Current Manager", // In real app, get from auth context
                gradeDate: manualGradeForm.effectiveDate
              }
            : collector
        ) || null
      );
      
      toast({
        title: t("message.grade_updated"),
        description: `Manual grade for ${selectedCollector.collectorName} has been saved successfully.`,
      });
      
      setIsManualGradeDialogOpen(false);
      setSelectedCollector(null);
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.failed_to_save_manual_grade_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveManualGrade = async (collectorId: string) => {
    
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      setData(prevData => 
        prevData?.map(collector => 
          collector.id === collectorId 
            ? {
                ...collector,
                manualGrade: undefined,
                manualScore: undefined,
                isManualOverride: false,
                manualComments: undefined,
                gradedBy: undefined,
                gradeDate: undefined
              }
            : collector
        ) || null
      );
      
      toast({
        title: t("message.manual_grade_removed"),
        description: t("message.manual_grade_override_has_been_removed_successfully"),
      });
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.failed_to_remove_manual_grade_please_try_again"),
        variant: "destructive",
      });
    }
  };

  const getDisplayGrade = (collector: CollectorGradeData) => {
    return collector.isManualOverride && collector.manualGrade 
      ? collector.manualGrade 
      : collector.overallGrade;
  };

  const getDisplayScore = (collector: CollectorGradeData) => {
    return collector.isManualOverride && collector.manualScore 
      ? collector.manualScore 
      : collector.gradeScore;
  };

  const getScoreFromGrade = (grade: string): number => {
    const gradeMap: { [key: string]: number } = {
      'A+': 97,
      'A': 92,
      'A-': 87,
      'B+': 82,
      'B': 77,
      'B-': 72,
      'C+': 67,
      'C': 62,
      'C-': 57,
      'D': 52,
      'F': 40
    };
    return gradeMap[grade] || 0;
  };

  const gradeDistribution: GradeDistribution[] = data ? [
    { grade: 'A+', count: data.filter(d => d.overallGrade === 'A+').length, percentage: 0, color: '#10b981' },
    { grade: 'A', count: data.filter(d => d.overallGrade === 'A').length, percentage: 0, color: '#059669' },
    { grade: 'A-', count: data.filter(d => d.overallGrade === 'A-').length, percentage: 0, color: '#047857' },
    { grade: 'B+', count: data.filter(d => d.overallGrade === 'B+').length, percentage: 0, color: '#3b82f6' },
    { grade: 'B', count: data.filter(d => d.overallGrade === 'B').length, percentage: 0, color: '#2563eb' },
    { grade: 'C+', count: data.filter(d => d.overallGrade === 'C+').length, percentage: 0, color: '#f59e0b' },
    { grade: 'C', count: data.filter(d => d.overallGrade === 'C').length, percentage: 0, color: '#d97706' },
  ].map(item => ({
    ...item,
    percentage: Math.round((item.count / data.length) * 100)
  })).filter(item => item.count > 0) : [];

  const departmentGrades: DepartmentGrade[] = data ? [
    {
      department: 'Collections',
      averageGrade: 'B+',
      averageScore: 84.3,
      collectorCount: data.filter(d => d.department === 'Collections').length,
      trend: 'up'
    },
    {
      department: 'Recovery',
      averageGrade: 'B+',
      averageScore: 84,
      collectorCount: data.filter(d => d.department === 'Recovery').length,
      trend: 'stable'
    },
    {
      department: 'Legal Recovery',
      averageGrade: 'A+',
      averageScore: 96,
      collectorCount: data.filter(d => d.department === 'Legal Recovery').length,
      trend: 'up'
    }
  ] : [];

  const filteredData = data ? data.filter(collector => 
    selectedDepartment === 'all' || collector.department === selectedDepartment
  ) : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600 p-8">
        <p>{error}</p>
        <Button onClick={() => window.location.reload()} className="mt-4">
          {t("button.label_try_again")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Navigation */}
      <ReportNavigation currentReport="/grade-report" />

      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <GraduationCap className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold text-gray-900">
                  {t("label.collector_grade_report")}
                </CardTitle>
                <CardDescription className="text-gray-600">
                  {t("label.performance_evaluation_and_grading_system_for_all_collectors")}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center space-x-3 mt-4 md:mt-0">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/reports')}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t("button.back_to_reports")}
              </Button>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder={t("label.department")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("label.all_departments")}</SelectItem>
                  <SelectItem value="Collections">{t("label.collections")}</SelectItem>
                  <SelectItem value="Recovery">{t("label.recovery")}</SelectItem>
                  <SelectItem value="Legal Recovery">{t("label.legal_recovery")}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder={t("label.period")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current">{t("label.current")}</SelectItem>
                  <SelectItem value="previous">{t("button.previous")}</SelectItem>
                  <SelectItem value="ytd">{t("label.year_to_date")}</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                {t("button.refresh")}
              </Button>
              <Button variant="default" size="sm">
                <Download className="h-4 w-4 mr-2" />
                {t("button.export")}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">{t("button.overview")}</TabsTrigger>
          <TabsTrigger value="individual">{t("label.individual_grades")}</TabsTrigger>
          <TabsTrigger value="manual">{t("label.manual_grading")}</TabsTrigger>
          <TabsTrigger value="department">{t("label.department_analysis")}</TabsTrigger>
          <TabsTrigger value="trends">{t("label.performance_trends")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-emerald-700">{t("label.average_grade")}</p>
                    <p className="text-3xl font-bold text-emerald-800">{t("label.b")}</p>
                    <p className="text-xs text-emerald-600 mt-1">{t("label.score_84_6")}</p>
                  </div>
                  <Award className="h-8 w-8 text-emerald-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-700">{t("label.top_performers")}</p>
                    <p className="text-3xl font-bold text-blue-800">
                      {data?.filter(d => d.gradeScore >= 90).length || 0}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">{t("label.a_grade_or_higher")}</p>
                  </div>
                  <Star className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-yellow-700">{t("label.needs_improvement")}</p>
                    <p className="text-3xl font-bold text-yellow-800">
                      {data?.filter(d => d.gradeScore < 75).length || 0}
                    </p>
                    <p className="text-xs text-yellow-600 mt-1">{t("label.below_c_grade")}</p>
                  </div>
                  <TrendingDown className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-purple-700">{t("label.total_collectors")}</p>
                    <p className="text-3xl font-bold text-purple-800">{data?.length || 0}</p>
                    <p className="text-xs text-purple-600 mt-1">{t("label.evaluated_this_period")}</p>
                  </div>
                  <Users className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Grade Distribution Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{t("label.grade_distribution")}</CardTitle>
                <CardDescription>{t("label.distribution_of_grades_across_all_collectors")}</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={gradeDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ grade, percentage }) => `${grade} (${percentage}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {gradeDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("label.performance_metrics_overview")}</CardTitle>
                <CardDescription>{t("label.average_scores_across_key_performance_areas")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { metric: 'Collection Rate', score: 83.6, color: 'bg-green-500' },
                    { metric: 'Contact Rate', score: 87.4, color: 'bg-blue-500' },
                    { metric: 'Promise to Pay Rate', score: 85.0, color: 'bg-purple-500' },
                    { metric: 'Customer Satisfaction', score: 87.0, color: 'bg-yellow-500' },
                    { metric: 'Compliance Score', score: 94.0, color: 'bg-emerald-500' }
                  ].map((item) => (
                    <div key={item.metric} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{item.metric}</span>
                        <span className={getScoreColor(item.score)}>{item.score}%</span>
                      </div>
                      <Progress value={item.score} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="individual" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.individual_collector_grades")}</CardTitle>
              <CardDescription>{t("label.detailed_performance_grades_for_each_collector")}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("label.collector")}</TableHead>
                    <TableHead>{t("label.department")}</TableHead>
                    <TableHead>{t("label.system_grade")}</TableHead>
                    <TableHead>{t("label.final_grade")}</TableHead>
                    <TableHead>{t("label.score")}</TableHead>
                    <TableHead>{t("label.collection_rate")}</TableHead>
                    <TableHead>{t("label.contact_rate")}</TableHead>
                    <TableHead>{t("label.ptp_rate")}</TableHead>
                    <TableHead>{t("label.compliance")}</TableHead>
                    <TableHead>{t("button.actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((collector) => (
                    <TableRow key={collector.id}>
                      <TableCell className="font-medium">{collector.collectorName}</TableCell>
                      <TableCell>{collector.department}</TableCell>
                      <TableCell>
                        <Badge className={getGradeColor(collector.overallGrade)} variant="outline">
                          {collector.overallGrade}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Badge className={getGradeColor(getDisplayGrade(collector))}>
                            {getDisplayGrade(collector)}
                          </Badge>
                          {collector.isManualOverride && (
                            <div className="flex items-center space-x-1">
                              <Edit className="h-3 w-3 text-blue-600" />
                              <span className="text-xs text-blue-600">{t("label.manual")}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className={getScoreColor(getDisplayScore(collector))}>
                        {getDisplayScore(collector)}
                      </TableCell>
                      <TableCell>{collector.performanceMetrics.collectionRate}%</TableCell>
                      <TableCell>{collector.performanceMetrics.contactRate}%</TableCell>
                      <TableCell>{collector.performanceMetrics.promiseToPayRate}%</TableCell>
                      <TableCell>{collector.performanceMetrics.complianceScore}%</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenManualGrade(collector)}
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            {t("button.grade")}
                          </Button>
                          {collector.isManualOverride && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <X className="h-3 w-3 mr-1" />
                                  {t("button.reset")}
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>{t("label.remove_manual_grade")}</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {t("label.are_you_sure_you_want_to_remove_the_manual_grade_for")} {collector.collectorName}{t("label.this_will_revert_to_the_system_calculated_grade")}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>{t("button.cancel")}</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleRemoveManualGrade(collector.id)}>
                                    {t("button.remove")}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manual" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Manual Overrides Summary */}
            <Card>
              <CardHeader>
                <CardTitle>{t("label.manual_grade_overrides")}</CardTitle>
                <CardDescription>{t("label.collectors_with_manually_adjusted_grades")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredData.filter(collector => collector.isManualOverride).length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <GraduationCap className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>{t("label.no_manual_grade_overrides_found")}</p>
                    </div>
                  ) : (
                    filteredData.filter(collector => collector.isManualOverride).map((collector) => (
                      <div key={collector.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold">{collector.collectorName}</h4>
                            <p className="text-sm text-gray-600">{collector.department}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={getGradeColor(collector.overallGrade)} variant="outline">
                              {collector.overallGrade}
                            </Badge>
                            <span className="text-gray-400">→</span>
                            <Badge className={getGradeColor(getDisplayGrade(collector))}>
                              {getDisplayGrade(collector)}
                            </Badge>
                          </div>
                        </div>
                        
                        {collector.manualComments && (
                          <div className="bg-blue-50 p-3 rounded-md">
                            <div className="flex items-start space-x-2">
                              <MessageSquare className="h-4 w-4 text-blue-600 mt-0.5" />
                              <div className="flex-1">
                                <p className="text-sm text-blue-800">{collector.manualComments}</p>
                                <div className="flex items-center space-x-4 mt-2 text-xs text-blue-600">
                                  <span className="flex items-center space-x-1">
                                    <User className="h-3 w-3" />
                                    <span>{collector.gradedBy}</span>
                                  </span>
                                  <span className="flex items-center space-x-1">
                                    <Calendar className="h-3 w-3" />
                                    <span>{collector.gradeDate}</span>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenManualGrade(collector)}
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            {t("button.edit_grade")}
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <X className="h-3 w-3 mr-1" />
                                {t("button.remove_override")}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>{t("label.remove_manual_grade")}</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {t("label.are_you_sure_you_want_to_remove_the_manual_grade_for")} {collector.collectorName}{t("label.this_will_revert_to_the_system_calculated_grade")}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>{t("button.cancel")}</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleRemoveManualGrade(collector.id)}>
                                  {t("button.remove")}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Grade Actions */}
            <Card>
              <CardHeader>
                <CardTitle>{t("label.quick_actions")}</CardTitle>
                <CardDescription>{t("label.common_grading_actions_and_statistics")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg text-center">
                      <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-green-800">
                        {filteredData.filter(c => c.isManualOverride && (c.manualScore || 0) > c.gradeScore).length}
                      </p>
                      <p className="text-sm text-green-600">{t("label.upgraded")}</p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg text-center">
                      <AlertCircle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-orange-800">
                        {filteredData.filter(c => c.isManualOverride && (c.manualScore || 0) < c.gradeScore).length}
                      </p>
                      <p className="text-sm text-orange-600">{t("label.downgraded")}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-medium">{t("label.grade_distribution_manual_overrides")}</h4>
                    {['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C'].map(grade => {
                      const count = filteredData.filter(c => c.isManualOverride && getDisplayGrade(c) === grade).length;
                      return count > 0 ? (
                        <div key={grade} className="flex items-center justify-between">
                          <Badge className={getGradeColor(grade)} variant="outline">
                            {grade}
                          </Badge>
                          <span className="text-sm font-medium">{count}</span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="department" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {departmentGrades.map((dept) => (
              <Card key={dept.department}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{dept.department}</CardTitle>
                    {dept.trend === 'up' ? (
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    ) : dept.trend === 'down' ? (
                      <TrendingDown className="h-5 w-5 text-red-600" />
                    ) : (
                      <div className="h-5 w-5 bg-gray-400 rounded-full" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <Badge className={getGradeColor(dept.averageGrade)} variant="outline">
                        {dept.averageGrade}
                      </Badge>
                      <p className="text-2xl font-bold mt-2 text-gray-900">{dept.averageScore}</p>
                      <p className="text-sm text-gray-600">{t("label.average_score")}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-semibold text-gray-900">{dept.collectorCount}</p>
                      <p className="text-sm text-gray-600">{t("label.collectors")}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.performance_trends")}</CardTitle>
              <CardDescription>{t("label.monthly_grade_trends_for_top_performers")}</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={data?.[0]?.monthlyTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis domain={[60, 100]} />
                  <Tooltip />
                  <Legend />
                  {data?.slice(0, 3).map((collector, index) => (
                    <Line
                      key={collector.id}
                      type="monotone"
                      dataKey="score"
                      data={collector.monthlyTrend}
                      stroke={['#8884d8', '#82ca9d', '#ffc658'][index]}
                      strokeWidth={2}
                      name={collector.collectorName}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Manual Grading Dialog */}
      <Dialog open={isManualGradeDialogOpen} onOpenChange={setIsManualGradeDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <GraduationCap className="h-5 w-5" />
              <span>{t("label.manual_grade_assignment")}</span>
            </DialogTitle>
            <DialogDescription>
              {selectedCollector && (
                <>{t("label.assign_a_manual_grade_for")} <strong>{selectedCollector.collectorName}</strong> ({selectedCollector.department})</>
              )}
            </DialogDescription>
          </DialogHeader>
          
          {selectedCollector && (
            <div className="space-y-6">
              {/* Current vs New Grade Comparison */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3">{t("label.grade_comparison")}</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">{t("label.system_grade")}</p>
                    <Badge className={getGradeColor(selectedCollector.overallGrade)} variant="outline">
                      {selectedCollector.overallGrade}
                    </Badge>
                    <p className="text-sm text-gray-600 mt-1">{t("label.score")} {selectedCollector.gradeScore}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">{t("label.manual_grade")}</p>
                    <Badge className={getGradeColor(manualGradeForm.manualGrade)}>
                      {manualGradeForm.manualGrade || 'Not Set'}
                    </Badge>
                    <p className="text-sm text-gray-600 mt-1">{t("label.score")} {manualGradeForm.manualScore}</p>
                  </div>
                </div>
              </div>

              {/* Grade Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="manual-grade">{t("label.manual_grade")}</Label>
                  <Select 
                    value={manualGradeForm.manualGrade} 
                    onValueChange={(value) => {
                      setManualGradeForm(prev => ({ 
                        ...prev, 
                        manualGrade: value,
                        manualScore: getScoreFromGrade(value)
                      }));
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.select_grade")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">{t("label.a_95_100")}</SelectItem>
                      <SelectItem value="A">{t("label.a_90_94")}</SelectItem>
                      <SelectItem value="A-">{t("label.a_85_89")}</SelectItem>
                      <SelectItem value="B+">{t("label.b_80_84")}</SelectItem>
                      <SelectItem value="B">{t("label.b_75_79")}</SelectItem>
                      <SelectItem value="B-">{t("label.b_70_74")}</SelectItem>
                      <SelectItem value="C+">{t("label.c_65_69")}</SelectItem>
                      <SelectItem value="C">{t("label.c_60_64")}</SelectItem>
                      <SelectItem value="C-">{t("label.c_55_59")}</SelectItem>
                      <SelectItem value="D">{t("label.d_50_54")}</SelectItem>
                      <SelectItem value="F">{t("label.f_0_49")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="manual-score">{t("label.manual_score")}</Label>
                  <Input
                    id="manual-score"
                    type="number"
                    min="0"
                    max="100"
                    value={manualGradeForm.manualScore}
                    onChange={(e) => setManualGradeForm(prev => ({ 
                      ...prev, 
                      manualScore: parseInt(e.target.value) || 0 
                    }))}
                  />
                </div>
              </div>

              {/* Effective Date */}
              <div className="space-y-2">
                <Label htmlFor="effective-date">{t("label.effective_date")}</Label>
                <Input
                  id="effective-date"
                  type="date"
                  value={manualGradeForm.effectiveDate}
                  onChange={(e) => setManualGradeForm(prev => ({ 
                    ...prev, 
                    effectiveDate: e.target.value 
                  }))}
                />
              </div>

              {/* Comments */}
              <div className="space-y-2">
                <Label htmlFor="comments">{t("label.comments_justification")}</Label>
                <Textarea
                  id="comments"
                  placeholder={t("label.provide_justification_for_the_manual_grade_adjustment")}
                  value={manualGradeForm.comments}
                  onChange={(e) => setManualGradeForm(prev => ({ 
                    ...prev, 
                    comments: e.target.value 
                  }))}
                  rows={4}
                />
              </div>

              {/* Performance Metrics Reference */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium mb-3 text-blue-800">{t("label.performance_metrics_reference")}</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-blue-700">{t("label.collection_rate")} {selectedCollector.performanceMetrics.collectionRate}%</p>
                    <p className="text-blue-700">{t("label.contact_rate")} {selectedCollector.performanceMetrics.contactRate}%</p>
                  </div>
                  <div>
                    <p className="text-blue-700">{t("label.ptp_rate")} {selectedCollector.performanceMetrics.promiseToPayRate}%</p>
                    <p className="text-blue-700">{t("label.compliance")} {selectedCollector.performanceMetrics.complianceScore}%</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => setIsManualGradeDialogOpen(false)}
                  disabled={isSaving}
                >
                  {t("button.cancel")}
                </Button>
                <Button 
                  onClick={handleSaveManualGrade}
                  disabled={isSaving || !manualGradeForm.manualGrade || !manualGradeForm.comments.trim()}
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      {t("button.saving")}
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      {t("button.save_manual_grade")}
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GradeReport;