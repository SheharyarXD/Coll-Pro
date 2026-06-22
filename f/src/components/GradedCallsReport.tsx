import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart, 
  Calendar,
  GraduationCap,
  Phone,
  Search,
  Filter,
  Download,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from "../contexts/LanguageContext";

export const GradedCallsReport: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGrade, setFilterGrade] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');

  // Graded Calls Statistics - Daily and Monthly
  const dailyGradedCallsStats = {
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    totalCalls: 87,
    answeredCalls: 64,
    missedCalls: 23,
    averageScore: 76.8,
    excellentCalls: 18,
    goodCalls: 35,
    needsImprovementCalls: 9,
    poorCalls: 2
  };

  const monthlyGradedCallsStats = {
    month: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    totalCalls: 342,
    answeredCalls: 267,
    missedCalls: 75,
    averageScore: 78.5,
    excellentCalls: 89,
    goodCalls: 156,
    needsImprovementCalls: 82,
    poorCalls: 15
  };

  // Grade calls data
  const recentGradedCalls = [
    {
      id: "rec-001",
      callerId: "+998901234567",
      callerName: "Akmal Karimov",
      agent: "Dilnoza Abdullayeva",
      date: "2024-01-15",
      duration: "00:08:45",
      grade: {
        criteria: {
          greetingsAndFarewells: 0.85,
          ethicsAndListening: 0.90,
          callStatus: 0.80,
          debtNotification: 0.75,
          argument: 0.85,
          demands: 0.70,
          resultsAndPaymentMethods: 0.80
        },
        totalScore: 81.5,
        result: "Good",
        remark: "Excellent customer service, needs improvement in debt notification"
      }
    },
    {
      id: "rec-002",
      callerId: "+998909876543",
      callerName: "Gulnara Rashidova",
      agent: "Bobur Umarov",
      date: "2024-01-15",
      duration: "00:12:20",
      grade: {
        criteria: {
          greetingsAndFarewells: 0.90,
          ethicsAndListening: 0.85,
          callStatus: 0.90,
          debtNotification: 0.85,
          argument: 0.80,
          demands: 0.85,
          resultsAndPaymentMethods: 0.90
        },
        totalScore: 86.75,
        result: "Excellent",
        remark: "Outstanding performance across all criteria"
      }
    },
    {
      id: "rec-003",
      callerId: "+998971234567",
      callerName: "Sardor Alimov",
      agent: "Nodira Karimova",
      date: "2024-01-14",
      duration: "00:06:30",
      grade: {
        criteria: {
          greetingsAndFarewells: 0.70,
          ethicsAndListening: 0.75,
          callStatus: 0.65,
          debtNotification: 0.70,
          argument: 0.60,
          demands: 0.65,
          resultsAndPaymentMethods: 0.70
        },
        totalScore: 68.25,
        result: "Needs Improvement",
        remark: "Requires training on argumentation and call handling"
      }
    },
    {
      id: "rec-004",
      callerId: "+998931234567",
      callerName: "Feruza Yusupova",
      agent: "Aziz Rahimov",
      date: "2024-01-14",
      duration: "00:10:15",
      grade: {
        criteria: {
          greetingsAndFarewells: 0.95,
          ethicsAndListening: 0.90,
          callStatus: 0.85,
          debtNotification: 0.90,
          argument: 0.85,
          demands: 0.80,
          resultsAndPaymentMethods: 0.85
        },
        totalScore: 87.5,
        result: "Excellent",
        remark: "Exemplary call handling with strong compliance"
      }
    },
    {
      id: "rec-005",
      callerId: "+998941234567",
      callerName: "Jamshid Tursunov",
      agent: "Malika Sharipova",
      date: "2024-01-13",
      duration: "00:07:45",
      grade: {
        criteria: {
          greetingsAndFarewells: 0.80,
          ethicsAndListening: 0.80,
          callStatus: 0.75,
          debtNotification: 0.80,
          argument: 0.75,
          demands: 0.75,
          resultsAndPaymentMethods: 0.75
        },
        totalScore: 77.25,
        result: "Good",
        remark: "Solid performance, consistent across criteria"
      }
    }
  ];

  // Filter calls based on search and filters
  const filteredCalls = recentGradedCalls.filter(call => {
    const matchesSearch = 
      call.callerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      call.agent.toLowerCase().includes(searchTerm.toLowerCase()) ||
      call.callerId.includes(searchTerm);
    
    const matchesGrade = filterGrade === 'all' || call.grade.result === filterGrade;
    
    return matchesSearch && matchesGrade;
  });

  // Get criteria name
  const getCriteriaName = (key: string): string => {
    const names: { [key: string]: string } = {
      greetingsAndFarewells: 'Greetings & Farewells',
      ethicsAndListening: 'Ethics & Listening',
      callStatus: 'Call Status',
      debtNotification: 'Debt Notification',
      argument: 'Argument',
      demands: 'Demands',
      resultsAndPaymentMethods: 'Results & Payment Methods'
    };
    return names[key] || key;
  };

  // Get top 3 criteria for a call
  const getTopCriteria = (criteria: any) => {
    return Object.entries(criteria)
      .sort(([, a]: any, [, b]: any) => b - a)
      .slice(0, 3)
      .map(([key, value]) => ({
        name: getCriteriaName(key),
        score: Math.round((value as number) * 100)
      }));
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/reports')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("button.back_to_reports")}
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t("label.graded_calls_report")}</h1>
            <p className="text-gray-600 mt-1">{t("label.comprehensive_call_grading_statistics_and_detailed_records")}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("button.refresh")}
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            {t("button.export")}
          </Button>
        </div>
      </div>

      {/* Graded Calls Statistics - Daily and Monthly */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart className="h-6 w-6 mr-2 text-blue-600" />
            {t("label.graded_calls_statistics")}
          </CardTitle>
          <CardDescription>
            {t("label.daily_and_monthly_overview_of_graded_call_metrics")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Statistics Card */}
            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-blue-800 flex items-center">
                    <Calendar className="h-5 w-5 mr-2" />
                    {t("label.daily_report")}
                  </CardTitle>
                  <Badge variant="outline" className="bg-white text-blue-700 border-blue-300">
                    {dailyGradedCallsStats.date}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Call Metrics */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white rounded-lg p-3 border border-blue-100">
                    <p className="text-xs text-gray-600 mb-1">{t("label.total_calls")}</p>
                    <p className="text-2xl font-bold text-blue-700">{dailyGradedCallsStats.totalCalls}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 border border-green-100">
                    <p className="text-xs text-gray-600 mb-1">{t("label.answered")}</p>
                    <p className="text-2xl font-bold text-green-600">{dailyGradedCallsStats.answeredCalls}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 border border-red-100">
                    <p className="text-xs text-gray-600 mb-1">{t("label.missed")}</p>
                    <p className="text-2xl font-bold text-red-600">{dailyGradedCallsStats.missedCalls}</p>
                  </div>
                </div>

                {/* Average Score */}
                <div className="bg-white rounded-lg p-4 border border-blue-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{t("label.average_score")}</span>
                    <span className="text-lg font-bold text-blue-700">{dailyGradedCallsStats.averageScore}%</span>
                  </div>
                  <Progress value={dailyGradedCallsStats.averageScore} className="h-2 bg-blue-100" />
                </div>

                {/* Grade Distribution */}
                <div className="bg-white rounded-lg p-4 border border-blue-100">
                  <p className="text-sm font-medium text-gray-700 mb-3">{t("label.grade_distribution")}</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-green-500 mr-2" />
                        <span className="text-gray-600">{t("label.excellent")}</span>
                      </div>
                      <span className="font-semibold text-gray-800">{dailyGradedCallsStats.excellentCalls}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-blue-500 mr-2" />
                        <span className="text-gray-600">{t("label.good")}</span>
                      </div>
                      <span className="font-semibold text-gray-800">{dailyGradedCallsStats.goodCalls}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2" />
                        <span className="text-gray-600">{t("label.needs_improvement")}</span>
                      </div>
                      <span className="font-semibold text-gray-800">{dailyGradedCallsStats.needsImprovementCalls}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-red-500 mr-2" />
                        <span className="text-gray-600">{t("label.poor")}</span>
                      </div>
                      <span className="font-semibold text-gray-800">{dailyGradedCallsStats.poorCalls}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Monthly Statistics Card */}
            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-purple-800 flex items-center">
                    <Calendar className="h-5 w-5 mr-2" />
                    {t("label.monthly_report")}
                  </CardTitle>
                  <Badge variant="outline" className="bg-white text-purple-700 border-purple-300">
                    {monthlyGradedCallsStats.month}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Call Metrics */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white rounded-lg p-3 border border-purple-100">
                    <p className="text-xs text-gray-600 mb-1">{t("label.total_calls")}</p>
                    <p className="text-2xl font-bold text-purple-700">{monthlyGradedCallsStats.totalCalls}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 border border-green-100">
                    <p className="text-xs text-gray-600 mb-1">{t("label.answered")}</p>
                    <p className="text-2xl font-bold text-green-600">{monthlyGradedCallsStats.answeredCalls}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 border border-red-100">
                    <p className="text-xs text-gray-600 mb-1">{t("label.missed")}</p>
                    <p className="text-2xl font-bold text-red-600">{monthlyGradedCallsStats.missedCalls}</p>
                  </div>
                </div>

                {/* Average Score */}
                <div className="bg-white rounded-lg p-4 border border-purple-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{t("label.average_score")}</span>
                    <span className="text-lg font-bold text-purple-700">{monthlyGradedCallsStats.averageScore}%</span>
                  </div>
                  <Progress value={monthlyGradedCallsStats.averageScore} className="h-2 bg-purple-100" />
                </div>

                {/* Grade Distribution */}
                <div className="bg-white rounded-lg p-4 border border-purple-100">
                  <p className="text-sm font-medium text-gray-700 mb-3">{t("label.grade_distribution")}</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-green-500 mr-2" />
                        <span className="text-gray-600">{t("label.excellent")}</span>
                      </div>
                      <span className="font-semibold text-gray-800">{monthlyGradedCallsStats.excellentCalls}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-blue-500 mr-2" />
                        <span className="text-gray-600">{t("label.good")}</span>
                      </div>
                      <span className="font-semibold text-gray-800">{monthlyGradedCallsStats.goodCalls}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2" />
                        <span className="text-gray-600">{t("label.needs_improvement")}</span>
                      </div>
                      <span className="font-semibold text-gray-800">{monthlyGradedCallsStats.needsImprovementCalls}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full bg-red-500 mr-2" />
                        <span className="text-gray-600">{t("label.poor")}</span>
                      </div>
                      <span className="font-semibold text-gray-800">{monthlyGradedCallsStats.poorCalls}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder={t("label.search_by_caller_name_agent_or_phone")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={filterGrade} onValueChange={setFilterGrade}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder={t("label.filter_by_grade")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("label.all_grades")}</SelectItem>
                <SelectItem value="Excellent">{t("label.excellent")}</SelectItem>
                <SelectItem value="Good">{t("label.good")}</SelectItem>
                <SelectItem value="Needs Improvement">{t("label.needs_improvement")}</SelectItem>
                <SelectItem value="Poor">{t("label.poor")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Graded Calls List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <GraduationCap className="h-6 w-6 mr-2 text-indigo-600" />
                {t("label.graded_calls")}{filteredCalls.length})
              </CardTitle>
              <CardDescription className="mt-2">
                {t("label.detailed_call_quality_assessments_with_criteria_breakdown")}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredCalls.map((call) => (
              <Card key={call.id} className="border-l-4 hover:shadow-md transition-shadow" style={{
                borderLeftColor: call.grade.totalScore >= 85 ? '#10b981' : 
                                call.grade.totalScore >= 70 ? '#3b82f6' : 
                                call.grade.totalScore >= 50 ? '#f59e0b' : '#ef4444'
              }}>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Call Info */}
                    <div className="md:col-span-4">
                      <div className="flex items-start space-x-3">
                        <div className="p-2 bg-indigo-100 rounded-lg">
                          <Phone className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{call.callerName}</p>
                          <p className="text-sm text-gray-600">{call.callerId}</p>
                          <p className="text-xs text-gray-500 mt-1">{t("label.agent")} {call.agent}</p>
                        </div>
                      </div>
                    </div>

                    {/* Grade Score */}
                    <div className="md:col-span-2 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-3xl font-bold" style={{
                          color: call.grade.totalScore >= 85 ? '#10b981' : 
                                 call.grade.totalScore >= 70 ? '#3b82f6' : 
                                 call.grade.totalScore >= 50 ? '#f59e0b' : '#ef4444'
                        }}>
                          {call.grade.totalScore}%
                        </div>
                        <Badge 
                          variant="outline" 
                          className="mt-1"
                          style={{
                            backgroundColor: call.grade.totalScore >= 85 ? '#10b98120' : 
                                           call.grade.totalScore >= 70 ? '#3b82f620' : 
                                           call.grade.totalScore >= 50 ? '#f59e0b20' : '#ef444420',
                            borderColor: call.grade.totalScore >= 85 ? '#10b981' : 
                                       call.grade.totalScore >= 70 ? '#3b82f6' : 
                                       call.grade.totalScore >= 50 ? '#f59e0b' : '#ef4444',
                            color: call.grade.totalScore >= 85 ? '#10b981' : 
                                  call.grade.totalScore >= 70 ? '#3b82f6' : 
                                  call.grade.totalScore >= 50 ? '#f59e0b' : '#ef4444'
                          }}
                        >
                          {call.grade.result}
                        </Badge>
                      </div>
                    </div>

                    {/* Top Criteria */}
                    <div className="md:col-span-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">{t("label.top_criteria")}</p>
                      <div className="space-y-2">
                        {getTopCriteria(call.grade.criteria).map((criteria, idx) => (
                          <div key={idx}>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="text-gray-600">{criteria.name}</span>
                              <span className="font-semibold text-gray-800">{criteria.score}%</span>
                            </div>
                            <Progress value={criteria.score} className="h-1.5" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Call Details */}
                    <div className="md:col-span-2">
                      <div className="text-sm space-y-1">
                        <p className="text-gray-600">
                          <span className="font-medium">{t("label.duration")}</span> {call.duration}
                        </p>
                        <p className="text-gray-600">
                          <span className="font-medium">{t("label.date")}</span> {call.date}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Remark */}
                  {call.grade.remark && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold">{t("label.remark")}</span> {call.grade.remark}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredCalls.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">{t("label.no_graded_calls_found_matching_your_filters")}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};