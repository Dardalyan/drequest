import { ApiKey, Basic, DigestCredential, JWTBearer } from "./HttpTypes";
import { AuthorizationType, ContentType, Method } from "./HttpEnums";

export type HttpConfig = {
    method?:Method,
    contentType?:ContentType,
    authorizationType?:AuthorizationType,
    credentials?:JWTBearer | Basic | DigestCredential | ApiKey,   
}

export interface IBaseHttpRequest {


    /**
     * Configures the authorization method and credentials for this HTTP request instance.
     *
     * Overloads:
     * 1. Accepts a callback function that returns a credential object.
     * 2. Accepts a credential object directly.
     *
     * @param params.useAuthorization The type of authorization to use (Bearer, Basic, Digest, ApiKey, etc.).
     * @param params.useCredential Either a callback function returning a credential or a credential object directly.
     *
     * @throws Will throw an error if the provided credential type does not match the expected authorization type.
     *
     * @example
     * // Using a direct JWTBearer credential object
     * request.SetAuthorizationConfig({
     *   useAuthorization: AuthorizationType.Bearer,
     *   useCredential: { type: AuthorizationType.Bearer, token: "MY_TOKEN" }
     * });
     *
     * @example
     * // Using a credential callback
     * request.SetAuthorizationConfig({
     *   useAuthorization: AuthorizationType.Basic,
     *   useCredential: () => ({ type: AuthorizationType.Basic, username: "user", password: "pass" })
     * });
     */
    SetAuthorizationConfig(params:{useAuthorization:AuthorizationType,useCredential:()=>JWTBearer|Basic|DigestCredential|ApiKey}):void;
    SetAuthorizationConfig(params:{useAuthorization:AuthorizationType,useCredential:JWTBearer|Basic|DigestCredential|ApiKey}):void;


    /**
     * Sends a POST request to the specified URL.
     * * @template T - The expected response type.
     * @param params.config Optional HttpConfig object containing method, content type, authorization type, and credentials.
     * @param params.url The URL to send the POST request to.
     * @param params.data Optional request body to be sent with the POST request.
     * @returns A Promise resolving to the response parsed as type T.
     */
    Post<T>(params: { config?: HttpConfig | undefined, url: string, data: any | undefined }): Promise<T>;

    /**
     * Sends a GET request to the specified URL.
     * * @template T - The expected response type.
     * @param params.config Optional HttpConfig object containing method, content type, authorization type, and credentials.
     * @param params.url The URL to send the GET request to.
     * @returns A Promise resolving to the response parsed as type T.
     */
    Get<T>(params: { config?: HttpConfig | undefined, url: string }): Promise<T>;

    /**
     * Sends a PUT request to the specified URL.
     * * @template T - The expected response type.
     * @param params.config Optional HttpConfig object containing method, content type, authorization type, and credentials.
     * @param params.url The URL to send the PUT request to.
     * @param params.data Optional request body to be sent with the PUT request.
     * @returns A Promise resolving to the response parsed as type T.
     */
    Put<T>(params: { config?: HttpConfig | undefined, url: string, data: any | undefined }): Promise<T>;

    /**
     * Sends a PATCH request to the specified URL.
     * * @template T - The expected response type.
     * @param params.config Optional HttpConfig object containing method, content type, authorization type, and credentials.
     * @param params.url The URL to send the PATCH request to.
     * @param params.data Optional request body to be sent with the PATCH request.
     * @returns A Promise resolving to the response parsed as type T.
     */
    Patch<T>(params: { config?: HttpConfig | undefined, url: string, data: any | undefined }): Promise<T>;

    /**
     * Sends a DELETE request to the specified URL.
     * * @template T - The expected response type.
     * @param params.config Optional HttpConfig object containing method, content type, authorization type, and credentials.
     * @param params.url The URL to send the DELETE request to.
     * @param params.data Optional request body to be sent with the DELETE request (only if the endpoint supports it).
     * @returns A Promise resolving to the response parsed as type T.
     */
    Delete<T>(params: { config?: HttpConfig | undefined, url: string, data: any | undefined }): Promise<T>;
}


export abstract class BaseHttpRequest implements IBaseHttpRequest{

    protected static baseHttpRequest:BaseHttpRequest|null = null; 

    protected UseCredentials: (() => JWTBearer | Basic | DigestCredential | ApiKey) |null = null ;

    public static Initialize(params?: { useAuthorization: AuthorizationType; useCredential: () => JWTBearer | Basic | DigestCredential | ApiKey; }):BaseHttpRequest;
    public static Initialize(params?: { useAuthorization: AuthorizationType; useCredential: JWTBearer | Basic | DigestCredential | ApiKey; }):BaseHttpRequest;

    /**
     * Initializes and/or returns a singleton instance of BaseHttpRequest.
     * Optionally accepts authorization configuration to set on the instance immediately.
     *
     * @param params Optional parameter to configure authorization:
     *   - useAuthorization: The type of authorization to use (Bearer, Basic, Digest, ApiKey, etc.).
     *   - useCredential: Either a callback returning a credential or a credential object directly.
     *
     * @returns The singleton instance of BaseHttpRequest.
     *
     * @example
     * // Initialize singleton without authorization
     * const client = BaseHttpRequest.Initialize();
     *
     * @example
     * // Initialize singleton with JWT Bearer authorization
     * const client = BaseHttpRequest.Initialize({
     *   useAuthorization: AuthorizationType.Bearer,
     *   useCredential: { type: AuthorizationType.Bearer, token: "MY_TOKEN" }
     * });
     *
     * @example
     * // Initialize singleton with Basic authorization via callback
     * const client = BaseHttpRequest.Initialize({
     *   useAuthorization: AuthorizationType.Basic,
     *   useCredential: () => ({ type: AuthorizationType.Basic, username: "user", password: "pass" })
     * });
     */
    static Initialize(params?: {useAuthorization: AuthorizationType; useCredential: () => JWTBearer | Basic | DigestCredential | ApiKey; } | { useAuthorization: AuthorizationType; useCredential: JWTBearer | Basic | DigestCredential | ApiKey; }):BaseHttpRequest{        
        throw Error("Method not implemented !"); 
     }

    protected constructor(){} 

    protected _Credential:JWTBearer|Basic|DigestCredential|ApiKey|null = null;
    protected _Authorization:AuthorizationType|null = null;
    
    SetAuthorizationConfig(params: { useAuthorization: AuthorizationType; useCredential: () => JWTBearer | Basic | DigestCredential | ApiKey; }): void;
    SetAuthorizationConfig(params: { useAuthorization: AuthorizationType; useCredential: JWTBearer | Basic | DigestCredential | ApiKey; }): void; 
    
    SetAuthorizationConfig(params: { useAuthorization: AuthorizationType; useCredential: () => JWTBearer | Basic | DigestCredential | ApiKey; } | { useAuthorization: AuthorizationType; useCredential: JWTBearer | Basic | DigestCredential | ApiKey; }): void {
        const {useAuthorization,useCredential} = params;


        // if useCredential is provided as callback function 
        const credential = (typeof useCredential === "function") ? useCredential() : useCredential;
        // set UseCredential Method
        this.UseCredentials = (typeof useCredential === "function") ? useCredential : null;

        if(useAuthorization !== AuthorizationType.NoAuth && useAuthorization !== credential.type) throw Error(` Credential type mismatch: expected ${useAuthorization}, got ${credential.type}`!); 

        // set authorization 
        this._Authorization = useAuthorization;

        // set credential
        if(credential.type === AuthorizationType.Bearer) this._Credential = credential as JWTBearer; 
        else if(credential.type === AuthorizationType.ApiKey) this._Credential = credential as ApiKey; 
        else if(credential.type === AuthorizationType.Digest) this._Credential = credential as DigestCredential; 
        else if(credential.type === AuthorizationType.Basic) this._Credential = credential as Basic; 
        else this._Credential = null;  
    }


    Post<T>(params:{config?:HttpConfig|undefined,url:string,data:any|undefined}):Promise<T>{
        throw Error("Method not implemented !");
    }
    Get<T>(params:{config?:HttpConfig|undefined,url:string}):Promise<T>{
        throw Error("Method not implemented !");
    }
    Put<T>(params:{config?:HttpConfig|undefined,url:string,data:any|undefined}):Promise<T>{
        throw Error("Method not implemented !");
    }
    Patch<T>(params:{config?:HttpConfig|undefined,url:string,data:any|undefined}):Promise<T>{
        throw Error("Method not implemented !");
    }
    Delete<T>(params:{config?:HttpConfig|undefined,url:string,data:any|undefined}):Promise<T>{
        throw Error("Method not implemented !");
    } 
} 