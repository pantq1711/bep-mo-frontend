import { api } from "./client";

export function issueUploadSession(payload) {
  return api.post("/media/upload-sessions", payload).then((r) => r.data);
}
