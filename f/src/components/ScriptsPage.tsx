import React, { useEffect, useState } from "react";
import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import { ApiResponse } from "@/types/api";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { ChevronLeft, Sparkles, Users, ArrowUpRight } from "lucide-react";

// types
interface Script {
  id: string;
  title: string;
  content: string;
  keywords: string[];
  category?: string;
  isActive: boolean;
}

interface ScriptListData {
  data: Script[];
  count: number;
}

// page
export default function ScriptsPage() {
  const [activeTab, setActiveTab] = useState("manage");

  const [scripts, setScripts] = useState<Script[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Script | null>(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "",
  });

  useEffect(() => {
    fetchScripts();
  }, [page, search]);

  const fetchScripts = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<ApiResponse<any>>(
        `${API_ENDPOINTS.SCRIPTS}?page=${page}&limit=${limit}&search=${search}`,
      );
      if (!response.success || !response.data) {
        return;
      }
      const listData = response.data;
      setScripts(listData.data);
      setTotal(scripts.length ?? 0);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (editing) {
      await apiClient.put(`${API_ENDPOINTS.SCRIPTS}/${editing.id}`, form);
    } else {
      await apiClient.post(API_ENDPOINTS.SCRIPTS, form);
    }
    setOpen(false);
    fetchScripts();
  };

  const deleteScript = async (id: string) => {
    await apiClient.delete(`${API_ENDPOINTS.SCRIPTS}/${id}`);
    fetchScripts();
  };

  const toggleScript = async (id: string) => {
    await apiClient.patch(`${API_ENDPOINTS.SCRIPTS}/${id}/toggle`);
    fetchScripts();
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="mb-6 flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="manage">Manage Scripts</TabsTrigger>
            <TabsTrigger value="overview">How Scripts Help</TabsTrigger>
          </TabsList>
        </div>

        {/* TAB 1: MANAGE SCRIPTS (Original Table) */}
        <TabsContent value="manage" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row justify-between items-center">
              <CardTitle>Scripts</CardTitle>
              <Button
                onClick={() => {
                  setEditing(null);
                  setForm({
                    title: "",
                    content: "",
                    category: "",
                  });
                  setOpen(true);
                }}
              >
                Create Script
              </Button>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="Search scripts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Keywords</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading
                    ? Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell>
                            <Skeleton className="h-4 w-40" />
                          </TableCell>
                        </TableRow>
                      ))
                    : scripts.map((script) => (
                        <TableRow key={script.id}>
                          <TableCell>{script.title}</TableCell>
                          <TableCell>
                            {script.keywords?.map((k) => (
                              <Badge key={k} className="mr-1">
                                {k}
                              </Badge>
                            ))}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                script.isActive ? "default" : "secondary"
                              }
                            >
                              {script.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="space-x-2">
                            <Button
                              size="sm"
                              onClick={() => {
                                setEditing(script);
                                setForm({
                                  title: script.title,
                                  content: script.content,
                                  category: script.category || "",
                                });
                                setOpen(true);
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteScript(script.id)}
                            >
                              Delete
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => toggleScript(script.id)}
                            >
                              Toggle
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                />
              </PaginationItem>
              <PaginationItem>
                Page {page} / {totalPages || 1}
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    setPage((p) => Math.min(totalPages || 1, p + 1))
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </TabsContent>

        <TabsContent value="overview">
          <div className="rounded-xl bg-[#0B1120] p-8 font-sans text-slate-200 shadow-xl border border-slate-800">
            {/* Header Section */}
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h1 className="mb-1 text-3xl font-semibold text-cyan-400">
                  How Scripts Help Staff
                </h1>
                <p className="text-sm text-slate-400">
                  Learn how automation scripts can save time and improve
                  productivity.
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <Button
                  variant="outline"
                  onClick={() => setActiveTab("manage")}
                  className="border-slate-700 bg-[#162032] text-slate-300 hover:bg-[#1E293B] hover:text-white"
                >
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Back to Scripts
                </Button>
              </div>
            </div>

            <div className="mb-8 flex space-x-2">
              <Badge className="rounded-full border border-emerald-500/50 bg-[#064E3B]/30 px-4 py-1.5 text-sm font-medium text-emerald-400 hover:bg-[#064E3B]/50">
                Real Examples
              </Badge>
              <button className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800/50 hover:text-slate-200">
                Benefits
              </button>
              <button className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800/50 hover:text-slate-200">
                By Role
              </button>
              <button className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800/50 hover:text-slate-200">
                How To Use
              </button>
            </div>

            {/* Main Content Area */}
            <div className="flex flex-col gap-6">
              <Card className="border-slate-700/50 bg-[#1A2235]/80 shadow-lg backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center text-lg font-medium text-slate-200">
                    <Sparkles className="mr-2 h-5 w-5 text-slate-400" />
                    Daily Automation Examples
                  </CardTitle>
                  <p className="text-sm text-teal-400/80">
                    Scripts that run automatically every day.
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="border-l-2 border-blue-500 pl-4">
                    <h3 className="text-sm font-semibold text-slate-200">
                      Morning Reminder Script
                    </h3>
                    <p className="mb-2 text-sm text-slate-400">
                      Automatically sends payment reminders to all overdue
                      accounts at 9:00 AM.
                    </p>
                    <Badge className="bg-[#112B3C] text-xs font-normal text-cyan-400 hover:bg-[#112B3C]">
                      Saves 2-3 hours daily
                    </Badge>
                  </div>
                  <div className="border-l-2 border-emerald-500 pl-4">
                    <h3 className="text-sm font-semibold text-slate-200">
                      PTP Follow-up
                    </h3>
                    <p className="mb-2 text-sm text-slate-400">
                      Checks all "Promise to Pay" dates and sends follow-up SMS
                      automatically.
                    </p>
                    <Badge className="bg-[#112B3C] text-xs font-normal text-cyan-400 hover:bg-[#112B3C]">
                      Never miss a payment date
                    </Badge>
                  </div>
                  <div className="border-l-2 border-orange-500 pl-4">
                    <h3 className="text-sm font-semibold text-slate-200">
                      Critical Account Alert
                    </h3>
                    <p className="mb-2 text-sm text-slate-400">
                      Notifies managers when high-value accounts become overdue
                      (over 100M USD).
                    </p>
                    <Badge className="bg-[#112B3C] text-xs font-normal text-cyan-400 hover:bg-[#112B3C]">
                      Immediate action on priority accounts
                    </Badge>
                  </div>
                  <div className="border-l-2 border-purple-500 pl-4">
                    <h3 className="text-sm font-semibold text-slate-200">
                      Weekly Report Generation
                    </h3>
                    <p className="mb-2 text-sm text-slate-400">
                      Generates and emails weekly performance report every
                      Friday at 5 PM.
                    </p>
                    <Badge className="bg-[#112B3C] text-xs font-normal text-cyan-400 hover:bg-[#112B3C]">
                      Automates reporting
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <Card className="border-slate-700/50 bg-[#1A2235]/80 shadow-lg backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center text-sm font-medium text-slate-300">
                      <Users className="mr-2 h-4 w-4 text-slate-400" />
                      For Collectors
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200">
                        Auto-SMS Before Call:
                      </h4>
                      <p className="text-sm text-teal-400/80">
                        Send SMS 5 minutes before calling a debtor to increase
                        answer rate.
                      </p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200">
                        End of Day Summary:
                      </h4>
                      <p className="text-sm text-teal-400/80">
                        Get your daily performance stats sent to your phone at 6
                        PM.
                      </p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200">
                        Missed Call Follow-up:
                      </h4>
                      <p className="text-sm text-teal-400/80">
                        Automatically send SMS to all missed calls with callback
                        number.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-slate-700/50 bg-[#1A2235]/80 shadow-lg backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center text-sm font-medium text-slate-300">
                      <ArrowUpRight className="mr-2 h-4 w-4 text-slate-400" />
                      For Managers
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200">
                        Team Performance Dashboard:
                      </h4>
                      <p className="text-sm text-teal-400/80">
                        Daily summary of team metrics emailed every morning.
                      </p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200">
                        Low Performance Alert:
                      </h4>
                      <p className="text-sm text-teal-400/80">
                        Get notified when collectors are below target
                        achievement.
                      </p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-200">
                        Bulk Account Assignment:
                      </h4>
                      <p className="text-sm text-teal-400/80">
                        Automatically distribute new accounts based on workload.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Script" : "Create Script"}
            </DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Title"
            value={form.title}
            onChange={(e) =>
              setForm({
                ...form,
                title: e.target.value,
              })
            }
          />
          <Input
            placeholder="Category"
            value={form.category}
            onChange={(e) =>
              setForm({
                ...form,
                category: e.target.value,
              })
            }
          />
          <Textarea
            placeholder="Content with {{variables}}"
            value={form.content}
            onChange={(e) =>
              setForm({
                ...form,
                content: e.target.value,
              })
            }
          />
          <Button onClick={handleSave}>Save</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
