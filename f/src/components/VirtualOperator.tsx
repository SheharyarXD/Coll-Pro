import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Bot,
  Trash2,
  Key,
  PhoneCall,
  CheckCircle2,
} from "lucide-react";
import { ApiResponse } from "@/types/api";
import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import { useLanguage } from "../contexts/LanguageContext";

/* ================= TYPES ================= */

interface Credential {
  id: number;
  username: string;
  apiUrl: string;
  description?: string;
}


/* ================= COMPONENT ================= */

const VirtualOperatorCrud: React.FC = () => {
  const { t } = useLanguage();
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [selectedCredentialId, setSelectedCredentialId] = useState<number | null>(null);
  const [apiResult, setApiResult] = useState<any>(null);

  /* ---------- Credential Form ---------- */
  const [credentialForm, setCredentialForm] = useState({
    username: "",
    password: "",
    apiUrl: "https://web.cyber-net.uz/index.php/dashboard?task=api.json",
    description: "",
  });

  /* ---------- Call Form ---------- */
  const [callForm, setCallForm] = useState({
    phoneNumber: "",
    scriptType: "pre_script_________mx",
  });

  /* ================= EFFECTS ================= */

  useEffect(() => {
    fetchCredentials();
  }, []);

  /* ================= API FUNCTIONS ================= */

  const fetchCredentials = async () => {
  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const response: ApiResponse = await apiClient.get(
    API_ENDPOINTS.CREDENTIAL
  );

  let credentialsList = [];

  if (response.success) {
    credentialsList = response.data;
  }

  setCredentials(credentialsList);
};

const createCredential = async () => {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const response: ApiResponse = await apiClient.post(
    API_ENDPOINTS.CREDENTIAL,
    credentialForm
  );

  if (response.success) {
    fetchCredentials();
    setCredentialForm({
      username: "",
      password: "",
      apiUrl: credentialForm.apiUrl,
      description: "",
    });
  }
};


  const deleteCredential = async (id: number) => {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const response: ApiResponse = await apiClient.delete(
    `${API_ENDPOINTS.CREDENTIAL}/${id}`
  );

  if (response.success) {
    if (selectedCredentialId === id) {
      setSelectedCredentialId(null);
    }
    fetchCredentials();
  }
};


const sendCreateCall = async () => {
  if (!selectedCredentialId) return;

  await new Promise((resolve) => setTimeout(resolve, 1000));

  const payload = {
    type: "create",
    data: [
      {
        phone_number: callForm.phoneNumber,
        type: callForm.scriptType,
        gender_voice: "female",
        language: "en",
        rl_clientName: "John",
        rl_clientSurname: "Doe",
        rl_dpd: 2,
        rl_paymentDate: "2025-07-06",
        rl_paymentAmount: "1400",
        rl_prolongation15: "15",
        rl_prolongation20: "20",
        rl_prolongation30: "30",
      },
    ],
  };

  const response: ApiResponse = await apiClient.post(
    `${API_ENDPOINTS.CREDENTIAL}/${selectedCredentialId}/call`,
    payload
  );

  if (response.success) {
    setApiResult(response.data);
  }
};

  /* ================= UI ================= */

  return (
    <div className="space-y-8">

      {/* ================= CREATE CREDENTIAL ================= */}
      <Card className="rounded-2xl  backdrop-blur-xl shadow-xl ">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Key className="h-5 w-5 " />
            {t("label.api_credentials")}
            <Badge className="ml-auto">{t("label.secure")}</Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>{t("label.username_3bpm2y")}</Label>
            <Input
              value={credentialForm.username}
              onChange={(e) =>
                setCredentialForm({ ...credentialForm, username: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label>{t("label.password_l71ry3")}</Label>
            <Input
              type="password"
              value={credentialForm.password}
              onChange={(e) =>
                setCredentialForm({ ...credentialForm, password: e.target.value })
              }
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label>{t("label.api_url")}</Label>
            <Input
              value={credentialForm.apiUrl}
              onChange={(e) =>
                setCredentialForm({ ...credentialForm, apiUrl: e.target.value })
              }
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label>{t("label.description")}</Label>
            <Input
              value={credentialForm.description}
              onChange={(e) =>
                setCredentialForm({
                  ...credentialForm,
                  description: e.target.value,
                })
              }
            />
          </div>

          <div className="md:col-span-2">
            <Button
              onClick={createCredential}
              className="w-full rounded-xl btn-primary  text-white"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {t("button.save_credential")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ================= CREDENTIAL LIST ================= */}
      <Card className="rounded-2xl  backdrop-blur-xl shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Bot className="h-5 w-5 " />
            {t("label.saved_api_credentials")}
          </CardTitle>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("label.select")}</TableHead>
                <TableHead>{t("label.username_3bpm2y")}</TableHead>
                <TableHead>{t("label.api_url")}</TableHead>
                <TableHead>{t("label.description")}</TableHead>
                <TableHead className="text-right">{t("label.action")}</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {credentials.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <input
                      type="radio"
                      checked={selectedCredentialId === c.id}
                      onChange={() => setSelectedCredentialId(c.id)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{c.username}</TableCell>
                  <TableCell className="truncate max-w-[260px]">
                    {c.apiUrl}
                  </TableCell>
                  <TableCell>{c.description}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={() => deleteCredential(c.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ================= CREATE CALL ================= */}
      {/* <Card className="rounded-2xl bg-gradient-to-br from-indigo-50/60 to-purple-50/60 dark:from-indigo-950/40 dark:to-purple-950/40 backdrop-blur-xl shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <PhoneCall className="h-5 w-5 text-indigo-600" />
            Create Call Task
            <Badge className="ml-auto bg-indigo-600 text-white">LIVE</Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input
                placeholder="998xxxxxxxxx"
                value={callForm.phoneNumber}
                onChange={(e) =>
                  setCallForm({ ...callForm, phoneNumber: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Script Type</Label>
              <Input
                value={callForm.scriptType}
                onChange={(e) =>
                  setCallForm({ ...callForm, scriptType: e.target.value })
                }
              />
            </div>
          </div>

          <Button
            onClick={sendCreateCall}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600"
          >
            🚀 Send Create Call Request
          </Button>

          {apiResult && (
            <>
              <Separator />
              <Alert>
                <AlertDescription>
                  <pre className="text-xs overflow-auto">
                    {JSON.stringify(apiResult, null, 2)}
                  </pre>
                </AlertDescription>
              </Alert>
            </>
          )}
        </CardContent>
      </Card> */}
    </div>
  );
};

export default VirtualOperatorCrud;
