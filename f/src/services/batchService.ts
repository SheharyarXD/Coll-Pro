import { apiClient } from "../lib/api";
import {API_ENDPOINTS} from "@/constants";
import axios from "axios";

export interface BatchFailedFile {
  id: number;
  name: string;
  type: string;
  failedFile: string | null;
  errorFile: string | null;
  errorMessage: string | null;
  status: string;
  createdAt: string;
}

export interface BatchFileDownload {
  filePath: string;
  fileName: string;
}

export const batchService = {
  async getFailedFiles(): Promise<BatchFailedFile[]> {
    const response = await apiClient.get<BatchFailedFile[]>('/batches/failed-files');
    console.log('----------response getFailedFiles------:', response);

    if (!response.success) throw new Error(response.error || "Failed to fetch failed files");
    return response.data as BatchFailedFile[];
  },
  async downloadFile(filePath: string): Promise<void> {
    try {
      const res = await axios.post(
          `${API_ENDPOINTS.FILE_DOWNLOAD}`,
          { filePath },
          { responseType: "blob" } // IMPORTANT
      );

      // try to get filename from headers
      const cd = res.headers["content-disposition"] || "";
      const match = cd.match(/filename="(.+?)"/);
      const filename = match?.[1] || filePath.split('/').pop();

      const blobUrl = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download error:', error);
      throw error;
    }
  },
};