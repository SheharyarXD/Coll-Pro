import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  CheckSquare,
  Clock,
  User,
  Tag,
  Edit,
  Save,
  X,
  Calendar,
  FileText,
  AlertCircle,
  CheckCircle,
  Flag,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Priority } from "../types/legal-document";
import { useLanguage } from "../contexts/LanguageContext";

interface Task {
  id: string;
  title: string;
  description: string;
  caseId?: string;
  assignedTo: string;
  dueDate: string;
  priority: Priority;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  category:
    | "document_review"
    | "court_filing"
    | "client_meeting"
    | "research"
    | "follow_up"
    | "other";
  createdAt: string;
  completedAt?: string;
  tags: string[];
}

interface TaskComment {
  id: string;
  content: string;
  createdBy: string;
  createdAt: string;
}

interface TaskActivity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  user: string;
}

interface TaskDetailsProps {
  task: Task;
  onBack: () => void;
  onUpdate?: (updatedTask: Task) => void;
}

const TaskDetails: React.FC<TaskDetailsProps> = ({
  task,
  onBack,
  onUpdate,
}) => {
  const { t } = useLanguage();
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedTask, setEditedTask] = useState<Task>(task);
  const [comments, setComments] = useState<TaskComment[]>([
    {
      id: "1",
      content: "Task has been assigned and work will begin shortly.",
      createdBy: "Admin",
      createdAt: new Date(
        Date.now() - 3 * 24 * 60 * 60 * 1000,
      ).toLocaleString(),
    },
  ]);
  const [newComment, setNewComment] = useState("");
  const [activities] = useState<TaskActivity[]>([
    {
      id: "1",
      type: "created",
      description: "Task created",
      timestamp: task.createdAt,
      user: "System",
    },
    {
      id: "2",
      type: "assigned",
      description: `Task assigned to ${task.assignedTo}`,
      timestamp: task.createdAt,
      user: "Admin",
    },
  ]);

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: Task["status"]) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getCategoryColor = (category: Task["category"]) => {
    switch (category) {
      case "document_review":
        return "bg-purple-100 text-purple-800";
      case "court_filing":
        return "bg-red-100 text-red-800";
      case "client_meeting":
        return "bg-blue-100 text-blue-800";
      case "research":
        return "bg-indigo-100 text-indigo-800";
      case "follow_up":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleEditToggle = () => {
    if (isEditMode && onUpdate) {
      onUpdate(editedTask);
    }
    setIsEditMode(!isEditMode);
  };

  const handleCancelEdit = () => {
    setEditedTask(task);
    setIsEditMode(false);
  };

  const handleFieldChange = (field: keyof Task, value: any) => {
    setEditedTask((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddComment = () => {
    
    if (!newComment.trim()) return;
    const comment: TaskComment = {
      id: Date.now().toString(),
      content: newComment,
      createdBy: "Current User",
      createdAt: new Date().toLocaleString(),
    };
    setComments([comment, ...comments]);
    setNewComment("");
  };

  const displayTask = isEditMode ? editedTask : task;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("button.back_to_tasks")}
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{displayTask.title}</h1>
            <p className="text-gray-500">{t("label.task_details")}</p>
          </div>
        </div>
        <div className="flex space-x-2">
          {isEditMode ? (
            <>
              <Button variant="outline" onClick={handleCancelEdit}>
                <X className="h-4 w-4 mr-2" />
                {t("button.cancel")}
              </Button>
              <Button onClick={handleEditToggle}>
                <Save className="h-4 w-4 mr-2" />
                {t("button.save_changes")}
              </Button>
            </>
          ) : (
            <Button onClick={handleEditToggle}>
              <Edit className="h-4 w-4 mr-2" />
              {t("button.edit_task")}
            </Button>
          )}
        </div>
      </div>

      {/* Key Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Flag className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.priority")}</p>
                {isEditMode ? (
                  <Select
                    value={editedTask.priority}
                    onValueChange={(value) =>
                      handleFieldChange("priority", value as Priority)
                    }
                  >
                    <SelectTrigger className="w-[120px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">{t("label.high")}</SelectItem>
                      <SelectItem value="medium">{t("label.medium")}</SelectItem>
                      <SelectItem value="low">{t("label.low")}</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={getPriorityColor(displayTask.priority)}>
                    {displayTask.priority.toUpperCase()}
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckSquare className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.status")}</p>
                {isEditMode ? (
                  <Select
                    value={editedTask.status}
                    onValueChange={(value) =>
                      handleFieldChange("status", value)
                    }
                  >
                    <SelectTrigger className="w-[140px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">{t("label.pending")}</SelectItem>
                      <SelectItem value="in_progress">{t("button.in_progress")}</SelectItem>
                      <SelectItem value="completed">{t("label.completed")}</SelectItem>
                      <SelectItem value="cancelled">{t("label.cancelled")}</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={getStatusColor(displayTask.status)}>
                    {displayTask.status.replace("_", " ").toUpperCase()}
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.assigned_to_en1b77")}</p>
                <p className="text-sm font-semibold">
                  {displayTask.assignedTo}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.due_date")}</p>
                <p className="text-sm font-semibold">
                  {new Date(displayTask.dueDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabbed Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">{t("button.overview")}</TabsTrigger>
          <TabsTrigger value="comments">{t("label.comments")}</TabsTrigger>
          <TabsTrigger value="activity">{t("label.activity")}</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.task_information")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>{t("label.task_title")}</Label>
                {isEditMode ? (
                  <Input
                    value={editedTask.title}
                    onChange={(e) => handleFieldChange("title", e.target.value)}
                  />
                ) : (
                  <p className="text-sm font-medium mt-1">
                    {displayTask.title}
                  </p>
                )}
              </div>

              <div>
                <Label>{t("label.description")}</Label>
                {isEditMode ? (
                  <Textarea
                    value={editedTask.description}
                    onChange={(e) =>
                      handleFieldChange("description", e.target.value)
                    }
                    rows={4}
                  />
                ) : (
                  <p className="text-sm text-gray-700 mt-1">
                    {displayTask.description}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("label.category")}</Label>
                  {isEditMode ? (
                    <Select
                      value={editedTask.category}
                      onValueChange={(value) =>
                        handleFieldChange("category", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="document_review">
                          {t("label.document_review")}
                        </SelectItem>
                        <SelectItem value="court_filing">
                          {t("label.court_filing")}
                        </SelectItem>
                        <SelectItem value="client_meeting">
                          {t("label.client_meeting")}
                        </SelectItem>
                        <SelectItem value="research">{t("label.research")}</SelectItem>
                        <SelectItem value="follow_up">{t("label.follow_up")}</SelectItem>
                        <SelectItem value="other">{t("label.other")}</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Badge className={getCategoryColor(displayTask.category)}>
                      {displayTask.category.replace("_", " ").toUpperCase()}
                    </Badge>
                  )}
                </div>
                <div>
                  <Label>{t("label.case_id")}</Label>
                  {isEditMode ? (
                    <Input
                      value={editedTask.caseId || ""}
                      onChange={(e) =>
                        handleFieldChange("caseId", e.target.value)
                      }
                    />
                  ) : (
                    <p className="text-sm font-medium mt-1">
                      {displayTask.caseId || "N/A"}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label>{t("label.tags")}</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {displayTask.tags.map((tag, index) => (
                    <Badge key={index} variant="outline">
                      <Tag className="h-3 w-3 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                  {displayTask.tags.length === 0 && (
                    <p className="text-sm text-gray-500">{t("label.no_tags")}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("label.created_at")}</Label>
                  <p className="text-sm font-medium mt-1">
                    {new Date(displayTask.createdAt).toLocaleString()}
                  </p>
                </div>
                {displayTask.completedAt && (
                  <div>
                    <Label>{t("label.completed_at")}</Label>
                    <p className="text-sm font-medium mt-1">
                      {new Date(displayTask.completedAt).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Comments Tab */}
        <TabsContent value="comments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.task_comments")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Textarea
                  placeholder={t("label.add_a_comment")}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                />
                <Button
                  onClick={handleAddComment}
                  disabled={!newComment.trim()}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  {t("button.add_comment")}
                </Button>
              </div>

              <div className="space-y-3">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="border-l-4 border-blue-500 bg-gray-50 p-4 rounded"
                  >
                    <p className="text-sm text-gray-700">{comment.content}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-500">
                        {comment.createdBy}
                      </span>
                      <span className="text-xs text-gray-500">
                        {comment.createdAt}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.task_activity")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start space-x-3 pb-4 border-b last:border-b-0"
                  >
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <Clock className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {activity.description}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-gray-500">
                          {activity.user}
                        </span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">
                          {activity.timestamp}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TaskDetails;
