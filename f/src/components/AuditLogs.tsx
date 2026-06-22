import React, { useEffect, useState } from "react";
import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ChevronDown, Eye, X } from "lucide-react";
import { CompletePagination } from "./ui/pagination";

interface AuditLog {
  id: number;
  userId: number | null;
  action: string;
  entity: string;
  entityId: string | null;
  method: string | null;
  path: string | null;
  createdAt: string;
  changes?: Record<string, any> | null;
  before?: Record<string, any> | null;
  after?: Record<string, any> | null;
}

interface Meta {
  page: number;
  lastPage: number;
  total: number;
}

interface ApiResponse {
  data: AuditLog[];
  meta: Meta;
}
interface LogDetailProps {
  title: string;
  data?: Record<string, any> | null;
}
const LogDetail: React.FC<LogDetailProps> = ({ title, data }) => {
  if (!data || Object.keys(data).length === 0) return null;

  const renderValue = (value: any) => {
    if (value === null || value === undefined) return "-";

    // If value is object or array → stringify nicely
    if (typeof value === "object") {
      return (
        <pre className="bg-gray-50 p-2 rounded text-xs overflow-x-auto">
          {JSON.stringify(value, null, 2)}
        </pre>
      );
    }

    return String(value);
  };

  return (
    <div className="mb-4">
      <h4 className="font-semibold mb-2">{title}</h4>
      <table className="w-full border border-gray-200 rounded-md text-sm">
        <tbody>
          {Object.entries(data).map(([key, value]) => (
            <tr key={key} className="border-t border-gray-200 align-top">
              <td className="px-2 py-1 font-medium w-1/3">{key}</td>
              <td className="px-2 py-1">{renderValue(value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};


const ACTIONS = ["create", "update", "delete"];
const ENTITIES = ["User", "Account", "Transaction", "Settings"];
const USERS = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" },
  { id: 3, name: "Carol" },
];

const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [meta, setMeta] = useState<Meta>({ page: 1, lastPage: 1, total: 0 });
  const [loading, setLoading] = useState<boolean>(false);
  const [expandedLog, setExpandedLog] = useState<AuditLog | null>(null);

  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    action: "",
    entity: "",
    userId: "",
  });
const fetchLogs = async () => {
  try {
    setLoading(true);

    // Build query string manually
    const queryParams = new URLSearchParams();
    queryParams.append('page', String(filters.page || 1));
    queryParams.append('limit', String(filters.limit || 10));
    if (filters.action) queryParams.append('action', filters.action);
    if (filters.entity) queryParams.append('entity', filters.entity);
    if (filters.userId) queryParams.append('userId', String(filters.userId));

    const response = await apiClient.get<ApiResponse>(
      `${API_ENDPOINTS.AUDIT_LOGS}?${queryParams.toString()}`
    );

    setLogs(response?.data?.data || []);
    const backendMeta = response?.data?.meta;

    setMeta({
      page: Number(backendMeta?.page) || 1,
      lastPage: Number(backendMeta?.lastPage) || 1, 
      total: Number(backendMeta?.total) || 0,
    });

  } catch (err) {
    console.error("Failed to fetch audit logs:", err);
  } finally {
    setLoading(false);
  }
};


useEffect(() => {
  fetchLogs();
}, [filters.page, filters.limit, filters.action, filters.entity, filters.userId]);



 const handleFilterChange = (name: string, value: string) => {
  setFilters(prev => ({ 
    ...prev, 
    [name]: name === "limit" ? Number(value) : value, 
    page: 1 
  }));
};


  const getActionBadge = (action: string) => {
    switch (action.toLowerCase()) {
      case "create":
        return <Badge className="bg-green-100 text-green-800">{action}</Badge>;
      case "update":
        return <Badge className="bg-blue-100 text-blue-800">{action}</Badge>;
      case "delete":
        return <Badge className="bg-red-100 text-red-800">{action}</Badge>;
      default:
        return <Badge>{action}</Badge>;
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Audit Logs</CardTitle>
          <CardDescription>Track all user actions and system changes.</CardDescription>
        </CardHeader>
      </Card>

    
      {/* Table */}
      <Card>
        <CardContent>
          {loading ? (
            <p className="text-center py-4">Loading...</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Entity</TableHead>
                    <TableHead>Entity ID</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Path</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>View</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.length > 0 ? (
                    logs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>{log.id}</TableCell>
                        <TableCell>{USERS.find(u => u.id === log.userId)?.name ?? "-"}</TableCell>
                        <TableCell>{getActionBadge(log.action)}</TableCell>
                        <TableCell>{log.entity ?? "-"}</TableCell>
                        <TableCell>{log.entityId ?? "-"}</TableCell>
                        <TableCell>{log.method ?? "-"}</TableCell>
                        <TableCell>{log.path ?? "-"}</TableCell>
                        <TableCell>{new Date(log.createdAt).toLocaleString()}</TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setExpandedLog(expandedLog?.id === log.id ? null : log)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            {expandedLog?.id === log.id ? "Hide" : "View"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-6 text-gray-500">
                        No audit logs found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
<div className="mt-4">
<CompletePagination
  currentPage={filters.page}
  totalPages={meta.lastPage}
  total={meta.total}
  limit={filters.limit}
  paginate={(pageVal) => {
    const newPage = Number(pageVal);
    if (!isNaN(newPage) && newPage > 0) {
      setFilters(prev => ({ ...prev, page: newPage }));
    } else {
      console.error("Pagination received invalid page:", pageVal);
    }
  }}
/>
</div>


      {/* Expanded Log Modal */}
      {expandedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <Card className="w-11/12 max-w-3xl">
            <CardHeader className="flex justify-between items-center">
              <CardTitle>Log Details - ID {expandedLog.id}</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setExpandedLog(null)}>
                <X className="h-5 w-5" />
              </Button>
            </CardHeader>
              <CardContent className="overflow-auto max-h-96 space-y-4">
  <LogDetail title="Changes" data={expandedLog.changes} />
  <LogDetail title="Before" data={expandedLog.before} />
  <LogDetail title="After" data={expandedLog.after} />
</CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
