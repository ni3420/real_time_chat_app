import { Client, Account, ID } from "appwrite";
import { confi } from "../confi/confi";
import profileService from "./profiles";

export class AuthService {
    client = new Client();
    account;

    constructor() {
        this.client
            .setEndpoint(confi.endpoint)
            .setProject(confi.projectId);
        this.account = new Account(this.client);
    }

    async createAccount({ email, password, name} ) {
        try {
            const userAccount = await this.account.create(ID.unique(), email, password, name,);
            if(userAccount)
            {
                const profile=await profileService.createProfile(userAccount)
                if(profile)
                {
                    return await this.login({email,password})
                }
            }
            return userAccount
         

        } catch (error) {
            console.log(error)
            throw error;
        }
    }

    async login({ email, password }) {
        try {
            return await this.account.createEmailPasswordSession(email, password);
            
        } catch (error) {
            console.log(error)
            throw error;
        }
    }

    async getCurrentUser() {
        try {
            return await this.account.get();
        } catch (error) {
            console.log(error)
            return null;
        }
    }

    async logout() {
        try {
           return await this.account.deleteSessions();
        } catch (error) {
            console.log(error)
            throw error;
        }
    }
}

const authService = new AuthService();
export default authService;