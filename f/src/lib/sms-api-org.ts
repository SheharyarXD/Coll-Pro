import { SenderId } from "../types/sms";

export const getSenderIds = async (): Promise<SenderId[]> => {
  const response = await fetch("/api/sender-ids");
  if (!response.ok) {
    throw new Error("Failed to fetch sender IDs");
  }
  return response.json();
};

export const updateSmsLimit = async (
  id: string,
  limit: number | null,
): Promise<SenderId> => {
  const response = await fetch(`/api/sender-ids/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ limit }),
  });
  if (!response.ok) {
    throw new Error("Failed to update SMS limit");
  }
  return response.json();
};
