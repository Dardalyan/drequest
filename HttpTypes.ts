import { AuthorizationType } from "./HttpEnums";

export type JWTBearer = {
    type:AuthorizationType.Bearer;
    token:string;
}

export type Basic = {
    type:AuthorizationType.Basic;    
    username:string;
    password: string; 
}

export type DigestCredential = {
    type:AuthorizationType.Digest;    
    username: string;
    realm: string;
    nonce: string;
    uri: string;
    response: string;
}

export type ApiKey = {
    type:AuthorizationType.ApiKey;    
    header:string;
    key:string;
}