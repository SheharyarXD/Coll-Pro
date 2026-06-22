import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  Edit,
  Save,
  X,
  Bell,
  FileText,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "../contexts/LanguageContext";

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  caseId?: string;
  type: "hearing" | "deadline" | "meeting" | "reminder" | "filing";
  location?: string;
  attendees: string[];
  description?: string;
  isAllDay?: boolean;
  reminder?: number;
}

interface EventNote {
  id: string;
  content: string;
  createdBy: string;
  createdAt: string;
}

interface CalendarEventDetailsProps {
  event: CalendarEvent;
  onBack: () => void;
  onUpdate?: (updatedEvent: CalendarEvent) => void;
}

const CalendarEventDetails: React.FC<CalendarEventDetailsProps> = ({
  event,
  onBack,
  onUpdate,
}) => {
  const { t } = useLanguage();
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedEvent, setEditedEvent] = useState<CalendarEvent>(event);
  const [notes, setNotes] = useState<EventNote[]>([
    {
      id: "1",
      content: "Event confirmed with all attendees",
      createdBy: "Admin",
      createdAt: new Date(
        Date.now() - 2 * 24 * 60 * 60 * 1000,
      ).toLocaleString(),
    },
  ]);
  const [newNote, setNewNote] = useState("");

  const getTypeColor = (type: CalendarEvent["type"]) => {
    switch (type) {
      case "hearing":
        return "bg-red-100 text-red-800";
      case "deadline":
        return "bg-orange-100 text-orange-800";
      case "meeting":
        return "bg-blue-100 text-blue-800";
      case "filing":
        return "bg-purple-100 text-purple-800";
      case "reminder":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleEditToggle = () => {
    if (isEditMode && onUpdate) {
      onUpdate(editedEvent);
    }
    setIsEditMode(!isEditMode);
  };

  const handleCancelEdit = () => {
    setEditedEvent(event);
    setIsEditMode(false);
  };

  const handleFieldChange = (field: keyof CalendarEvent, value: any) => {
    setEditedEvent((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    const note: EventNote = {
      id: Date.now().toString(),
      content: newNote,
      createdBy: "Current User",
      createdAt: new Date().toLocaleString(),
    };
    setNotes([note, ...notes]);
    setNewNote("");
  };

  const formatDateTime = (date: Date) => {
    
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "full",
      timeStyle: "short",
    }).format(date);
  };

  const displayEvent = isEditMode ? editedEvent : event;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("button.back_to_calendar")}
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{displayEvent.title}</h1>
            <p className="text-gray-500">{t("label.event_details")}</p>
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
              {t("button.edit_event")}
            </Button>
          )}
        </div>
      </div>

      {/* Key Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.event_type")}</p>
                {isEditMode ? (
                  <Select
                    value={editedEvent.type}
                    onValueChange={(value) => handleFieldChange("type", value)}
                  >
                    <SelectTrigger className="w-[120px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hearing">{t("label.hearing")}</SelectItem>
                      <SelectItem value="deadline">{t("label.deadline")}</SelectItem>
                      <SelectItem value="meeting">{t("label.meeting")}</SelectItem>
                      <SelectItem value="filing">{t("label.filing")}</SelectItem>
                      <SelectItem value="reminder">{t("label.reminder")}</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={getTypeColor(displayEvent.type)}>
                    {displayEvent.type.toUpperCase()}
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.start_time")}</p>
                <p className="text-sm font-semibold">
                  {displayEvent.start.toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.attendees")}</p>
                <p className="text-sm font-semibold">
                  {displayEvent.attendees.length} {t("label.people")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Bell className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.reminder")}</p>
                <p className="text-sm font-semibold">
                  {displayEvent.reminder
                    ? `${displayEvent.reminder} min before`
                    : "None"}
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
          <TabsTrigger value="notes">{t("label.notes")}</TabsTrigger>
          <TabsTrigger value="attendees">{t("label.attendees")}</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.event_information")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("label.event_title")}</Label>
                  {isEditMode ? (
                    <Input
                      value={editedEvent.title}
                      onChange={(e) =>
                        handleFieldChange("title", e.target.value)
                      }
                    />
                  ) : (
                    <p className="text-sm font-medium mt-1">
                      {displayEvent.title}
                    </p>
                  )}
                </div>
                <div>
                  <Label>{t("label.case_id")}</Label>
                  {isEditMode ? (
                    <Input
                      value={editedEvent.caseId || ""}
                      onChange={(e) =>
                        handleFieldChange("caseId", e.target.value)
                      }
                    />
                  ) : (
                    <p className="text-sm font-medium mt-1">
                      {displayEvent.caseId || "N/A"}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("label.start_date_and_time")}</Label>
                  <p className="text-sm font-medium mt-1">
                    {formatDateTime(displayEvent.start)}
                  </p>
                </div>
                <div>
                  <Label>{t("label.end_date_and_time")}</Label>
                  <p className="text-sm font-medium mt-1">
                    {formatDateTime(displayEvent.end)}
                  </p>
                </div>
              </div>

              <div>
                <Label>{t("label.location")}</Label>
                {isEditMode ? (
                  <Input
                    value={editedEvent.location || ""}
                    onChange={(e) =>
                      handleFieldChange("location", e.target.value)
                    }
                    placeholder={t("label.enter_location")}
                  />
                ) : (
                  <div className="flex items-center space-x-2 mt-1">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <p className="text-sm font-medium">
                      {displayEvent.location || "No location specified"}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <Label>{t("label.description")}</Label>
                {isEditMode ? (
                  <Textarea
                    value={editedEvent.description || ""}
                    onChange={(e) =>
                      handleFieldChange("description", e.target.value)
                    }
                    placeholder={t("label.enter_event_description")}
                    rows={4}
                  />
                ) : (
                  <p className="text-sm text-gray-700 mt-1">
                    {displayEvent.description || "No description provided"}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notes Tab */}
        <TabsContent value="notes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.event_notes")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Textarea
                  placeholder={t("label.add_a_note_about_this_event")}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  rows={3}
                />
                <Button onClick={handleAddNote} disabled={!newNote.trim()}>
                  <FileText className="h-4 w-4 mr-2" />
                  {t("button.add_note")}
                </Button>
              </div>

              <div className="space-y-3">
                {notes.map((note) => (
                  <div
                    key={note.id}
                    className="border-l-4 border-blue-500 bg-gray-50 p-4 rounded"
                  >
                    <p className="text-sm text-gray-700">{note.content}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-500">
                        {note.createdBy}
                      </span>
                      <span className="text-xs text-gray-500">
                        {note.createdAt}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Attendees Tab */}
        <TabsContent value="attendees" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.event_attendees")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {displayEvent.attendees.map((attendee, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                        {attendee.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium">{attendee}</p>
                        <p className="text-sm text-gray-500">{t("label.attendee")}</p>
                      </div>
                    </div>
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                ))}
                {displayEvent.attendees.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                    <p>{t("label.no_attendees_added_yet")}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CalendarEventDetails;
