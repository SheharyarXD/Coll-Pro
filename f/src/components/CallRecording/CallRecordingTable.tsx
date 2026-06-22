import React from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Play,
  Download,
  Eye,
  Star,
  SortAsc,
  SortDesc,
  Phone,
  Clock,
  MapPin,
  Languages,
  Shield,
  Archive,
  Pause,
  GraduationCap,
} from "lucide-react";
import {formatDateTime, formatDuration} from "@/lib/utils.ts";
import { CallRecording } from "@/components/AllCallRecording.tsx";
import AccountDetailsModal from "../AccountDetailsModal";
import { DebtorSearchResult } from "@/Interfaces/DebtorInterface";
import { ResumeIcon, StopIcon } from "@radix-ui/react-icons";
import { useAudioPlayer } from "@/hooks/useAudioPlayer.ts";
import { useLanguage } from "@/contexts/LanguageContext";

interface CallRecordingTableProps {
  data: CallRecording[];
  selectedRecordings: string[];
  setSelectedRecordings: (ids: string[]) => void;
  sortField: string;
  sortDirection: "asc" | "desc";
  onSort: (field: string) => void;
  onView: (account: DebtorSearchResult) => void;
  onToggleStar: (id: string) => void;
  onGrade: (recording: CallRecording) => void;
  compactView: boolean;
  actionLoading?: { [key: string]: boolean };
}

const CallRecordingTable: React.FC<CallRecordingTableProps> = ({
  data,
  selectedRecordings,
  setSelectedRecordings,
  sortField,
  sortDirection,
  onSort,
  onView,
  onToggleStar,
  onGrade,
  compactView,
}) => {
  const { t } = useLanguage();
  const {
    playingId,
    playState,
    playAudioFile,
    pauseAudio,
    resumeAudio,
    stopAudio,
    downloadFile,
  } = useAudioPlayer();
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRecordings(data.map((item) => item.id));
    } else {
      setSelectedRecordings([]);
    }
  };

  const handleSelectItem = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedRecordings([...selectedRecordings, id]);
    } else {
      setSelectedRecordings(selectedRecordings.filter((item) => item !== id));
    }
  };

  const SortButton = ({
    field,
    children,
  }: {
    field: string;
    children: React.ReactNode;
  }) => (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => onSort(field)}
      className="h-auto p-0 font-medium"
    >
      {children}
      {sortField === field &&
        (sortDirection === "asc" ? (
          <SortAsc className="ml-1 h-3 w-3" />
        ) : (
          <SortDesc className="ml-1 h-3 w-3" />
        ))}
    </Button>
  );

  const getStatusBadge = (status: string) => {
    const variants: {
      [key: string]: "default" | "secondary" | "destructive" | "outline";
    } = {
      completed: "default",
      missed: "destructive",
      abandoned: "secondary",
      transferred: "outline",
    };
    return <Badge variant={variants[status] || "default"}>{status}</Badge>;
  };

  const getQualityBadge = (quality: string) => {
    const variants: {
      [key: string]: "default" | "secondary" | "destructive" | "outline";
    } = {
      excellent: "default",
      good: "secondary",
      fair: "outline",
      poor: "destructive",
    };
    return <Badge variant={variants[quality] || "default"}>{quality}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const variants: {
      [key: string]: "default" | "secondary" | "destructive" | "outline";
    } = {
      high: "destructive",
      medium: "outline",
      low: "secondary",
    };
    return <Badge variant={variants[priority] || "default"}>{priority}</Badge>;
  };

  return (
    <div className="rounded-md border bg-card  hover:bg-card ">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox
                checked={
                  selectedRecordings.length === data.length && data.length > 0
                }
                onCheckedChange={handleSelectAll}
              />
            </TableHead>
            <TableHead>
              <SortButton field="date">{t("label.date_time")}</SortButton>
            </TableHead>
            <TableHead>
              <SortButton field="callerName">{t("label.caller")}</SortButton>
            </TableHead>
            <TableHead>
              <SortButton field="agent">{t("button.agent")}</SortButton>
            </TableHead>
            <TableHead>
              <SortButton field="duration">{t("button.duration")}</SortButton>
            </TableHead>
            <TableHead>
              <SortButton field="callType">{t("label.type_1k7dm")}</SortButton>
            </TableHead>
            <TableHead>
              <SortButton field="status">{t("label.status")}</SortButton>
            </TableHead>
            <TableHead>
              <SortButton field="disposition">{t("label.disposition")}</SortButton>
            </TableHead>
            {!compactView && (
              <>
                <TableHead>
                  <SortButton field="department">{t("label.department")}</SortButton>
                </TableHead>
                <TableHead>
                  <SortButton field="location">{t("label.location")}</SortButton>
                </TableHead>
                <TableHead>
                  <SortButton field="language">{t("label.language")}</SortButton>
                </TableHead>
                <TableHead>
                  <SortButton field="priority">{t("label.priority")}</SortButton>
                </TableHead>
              </>
            )}
            <TableHead className="text-right">{t("button.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((recording) => (
            <TableRow key={recording.id}>
              <TableCell>
                <Checkbox
                  checked={selectedRecordings.includes(recording.id)}
                  onCheckedChange={(checked) =>
                    handleSelectItem(recording.id, checked as boolean)
                  }
                />
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <div className="font-medium">{/*{recording.date}*/}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDateTime(recording.startTime)}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <div className="font-medium">{recording.callerName}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {recording.phoneNumber}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <div className="font-medium">{recording.agent}</div>
                  <div className="text-sm text-muted-foreground">
                    {/*{recording.department}*/}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="font-mono text-sm">
                  {formatDuration(recording.duration)}
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  variant={
                    recording.callType === "inbound" ? "default" : "secondary"
                  }
                >
                  {recording.callType}
                </Badge>
              </TableCell>
              <TableCell>{getStatusBadge(recording.status)}</TableCell>
              <TableCell>{recording?.disposition}</TableCell>
              {!compactView && (
                <>
                  <TableCell>{/*{recording.department}*/}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {/*{recording.location}*/}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Languages className="h-3 w-3" />
                      {/*{recording.language}*/}
                    </div>
                  </TableCell>
                  <TableCell>
                    {/* {getPriorityBadge(recording.priority)} */}
                  </TableCell>
                </>
              )}
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <>
                    {playState === "stop" || playingId !== recording.id ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() =>
                          playAudioFile({
                            id: recording.id,
                            campaignId: recording?.campaignId || "",
                            phoneNumber: recording.phoneNumber,
                          })
                        }
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                    ) : playState === "play" || playState === "resume" ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={pauseAudio}
                      >
                        <Pause className="h-4 w-4" />
                      </Button>
                    ) : playState === "pause" ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={resumeAudio}
                      >
                        <ResumeIcon className="h-4 w-4" />
                      </Button>
                    ) : null}

                    {playingId === recording.id && playState !== "stop" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={stopAudio}
                      >
                        <StopIcon className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() =>
                        downloadFile({
                          campaignId: recording?.campaignId || "",
                          phoneNumber: recording.phoneNumber,
                        })
                      }
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => onView(recording.account)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>

                  {/* Add Grade Button Here */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => onGrade(recording)}
                    title={t("button.grade_call")}
                  >
                    <GraduationCap className="h-4 w-4" />
                  </Button>

                  {/*{recording.isConfidential && (*/}
                  {/*  <Shield className="h-4 w-4 text-red-500" />*/}
                  {/*)}*/}
                  {/*{recording.isArchived && (*/}
                  {/*  <Archive className="h-4 w-4 text-gray-500" />*/}
                  {/*)}*/}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default CallRecordingTable;
