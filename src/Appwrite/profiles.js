import { Client, Databases, Storage, Query, ID } from "appwrite";
import { confi } from "../confi/confi";

export class ProfileService {
    client = new Client();
    databases;
    bucket;

    constructor() {
        this.client
            .setEndpoint(confi.endpoint)
            .setProject(confi.projectId);
        this.databases = new Databases(this.client);
        this.bucket = new Storage(this.client);
    }

    async createProfile({ $id, name, avatar = "" }) {
        try {
            const user= await this.databases.createDocument(
                confi.databaseId,
                confi.profilesCollectionId,
                ID.unique(),
                {userId:$id, name,  avatar }
            );
            if(user)
            {
                return user
            }
        } catch (error) {
            console.log("AppWrite error:",error)
            throw error;
        }
    }

    async updateProfile(userId, { username, avatar }) {
        try {
            return await this.databases.updateDocument(
                confi.databaseId,
                confi.profilesCollectionId,
                userId,
                { username, avatar }
            );
        } catch (error) {
             console.log("AppWrite error:",error)
            throw error;
        }
    }

    async getProfile(userId) {
        try {
            return await this.databases.getDocument(
                confi.databaseId, 
                confi.profilesCollectionId, 
                userId
            );
        } catch (error) {
             console.log("AppWrite error:",error)
            return null;
        }
    }

    async searchProfiles(name) {
        try {
            return await this.databases.listDocuments(
                confi.databaseId,
                confi.profilesCollectionId,
                [Query.equal("name", name)]
            );
        } catch (error) {
             console.log("AppWrite error:",error)
            return false;
        }
    }


    // In profiles.js
async getAllProfiles() {
    try {
        return await this.databases.listDocuments(
            confi.databaseId,
            confi.profilesCollectionId
        );
    } catch (error) {
        console.log("Appwrite service :: getAllProfiles :: error", error);
        return false;
    }
}

    async uploadAvatar(file) {
        try {
            return await this.bucket.createFile(
                confi.bucketId, 
                ID.unique(), 
                file
            );
        } catch (error) {
             console.log("AppWrite error:",error)
            return false;
        }
    }

    getAvatarPreview(fileId) {
        return this.bucket.getFilePreview(confi.bucketId, fileId);
    }

    async deleteAvatar(fileId) {
        try {
            await this.bucket.deleteFile(confi.bucketId, fileId);
            return true;
        } catch (error) {
             console.log("AppWrite error:",error)
            return false;
        }
    }
}

const profileService = new ProfileService();
export default profileService;