
export const confi = {
    endpoint: String(import.meta.env.VITE_APPWRITE_ENDPOINT),
    projectId: String(import.meta.env.VITE_APPWRITE_PROJECT_ID),
    databaseId: String(import.meta.env.VITE_DATABASE_ID),
    messagesCollectionId: String(import.meta.env.VITE_COLLECTION_MESSAGES),
    profilesCollectionId: String(import.meta.env.VITE_COLLECTION_PROFILES),
    conversationsCollectionId: String(import.meta.env.VITE_COLLECTION_CONVERSATIONS),
    membersCollectionId: String(import.meta.env.VITE_COLLECTION_MEMBERS),
    bucketId: String(import.meta.env.VITE_STORAGE_BUCKET_ID), 
    GiphyFetch_id:String(import.meta.env.VITE_GiphyFetch)
};