# @dardalyan/requests

A typed HTTP request utility for TypeScript projects.

The package provides a small request layer built on top of `fetch`, with support for:

- typed `Get`, `Post`, `Put`, `Patch`, and `Delete` methods
- shared authorization configuration
- request-level authorization overrides
- Bearer, Basic, and API key authorization headers
- content type configuration
- automatic response parsing by `Content-Type`
- singleton-style client initialization

## Installation

```bash
npm install @dardalyan/requests
```

## Imports

```ts
import {
  HttpRequest,
  BaseHttpRequest,
  AuthorizationType,
  ContentType,
  type ApiKey,
  type Basic,
  type HttpConfig,
  type JWTBearer,
} from "@dardalyan/requests";
```

## Basic Usage

Create or retrieve the shared request client:

```ts
const request = HttpRequest.Initialize();
```

Send a typed GET request:

```ts
type Product = {
  id: string;
  name: string;
};

const products = await request.Get<Product[]>({
  url: "https://api.example.com/products",
});
```

Send a typed POST request:

```ts
type CreateProductRequest = {
  name: string;
  price: number;
};

type Product = {
  id: string;
  name: string;
  price: number;
};

const product = await request.Post<Product>({
  url: "https://api.example.com/products",
  data: {
    name: "Keyboard",
    price: 120,
  } satisfies CreateProductRequest,
});
```

## HTTP Methods

```ts
request.Get<T>({ url, config });
request.Post<T>({ url, data, config });
request.Put<T>({ url, data, config });
request.Patch<T>({ url, data, config });
request.Delete<T>({ url, data, config });
```

Every method returns `Promise<T>`.

## Authorization

Authorization can be configured once on the shared request instance or per request.

## Shared Authorization

Use shared authorization when most requests use the same credentials.

```ts
const request = HttpRequest.Initialize({
  useAuthorization: AuthorizationType.Bearer,
  useCredential: {
    type: AuthorizationType.Bearer,
    token: "ACCESS_TOKEN",
  },
});
```

Requests sent through this client will use the configured authorization header:

```ts
const profile = await request.Get<UserProfile>({
  url: "https://api.example.com/profile",
});
```

## Callback-Based Credentials

Use a credential callback when the token can change over time.

```ts
const tokenProvider = {
  getAccessToken: (): JWTBearer => ({
    type: AuthorizationType.Bearer,
    token: localStorage.getItem("access_token") ?? "",
  }),
};

const request = HttpRequest.Initialize({
  useAuthorization: AuthorizationType.Bearer,
  useCredential: tokenProvider.getAccessToken,
});
```

The callback is evaluated when the request is sent, so the latest token can be used.

## Request-Level Authorization

Pass `config.authorizationType` and `config.credentials` to override authorization for a single request.

```ts
const result = await request.Get<LookupResult[]>({
  url: "https://api.example.com/external-lookup",
  config: {
    authorizationType: AuthorizationType.ApiKey,
    credentials: {
      type: AuthorizationType.ApiKey,
      header: "x-api-key",
      key: "API_KEY",
    },
  },
});
```

## No Authorization

Use `AuthorizationType.NoAuth` for requests that should not use the shared authorization config.

```ts
const authResult = await request.Post<AuthResult>({
  url: "https://api.example.com/login",
  data: {
    email: "hello@example.com",
    password: "secret",
  },
  config: {
    authorizationType: AuthorizationType.NoAuth,
  },
});
```

## Supported Authorization Types

```ts
AuthorizationType.Bearer;
AuthorizationType.Basic;
AuthorizationType.ApiKey;
AuthorizationType.Digest;
AuthorizationType.NoAuth;
```

Bearer:

```ts
{
  type: AuthorizationType.Bearer,
  token: "ACCESS_TOKEN"
}
```

Basic:

```ts
{
  type: AuthorizationType.Basic,
  username: "username",
  password: "password"
}
```

API key:

```ts
{
  type: AuthorizationType.ApiKey,
  header: "x-api-key",
  key: "API_KEY"
}
```

`Digest` is available as a credential type and enum value. The current request implementation throws if Digest authorization is used.

## Content Types

If no `contentType` is provided, requests use JSON by default.

```ts
ContentType.Application_JSON;
```

Set a custom content type per request:

```ts
const response = await request.Post<string>({
  url: "https://api.example.com/text",
  data: "plain text",
  config: {
    contentType: ContentType.Text_Plain,
  },
});
```

## Supported ContentType Values

JSON:

```ts
ContentType.Application_JSON;
ContentType.Application_JSON_UTF8;
```

Form:

```ts
ContentType.Application_X_WWW_FORM_URLENCODED;
ContentType.Multipart_Form_Data;
```

Text:

```ts
ContentType.Text_Plain;
ContentType.Text_HTML;
ContentType.Text_CSS;
ContentType.Text_JAVASCRIPT;
```

XML:

```ts
ContentType.Application_XML;
ContentType.Text_XML;
```

Excel:

```ts
ContentType.Application_VND_OPENXML_SPREADSHEET;
ContentType.Application_VND_MS_EXCEL;
```

Images:

```ts
ContentType.Image_JPEG;
ContentType.Image_PNG;
ContentType.Image_GIF;
ContentType.Image_SVG_XML;
```

Audio/video:

```ts
ContentType.Audio_MPEG;
ContentType.Video_MP4;
```

Binary:

```ts
ContentType.Application_OCTET_STREAM;
ContentType.Application_PDF;
ContentType.Application_ZIP;
```

## Request Body Serialization

JSON content types are serialized with `JSON.stringify`.

```ts
await request.Post({
  url: "https://api.example.com/products",
  data: {
    name: "Keyboard",
  },
});
```

Non-JSON request bodies are passed directly to `fetch`.

```ts
const formData = new FormData();
formData.append("file", file);

await request.Post({
  url: "https://api.example.com/upload",
  data: formData,
  config: {
    contentType: ContentType.Multipart_Form_Data,
  },
});
```

## Response Parsing

The response parser reads the response `Content-Type` header and returns the appropriate payload type.

```txt
application/json                                      -> response.json()
text/plain, text/html, text/css, text/javascript      -> response.text()
application/x-www-form-urlencoded                     -> response.text()
application/xml, text/xml                             -> DOMParser
image/jpeg, image/png, image/gif, image/svg+xml       -> response.blob()
audio/mpeg, video/mp4                                 -> response.blob()
Excel content types                                   -> response.blob()
application/pdf, application/zip, octet-stream        -> response.arrayBuffer()
unknown or missing content type                       -> response.text()
```

Example PDF download:

```ts
const file = await request.Get<ArrayBuffer>({
  url: "https://api.example.com/report.pdf",
  config: {
    contentType: ContentType.Application_PDF,
  },
});
```

Example Excel download:

```ts
const file = await request.Get<Blob>({
  url: "https://api.example.com/report.xlsx",
  config: {
    contentType: ContentType.Application_VND_OPENXML_SPREADSHEET,
  },
});
```

## Service Class Pattern

A common usage pattern is to initialize the request client once in a base service.

```ts
import {
  BaseHttpRequest,
  HttpRequest,
  AuthorizationType,
  type JWTBearer,
} from "@dardalyan/requests";

const tokenProvider = {
  getAccessToken: (): JWTBearer => ({
    type: AuthorizationType.Bearer,
    token: localStorage.getItem("access_token") ?? "",
  }),
};

export class BaseApiService {
  protected request: BaseHttpRequest = HttpRequest.Initialize({
    useAuthorization: AuthorizationType.Bearer,
    useCredential: tokenProvider.getAccessToken,
  });
}
```

Then extend it in feature services:

```ts
type ApiResponse<T = unknown> = {
  statusCode: number;
  message?: string;
  data?: T;
};

type Product = {
  id: string;
  name: string;
};

class ProductService extends BaseApiService {
  public async getProducts(): Promise<Product[]> {
    const response = await this.request.Get<ApiResponse<Product[]>>({
      url: "https://api.example.com/products",
    });

    return response.data ?? [];
  }

  public async createProduct(payload: { name: string }): Promise<Product | null> {
    const response = await this.request.Post<ApiResponse<Product>>({
      url: "https://api.example.com/products",
      data: payload,
    });

    return response.data ?? null;
  }
}
```

## Query String Example

```ts
const params = new URLSearchParams();
params.set("page", "1");
params.set("pageSize", "20");
params.set("status", "active");

const response = await request.Get<ApiResponse<Product[]>>({
  url: `https://api.example.com/products?${params.toString()}`,
});
```

## HttpConfig

```ts
export type HttpConfig = {
  method?: Method;
  contentType?: ContentType;
  authorizationType?: AuthorizationType;
  credentials?: JWTBearer | Basic | DigestCredential | ApiKey;
};
```

## Notes

This package uses browser APIs internally:

- `fetch`
- `btoa`
- `window.DOMParser`

Use it in environments where these APIs are available, or provide compatible polyfills.

## Build

```bash
npm run build
```

## Publish

```bash
npm publish --access public
```

## License

MIT
