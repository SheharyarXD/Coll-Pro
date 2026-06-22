import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BatchFailedFile, batchService } from '@/services/batchService';
import {AlertCircle, Download, FileX, Loader2, RefreshCw} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {Badge} from "@/components/ui/badge.tsx";
import {formatDateTime} from "@/lib/utils.ts";
import {useToast} from "@/components/ui/use-toast.ts";
import { useLanguage } from "../contexts/LanguageContext";

const BatchProcessingLogs: React.FC = () => {
  const { t } = useLanguage();
  const {toast } = useToast();
  const [failedFiles, setFailedFiles] = useState<BatchFailedFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);

  const fetchFailedFiles = async () => {
    
    setLoading(true);
    try {
      const files = await batchService.getFailedFiles();
      setFailedFiles(files);
    } catch (error) {
      toast({
        title: t("message.dashboard_status_failed"),
        description: `Failed to fetch batch processing logs`,
        variant: "destructive",
      });
      console.error('Error fetching failed files:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFailedFiles();
  }, []);

  const handleDownload = async (id: number, fileKey: 'failedFile' | 'errorFile' = 'failedFile') => {
    
    setDownloading(`${id}-${fileKey}`);
    try {
      const failedFile: BatchFailedFile | undefined = failedFiles.find( f => f.id === id);
      if (!failedFile) {
        toast({
          title: t("message.failed_to_download"),
          description: `Failed to download failed file`,
          variant: "destructive",
        });
        return;
      }
      const filePath = failedFile[fileKey];
      if (!filePath) {
        toast({
          title: t("message.failed_to_download"),
          description: `File not available for download`,
          variant: "destructive",
        });
        return;
      }
      await batchService.downloadFile(filePath);
      toast({
        title: t("button.agent_tracker_success"),
        description: `File downloaded successfully`,
        variant: "default",
      });
    } catch (error: any) {
      toast({
        title: t("message.failed_to_download_file"),
        description: error?.message || error?.data.error || "Failed to download",
        variant: "destructive",
      });
      console.error('Download error:', error);
    } finally {
      setDownloading(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };


  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileX className="h-5 w-5" />
            {t("label.batch_processing_information")}
          </CardTitle>
          <Button
            onClick={fetchFailedFiles}
            disabled={loading}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {t("button.refresh")}
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin mr-2" />
              {t("label.loading_batch_processing_logs")}
            </div>
          ) : failedFiles.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>{t("label.no_failed_batch_processing_files_found")}</p>
              <p className="text-sm mt-2">{t("label.failed_files_will_appear_here_when_batch_processing_encounte")}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-sm text-gray-600 mb-4">
                {t("label.these_files_contain_records_that_failed_during_batch_process")}
              </div>
              
              <div className="grid gap-4">
                {failedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="border rounded-lg p-4 hover:shadow-sm transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium text-gray-900">{file.name}</h4>
                          <Badge className={getStatusColor(file.status)}>
                            {file.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-500 space-y-1">
                          <p><span className="font-medium">{t("message.type")}</span> {file.type}</p>
                          <p><span className="font-medium">{t("message.created")}</span> {formatDateTime(file.createdAt)}</p>
                          {file.failedFile &&
                              <p><span className="font-medium">{t("message.failed_file")}</span> {file.failedFile.split('/').pop()}
                              </p>
                          }
                          {file.errorFile &&
                              <p><span className="font-medium">{t("message.error_file")}</span> {file.errorFile.split('/').pop()}</p>
                          }
                          {file.errorMessage &&
                              <p className={t("message.text_red_800")}><span className="font-medium">{t("message.campaigns_toast_error")}</span> {file.errorMessage}</p>
                          }
                        </div>
                      </div>
                      <div>
                        {file.failedFile &&
                            <div className={t("message.mb_2")}>
                              <Button
                                  onClick={() => handleDownload(file.id)}
                                  disabled={downloading === `${file.id}-failedFile`}
                                  variant="default"
                                  size="sm"
                                  className="ml-4 "
                              >
                                {downloading === `${file.id}-failedFile` ? (
                                    <RefreshCw className="h-4 w-4 animate-spin"/>
                                ) : (
                                    <>
                                      <Download className="h-4 w-4 mr-2"/>
                                      {t("button.failed_data")}
                                    </>
                                )}
                              </Button>
                            </div>
                        }
                        {file.errorFile &&
                            <div>
                              <Button
                                  onClick={() => handleDownload(file.id,'errorFile')}
                                  disabled={downloading === `${file.id}-errorFile`}
                                  variant="default"
                                  size="sm"
                                  className="ml-4"
                              >
                                {downloading === `${file.id}-errorFile` ? (
                                    <RefreshCw className="h-4 w-4 animate-spin"/>
                                ) : (
                                    <>
                                      <Download className="h-4 w-4 mr-2"/>
                                      {t("button.error_file_bzkeuk")}
                                    </>
                                )}
                              </Button>
                            </div>
                        }

                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BatchProcessingLogs;