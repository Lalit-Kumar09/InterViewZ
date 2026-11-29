import { StreamClient } from "@stream-io/node-sdk";
import { ENV } from "./env.js";

const apiKey = ENV.STREAM_API_KEY;
const apiSecret = ENV.STREAM_API_SECRET;

export const streamClient = new StreamClient(apiKey, apiSecret);

export const assertStreamConfig = () => {
  if (!apiKey || !apiSecret) {
    throw new Error("STREAM_API_KEY or STREAM_API_SECRET is missing in backend environment variables.");
  }
};

export const generateStreamToken = (userId) => {
  assertStreamConfig();
  return streamClient.generateUserToken({ user_id: userId });
};

export const upsertStreamUser = async (userData) => {
  try {
    assertStreamConfig();
    const { id, ...profile } = userData;
    await streamClient.updateUsers({
      users: {
        [id]: { id, ...profile },
      },
    });
    console.log("Stream user upserted successfully:", id);
  } catch (error) {
    console.error("Error upserting Stream user:", error);
    throw error;
  }
};

export const deleteStreamUser = async (userId) => {
  try {
    assertStreamConfig();
    await streamClient.deleteUsers({ user_ids: [userId] });
    console.log("Stream user deleted successfully:", userId);
  } catch (error) {
    console.error("Error deleting the Stream user:", error);
    throw error;
  }
};

export const createStreamChatChannel = async ({ callId, problem, difficulty, userId }) => {
  assertStreamConfig();
  await streamClient.chat.getOrCreateChannel({
    type: "messaging",
    id: callId,
    data: {
      name: `${problem} Session`,
      created_by_id: userId,
      members: [{ user_id: userId }],
      custom: { difficulty },
    },
  });
};

export const addStreamChatMember = async (callId, userId) => {
  assertStreamConfig();
  await streamClient.chat.updateChannel({
    type: "messaging",
    id: callId,
    add_members: [{ user_id: userId }],
  });
};

export const deleteStreamChatChannel = async (callId) => {
  assertStreamConfig();
  await streamClient.chat.deleteChannel({
    type: "messaging",
    id: callId,
    hard_delete: true,
  });
};
