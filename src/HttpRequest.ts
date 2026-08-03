import { BaseHttpRequest, HttpConfig } from "./BaseHttpRequest";
import { AuthorizationType, ContentType, Method } from "./HttpEnums";
import { JWTBearer, Basic, DigestCredential, ApiKey } from "./HttpTypes";

export class HttpRequest extends BaseHttpRequest{


    SetAuthorizationConfig(params: { useAuthorization: AuthorizationType; useCredential: () => JWTBearer | Basic | DigestCredential | ApiKey; }): void;
    SetAuthorizationConfig(params: { useAuthorization: AuthorizationType; useCredential: JWTBearer | Basic | DigestCredential | ApiKey; }): void;

    SetAuthorizationConfig(params: { useAuthorization: AuthorizationType; useCredential: () => JWTBearer | Basic | DigestCredential | ApiKey; } | { useAuthorization: AuthorizationType; useCredential: JWTBearer | Basic | DigestCredential | ApiKey; }): void {
        const {useAuthorization,useCredential} = params;
        // provide type guard (necessary for TS (method overloading fixing...))  
        if(typeof useCredential === "function") super.SetAuthorizationConfig({useCredential:useCredential,useAuthorization:useAuthorization})
        else super.SetAuthorizationConfig({useCredential:useCredential,useAuthorization:useAuthorization})
    }


    static Initialize(params?: {useAuthorization: AuthorizationType; useCredential: () => JWTBearer | Basic | DigestCredential | ApiKey; } | { useAuthorization: AuthorizationType; useCredential: JWTBearer | Basic | DigestCredential | ApiKey; }):BaseHttpRequest{        
        if(this.baseHttpRequest === null) this.baseHttpRequest = new HttpRequest(); 

        if(params){
            const {useAuthorization,useCredential} = params;
            if(typeof useCredential === "function") this.baseHttpRequest!.SetAuthorizationConfig({useCredential:useCredential,useAuthorization:useAuthorization});
            else this.baseHttpRequest!.SetAuthorizationConfig({useCredential:useCredential,useAuthorization:useAuthorization});
        }

        return this.baseHttpRequest;
     } 



    async Post<T>(params:{config?:HttpConfig|undefined,url:string,data:any|undefined}): Promise<T> {

        // provided values from parameter
        const {config,url,data} = params; 

        // option header 
        const options:any = {
            headers:{ 
                "Content-Type":config?.contentType ?? ContentType.Application_JSON,
            },
            method: Method.POST,
        }

        // set request body according to the content type the request
        if(options.headers["Content-Type"] === ContentType.Application_JSON || options.headers["Content-Type"] === ContentType.Application_JSON_UTF8 )
            options.body = JSON.stringify(data)
        else options.body = data; 


        // If authorization type is provided 
        if(config?.authorizationType !== undefined) this.ArrangeJustInTimeAuthorization(config,options);
        else this.ArrangeSelfAuthorization(options); 
      

        const response = await fetch(url,options); 

        const result = await this.parseResponse(response);

        return result as T;
  
    }


    async Get<T>(params:{config?: HttpConfig | undefined,  url: string}): Promise<T> {

        // provided values from parameter
        const {config,url} = params;
        
        // option header
        const options:any = {
            headers:{
                "Content-Type":config?.contentType ?? ContentType.Application_JSON,
            },
            method: Method.GET,
        }  

        // If authorization type is provided 
        if(config?.authorizationType !== undefined) this.ArrangeJustInTimeAuthorization(config,options);
        else this.ArrangeSelfAuthorization(options);

        const response = await fetch(url, options);

        const result = await this.parseResponse(response);

        return result as T;
    }


    async Put<T>(params:{config?: HttpConfig | undefined, url: string, data: any | undefined}): Promise<T> {

        // provided values from parameter
        const {config,url,data} = params;
        
        // option header
        const options:any = {
            headers:{
                "Content-Type":config?.contentType ?? ContentType.Application_JSON,
            },
            method:Method.PUT,
        }

        
        // set request body according to the content type the request
        if(options.headers["Content-Type"] === ContentType.Application_JSON || options.headers["Content-Type"] === ContentType.Application_JSON_UTF8 )
            options.body = JSON.stringify(data)
        else options.body = data;
        
        // If authorization type is provided 
        if(config?.authorizationType !== undefined) this.ArrangeJustInTimeAuthorization(config,options);
        else this.ArrangeSelfAuthorization(options); 

        const response = await fetch(url, options);

        const result = await this.parseResponse(response);

        return result as T;
    }


    async Patch<T>(params:{config?: HttpConfig | undefined, url: string, data: any | undefined}): Promise<T> {

        // provided values from parameter
        const {config,url,data} = params;
        
        // option header
        const options:any = {
            headers:{
                "Content-Type":config?.contentType ?? ContentType.Application_JSON,
            },
            method:Method.PATCH, 
        }

        // set request body according to the content type the request
        if(options.headers["Content-Type"] === ContentType.Application_JSON || options.headers["Content-Type"] === ContentType.Application_JSON_UTF8 )
            options.body = JSON.stringify(data)
        else options.body = data;  
        
        // If authorization type is provided 
        if(config?.authorizationType !== undefined) this.ArrangeJustInTimeAuthorization(config,options);
        else this.ArrangeSelfAuthorization(options); 

        const response = await fetch(url, options);

        const result = await this.parseResponse(response);

        return result as T;
    }

    async Delete<T>(params:{config?: HttpConfig | undefined,url: string,data: any | undefined}): Promise<T> {

        // provided values from parameter
        const {config,url,data} = params;
        
        // option header
        const options:any = { 
            headers:{
                "Content-Type":config?.contentType ?? ContentType.Application_JSON,
            },
            method:Method.DELETE,
        }  
        
        // If authorization type is provided 
        if(config?.authorizationType !== undefined) this.ArrangeJustInTimeAuthorization(config,options);
        else this.ArrangeSelfAuthorization(options); 
        
        // If a data provided for delete request
        if (data !== undefined && data !== null) {
            // set request body according to the content type the request
            if(options.headers["Content-Type"] === ContentType.Application_JSON || options.headers["Content-Type"] === ContentType.Application_JSON_UTF8 )
                options.body = JSON.stringify(data)
            else options.body = data;
        }

        const response = await fetch(url, options);

        const result = await this.parseResponse(response);

        return result as T;
    }

    private ArrangeJustInTimeAuthorization = (config:HttpConfig,options:any)=>{ 
        const {authorizationType,credentials} = config;

        if(!authorizationType) return; 
        if(authorizationType !== credentials?.type) throw Error(` Credential type mismatch: expected ${authorizationType}, got ${credentials?.type}`!); 

        let cred: JWTBearer | Basic | DigestCredential | ApiKey | null = null; 

        // JWT Bearer Token Authentication 
        if(authorizationType === AuthorizationType.Bearer)
        { 
             cred = credentials  as JWTBearer; 
             // Bearer
             options.headers['Authorization'] = `${authorizationType} ${cred.token}`;
        }
        // Api Key Authentication
        else if(authorizationType === AuthorizationType.ApiKey) 
        {
            cred =  credentials  as ApiKey; 
            // Api Key
            options.headers[cred.header] = cred.key;
            
        } 
        // Digest Credential Authentication
        else if(authorizationType === AuthorizationType.Digest) 
        {
            throw Error("Digets Authorization is not supported in this version !")
        } 
        // Basic Authentication
        else if(authorizationType === AuthorizationType.Basic)
        { 
            cred =   credentials  as Basic; 
            const byteToken  = btoa(`${cred.username}:${cred.password}`); // base64 encoding
            options.headers['Authorization'] = `${authorizationType} ${byteToken}`; 
        }
 
    }

    private  ArrangeSelfAuthorization = (options:any)=>{

        if(!this._Authorization) return;

        let credential: JWTBearer | Basic | DigestCredential | ApiKey | null = null; 
        

        // JWT Bearer Token Authentication
        if(this._Authorization === AuthorizationType.Bearer)
        {
             credential = this.UseCredentials ? this.UseCredentials() as JWTBearer : this._Credential  as JWTBearer;  
             // Bearer 
             options.headers['Authorization'] = `${this._Authorization} ${credential.token}`;
        }
        // Api Key Authentication
        else if(this._Authorization === AuthorizationType.ApiKey) 
        {
             credential = this.UseCredentials ? this.UseCredentials() as ApiKey : this._Credential  as ApiKey;   
            // Api Key
            options.headers[credential.header] = credential.key;
            
        } 
        // Digest Credential Authentication
        else if(this._Authorization === AuthorizationType.Digest)  
        {
            throw Error("Digets Authorization is not supported in this version !")
        } 
        // Basic Authentication
        else if(this._Authorization === AuthorizationType.Basic) 
        { 
             credential = this.UseCredentials ? this.UseCredentials() as Basic : this._Credential  as Basic;  
            const byteToken  = btoa(`${credential.username}:${credential.password}`); // base64 encoding
            options.headers['Authorization'] = `${this._Authorization} ${byteToken}`;
        }
    } 


    private async  parseResponse(response: Response) {
        const contentType = response.headers.get("Content-Type")?.split(";")[0].trim();

        switch (contentType) {

            // JSON
            case ContentType.Application_JSON:
            case ContentType.Application_JSON_UTF8:
                return response.json();

            // TEXT
            case ContentType.Text_Plain:
            case ContentType.Text_HTML:
            case ContentType.Text_CSS:
            case ContentType.Text_JAVASCRIPT:
                return response.text();

            // FORM (genelde sunucu text döner)
            case ContentType.Application_X_WWW_FORM_URLENCODED:
                return response.text();

            // XML 
            case ContentType.Application_XML:
            case ContentType.Text_XML: {
                const textData = await response.text();
                return new window.DOMParser().parseFromString(textData, "application/xml");
            }

            // IMAGES (blob)
            case ContentType.Image_JPEG:
            case ContentType.Image_PNG:
            case ContentType.Image_GIF:
            case ContentType.Image_SVG_XML:
                return response.blob();

            // AUDIO / VIDEO (blob)
            case ContentType.Audio_MPEG:
            case ContentType.Video_MP4:
                return response.blob();

            // EXCEL (blob)
            case ContentType.Application_VND_OPENXML_SPREADSHEET:
            case ContentType.Application_VND_MS_EXCEL:
                return response.blob();

            // PDF / ZIP / OCTET STREAM
            case ContentType.Application_PDF:
            case ContentType.Application_ZIP:
            case ContentType.Application_OCTET_STREAM:
                return response.arrayBuffer();

            // Content-Type yoksa tahminen text
            default:
                return response.text(); 
        }
    }

}

