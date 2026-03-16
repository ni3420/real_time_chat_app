import { Client, Databases, ID, Query ,Storage} from "appwrite";
import { confi } from "../confi/confi";

export class ChatService {
    client = new Client();
    databases;
    bucket;

    constructor() {
        this.client
            .setEndpoint(confi.endpoint)
            .setProject(confi.projectId);
        this.databases = new Databases(this.client);
        this.bucket=new Storage(this.client)
    }

    async sendMessage({ senderId, receiverId, text, imageId = "" }) {
        try {
            return await this.databases.createDocument(
                confi.databaseId,
                confi.messagesCollectionId,
                ID.unique(),
                {
                    senderId,
                    receiverId,
                    content:text,
                    Images:imageId,
                }
            );
        } catch (error) {
            console.log(error)
            throw error;
        }
    }

    async getMessages(senderId, receiverId) {
        try {
            return await this.databases.listDocuments(
                confi.databaseId,
                confi.messagesCollectionId,
                [
                    Query.or([
                        Query.and([Query.equal("senderId", senderId), Query.equal("receiverId", receiverId)]),
                        Query.and([Query.equal("senderId", receiverId), Query.equal("receiverId", senderId)])
                    ]),
                ]
            );
        } catch (error) {
            console.log(error)
            return [];
        }
    }
    // In your ChatService class
async deleteMessage(messageId) {
    try {
        await this.databases.deleteDocument(
            confi.databaseId,
            confi.messagesCollectionId,
            messageId
        );
        return true;
    } catch (error) {
        console.error("Delete failed:", error);
        return false;
    }
}



    subscribeMessages(callback) {
        const channel = `databases.${confi.databaseId}.collections.${confi.messagesCollectionId}.documents`;
        
        return this.client.subscribe(channel, (response) => {
            callback(response)
        });
    }

    async uploadFile(file) {

        try {
            return await this.bucket.createFile(
                confi.bucketId, // Ensure this is in your confi.js
                ID.unique(),
                file
            );
        } catch (error) {
            console.error("Appwrite service :: uploadFile :: error", error);
            return false;
        }
    }



getFileView(fileId) {
    
    try {
        // Syntax: storage.getFileView(bucketId, fileId)
        return this.bucket.getFileView(
            confi.bucketId, 
            fileId

        );
        
    } catch (error) {
        console.error("404 Error - Check bucketId or fileId:", error);
        return null;
    }

    
}

    getFileDownload(fileid)
    {
        return this.bucket.getFileDownload(confi.bucketId,fileid)
    }


    async deleteFile(fileId) {
        try {
            await this.bucket.deleteFile(confi.bucketId, fileId);
            return true;
        } catch (error) {
            console.error("Appwrite service :: deleteFile :: error", error);
            return false;
        }
    }
}

    


const chatService = new ChatService();
export default chatService;