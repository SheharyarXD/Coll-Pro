import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import { Clock, MessageSquare, Plus, Save, User, X } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { TabsContent } from "@/components/ui/tabs.tsx";
import React, { useEffect, useState } from "react";
import { ApiResponse } from "@/types/api.ts";
import apiClient from "@/lib/api.ts";
import { API_ENDPOINTS } from "@/constants";
import { toast } from "@/components/ui/use-toast.ts";
import { useAuth } from "@/contexts/AuthContext.tsx";
import { useLanguage } from "../../contexts/LanguageContext";

interface Note {
  id: number | undefined;
  title: string;
  content: string;
  type: "note" | "action" | "follow-up" | "payment";
  createdBy: string | undefined;
  createdAt: string;
  priority: "low" | "medium" | "high";
  accountId: string;
}

type TabNotesProps = {
  accountId: string;
};
const TabNotes: React.FC<TabNotesProps> = ({ accountId }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [showAddNote, setShowAddNote] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState({
    title: "",
    content: "",
    type: "note" as Note["type"],
    priority: "medium" as Note["priority"],
  });
  const handleAddNote = async () => {
    
    if (!newNote.title.trim() || !newNote.content.trim()) return;

    const note: Note = {
      accountId,
      id: undefined,
      title: newNote.title,
      content: newNote.content,
      type: newNote.type,
      createdBy: user?.id,
      createdAt: new Date().toISOString(),
      priority: newNote.priority,
    };
    try {
      const response: ApiResponse = await apiClient.post(
        API_ENDPOINTS.NOTES,
        note,
      );
      if (response.success) {
        toast({
          title: t("message.note_added"),
          description: t("message.note_added_successfully"),
          variant: "default",
        });
        if (response.data) {
          setNotes([response.data, ...notes]);
        }
      }
    } catch (error) {
      console.error("Error saving note:", error);
      alert("Error saving note. Please try again.");
    }

    setNewNote({ title: "", content: "", type: "note", priority: "medium" });
    setShowAddNote(false);
  };

  const handleCancelAddNote = () => {
    setNewNote({ title: "", content: "", type: "note", priority: "medium" });
    setShowAddNote(false);
  };

  const getPriorityColor = (priority: Note["priority"]) => {
    switch (priority) {
      case "high":
        return "border-l-red-500";
      case "medium":
        return "border-l-yellow-500";
      case "low":
        return "border-l-green-500";
      default:
        return "border-l-gray-500";
    }
  };

  const getTypeColor = (type: Note["type"]) => {
    switch (type) {
      case "note":
        return "bg-blue-100 text-blue-800";
      case "action":
        return "bg-green-100 text-green-800";
      case "follow-up":
        return "bg-yellow-100 text-yellow-800";
      case "payment":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);
  const fetchNotes = async () => {
    
    try {
      const response: ApiResponse = await apiClient.get(
        `${API_ENDPOINTS.NOTES}?account.id=${accountId}`,
      );
      if (!response.success) {
        toast({
          title: t("message.something_wrong"),
          description: response.message,
          variant: "destructive",
        });
        return;
      }
      setNotes(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <TabsContent value="notes" className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <MessageSquare className="h-5 w-5 mr-2" />
              {t("label.notes_and_actions")}
            </div>
            <Button onClick={() => setShowAddNote(true)} disabled={showAddNote}>
              <Plus className="h-4 w-4 mr-2" />
              {t("button.add_note")}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add Note Form */}
          {showAddNote && (
            <Card className="border-2 border-dashed border-gray-300">
              <CardContent className="p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="note-title">{t("label.title")}</Label>
                    <Input
                      id="note-title"
                      placeholder={t("label.enter_note_title")}
                      value={newNote.title}
                      onChange={(e) =>
                        setNewNote({ ...newNote, title: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="note-type">{t("label.type_1k7dm")}</Label>
                    <select
                      id="note-type"
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                      value={newNote.type}
                      onChange={(e) =>
                        setNewNote({
                          ...newNote,
                          type: e.target.value as Note["type"],
                        })
                      }
                    >
                      <option value="note">{t("label.note")}</option>
                      <option value="action">{t("label.action")}</option>
                      <option value="follow-up">{t("label.follow_up")}</option>
                      <option value="payment">{t("label.payment")}</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="note-priority">{t("label.priority")}</Label>
                  <select
                    id="note-priority"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                    value={newNote.priority}
                    onChange={(e) =>
                      setNewNote({
                        ...newNote,
                        priority: e.target.value as Note["priority"],
                      })
                    }
                  >
                    <option value="low">{t("label.low")}</option>
                    <option value="medium">{t("label.medium")}</option>
                    <option value="high">{t("label.high")}</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="note-content">{t("label.content")}</Label>
                  <Textarea
                    id="note-content"
                    placeholder={t("label.enter_note_content")}
                    rows={4}
                    value={newNote.content}
                    onChange={(e) =>
                      setNewNote({ ...newNote, content: e.target.value })
                    }
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={handleCancelAddNote}>
                    <X className="h-4 w-4 mr-2" />
                    {t("button.cancel")}
                  </Button>
                  <Button onClick={handleAddNote}>
                    <Save className="h-4 w-4 mr-2" />
                    {t("button.save_note")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notes List */}
          <div className="space-y-3">
            {notes.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{t("label.no_notes_or_actions_recorded_yet")}</p>
                <p className="text-sm">
                  {t("label.click_add_note_to_create_your_first_entry")}
                </p>
              </div>
            ) : (
              notes.map((note) => (
                <Card
                  key={note.id}
                  className={`border-l-4 ${getPriorityColor(note.priority)}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-lg">{note.title}</h4>
                        <Badge className={getTypeColor(note.type)}>
                          {note.type.toUpperCase()}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={
                            note.priority === "high"
                              ? "border-red-500 text-red-700"
                              : note.priority === "medium"
                                ? "border-yellow-500 text-yellow-700"
                                : "border-green-500 text-green-700"
                          }
                        >
                          {note.priority.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-3 whitespace-pre-wrap">
                      {note.content}
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span className="flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        {note.createdBy}
                      </span>
                      <span className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {note.createdAt}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
};

export default TabNotes;
