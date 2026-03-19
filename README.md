# 🌐 Request Module

This is a lightweight and practical TypeScript HTTP request module designed to simplify API communication in real-world frontend projects.

Instead of relying directly on raw `fetch` calls scattered across the codebase, this module provides a reusable request layer with built-in support for:

- common HTTP methods
- typed responses
- centralized authorization handling
- content-type management
- automatic response parsing
- singleton-style client initialization
- service-layer friendly usage

Rather than being a full-blown networking framework, this package focuses on a clean engineering-oriented design.
It is especially useful when you want to create a shared request client and consume it across multiple service classes.

The result is a request module that is:

⚡ Lightweight  
🔧 Practical  
🚀 Fast  
♻️ Easily extensible

The request abstraction, authorization flow, and response parsing structure in this package are custom and designed for reusable TypeScript projects.

---

## 📂 Project Structure

```text
.
├── BaseHttpRequest.ts         # Base contract and shared authorization state
├── HttpRequest.ts             # Concrete HTTP client implementation
├── HttpEnums.ts               # Method, content-type, and authorization enums
├── HttpTypes.ts               # Credential type definitions
└── README.md                  # Project documentation
```

---

## 🛠️ Setup

This package is a standalone TypeScript utility module.
You can keep these files in a shared folder inside your project or move them into a reusable package.

### Import

```ts
import { BaseHttpRequest } from "./BaseHttpRequest";
import { HttpRequest } from "./HttpRequest";
import { AuthorizationType, ContentType } from "./HttpEnums";
```

No external dependency is required beyond an environment that supports `fetch`.

#### Note

- `fetch`
- `btoa`
- `window.DOMParser`

are used internally by the module, so the current implementation is primarily browser-oriented.

---

## 🏗️ System Design & Request Architecture

### 📦 Module: `HttpEnums`

This module defines the common enums used by the request layer.

It contains:

- `Method`
- `AuthorizationType`
- `ContentType`

These enums help keep request configuration explicit and consistent.

```ts
export enum AuthorizationType {
    Bearer = "Bearer",
    Basic = "Basic",
    Digest = "Digest",
    ApiKey = "ApiKey",
    NoAuth = 0,
}
```

#### Purpose

- avoids magic strings
- improves readability
- makes request configuration safer

---

### 📦 Module: `HttpTypes`

This module contains the credential models supported by the request layer.

```ts
export type JWTBearer = {
    type: AuthorizationType.Bearer;
    token: string;
}

export type Basic = {
    type: AuthorizationType.Basic;
    username: string;
    password: string;
}

export type ApiKey = {
    type: AuthorizationType.ApiKey;
    header: string;
    key: string;
}
```

#### Supported credential shapes

- Bearer token
- Basic authentication
- API key authentication
- Digest credential type definition

#### Note

`Digest` exists as a type and enum option, but the current implementation intentionally does not execute Digest authorization requests yet.

---

### 📦 Module: `BaseHttpRequest`

`BaseHttpRequest` is the abstract core of the module.
It defines the request contract and stores shared authorization state.

This class is responsible for:

- exposing `Get`, `Post`, `Put`, `Patch`, and `Delete` method signatures
- defining the `HttpConfig` type
- storing current authorization configuration
- supporting both direct credential input and callback-based credential resolution

```ts
export type HttpConfig = {
    method?: Method,
    contentType?: ContentType,
    authorizationType?: AuthorizationType,
    credentials?: JWTBearer | Basic | DigestCredential | ApiKey,
}
```

---

### 🔹 `SetAuthorizationConfig()`

This method configures authorization for the current request client instance.

It supports two overload styles:

1. passing credentials directly
2. passing a callback that returns credentials

```ts
request.SetAuthorizationConfig({
    useAuthorization: AuthorizationType.Bearer,
    useCredential: {
        type: AuthorizationType.Bearer,
        token: "ACCESS_TOKEN"
    }
});
```

```ts
request.SetAuthorizationConfig({
    useAuthorization: AuthorizationType.Bearer,
    useCredential: () => ({
        type: AuthorizationType.Bearer,
        token: tokenProvider.getAccessToken()
    })
});
```

#### Why callback-based credentials matter

This is especially useful when your token may change over time.
Instead of storing one static token once, the request client can ask for the latest credential right before sending a request.

That makes this approach very suitable for:

- refreshed JWT tokens
- session-based access tokens
- lazy-loaded credentials

---

### 📦 Module: `HttpRequest`

`HttpRequest` is the concrete implementation of `BaseHttpRequest`.

This class is responsible for:

- creating the singleton request instance
- executing actual `fetch` calls
- applying authorization headers
- serializing request bodies
- parsing responses automatically

---

### 🔹 `Initialize()`

This method creates or returns the shared request client instance.

```ts
const request = HttpRequest.Initialize();
```

It also supports immediate authorization setup:

```ts
const request = HttpRequest.Initialize({
    useAuthorization: AuthorizationType.Bearer,
    useCredential: () => ({
        type: AuthorizationType.Bearer,
        token: tokenProvider.getAccessToken()
    })
});
```

#### Behavior

- creates the instance only once
- reuses the same client afterwards
- optionally applies authorization during initialization

This makes the module convenient for shared service-layer usage.

---

### 🔹 HTTP Methods

The client provides these methods:

- `Get<T>()`
- `Post<T>()`
- `Put<T>()`
- `Patch<T>()`
- `Delete<T>()`

Each method returns `Promise<T>`.

#### Basic POST example

```ts
type ApiResponse<T = unknown> = {
    statusCode: number;
    message: string;
    data: T;
};

const response = await request.Post<ApiResponse>({
    url: "/api/items/create",
    data: {
        name: "Example Item"
    }
});
```

#### Basic GET example

```ts
const response = await request.Get<ApiResponse>({
    url: "/api/items"
});
```

---

### 🔹 Authorization Modes

The module supports two different authorization flows.

#### 1. Self authorization

This is the authorization stored in the request instance itself.
If a request is sent without custom auth config, the instance-level configuration is used automatically.

```ts
const request = HttpRequest.Initialize({
    useAuthorization: AuthorizationType.Bearer,
    useCredential: () => ({
        type: AuthorizationType.Bearer,
        token: tokenProvider.getAccessToken()
    })
});

const response = await request.Get({
    url: "/api/profile"
});
```

#### 2. Just-in-time authorization

You can also override authorization for a single request via `config`.

```ts
const response = await request.Get({
    url: "/api/external-resource",
    config: {
        authorizationType: AuthorizationType.ApiKey,
        credentials: {
            type: AuthorizationType.ApiKey,
            header: "x-api-key",
            key: "MY_SECRET_KEY"
        }
    }
});
```

This is useful when:

- a specific endpoint requires a different auth type
- a one-off request should bypass the shared authorization flow
- multiple backends are consumed by the same application

---

### 🔹 Content-Type Handling

Each request can optionally define its own `contentType`.
If no value is provided, JSON is used by default.

```ts
const response = await request.Post<string>({
    url: "/api/raw-text",
    data: "plain text body",
    config: {
        contentType: ContentType.Text_Plain
    }
});
```

#### Default behavior

- JSON content is serialized with `JSON.stringify(...)`
- non-JSON data is passed directly as request body

---

### 🔹 Automatic Response Parsing

The client inspects the response `Content-Type` and parses the payload automatically.

#### Supported parsing behavior

- `application/json` → `response.json()`
- text-based content types → `response.text()`
- XML → `DOMParser`
- image/audio/video blobs → `response.blob()`
- PDF/ZIP/octet-stream → `response.arrayBuffer()`

```ts
const fileBuffer = await request.Get<ArrayBuffer>({
    url: "/api/report.pdf",
    config: {
        contentType: ContentType.Application_PDF
    }
});
```

This keeps service methods small and avoids repetitive manual parsing logic.

---

## 🧩 Service Layer Usage

This module is especially convenient when used behind service classes.

### 🔹 Shared authenticated base service

Below is a generic pattern similar to real-world project usage.
The important point is that authentication is configured once in a shared base service.

```ts
import { BaseHttpRequest } from "./BaseHttpRequest";
import { HttpRequest } from "./HttpRequest";
import { AuthorizationType } from "./HttpEnums";

const tokenProvider = {
    getAccessToken: () => ({
        type: AuthorizationType.Bearer,
        token: localStorage.getItem("access_token") ?? ""
    })
};

export class BaseApiService {
    protected request: BaseHttpRequest = HttpRequest.Initialize({
        useAuthorization: AuthorizationType.Bearer,
        useCredential: tokenProvider.getAccessToken
    });
}
```

This pattern allows all derived services to use the same configured request client.

---

### 🔹 Feature service example

```ts
type ApiResponse<T = unknown> = {
    statusCode: number;
    message: string;
    data: T;
};

type ProductDto = {
    id: number;
    name: string;
};

class ProductService extends BaseApiService {
    public async getProducts(): Promise<ProductDto[]> {
        const response = await this.request.Get<ApiResponse<ProductDto[]>>({
            url: "/api/products"
        });

        return response.data ?? [];
    }

    public async createProduct(payload: { name: string }): Promise<boolean> {
        const response = await this.request.Post<ApiResponse>({
            url: "/api/products",
            data: payload
        });

        return response.statusCode === 200;
    }
}
```

This keeps the service logic focused on:

- endpoint selection
- payload creation
- response interpretation

instead of low-level header construction and parsing details.

---

### 🔹 Query string example

```ts
class OrderService extends BaseApiService {
    public async getOrders(params: { page: number; pageSize: number; status?: string }) {
        const query = new URLSearchParams();
        query.set("page", String(params.page));
        query.set("pageSize", String(params.pageSize));

        if (params.status) {
            query.set("status", params.status);
        }

        const response = await this.request.Get<ApiResponse>({
            url: `/api/orders?${query.toString()}`
        });

        return response.data;
    }
}
```

---

### 🔹 Request-level auth override example

Even if your shared service uses Bearer auth by default, a specific method can use another credential scheme.

```ts
class ExternalLookupService extends BaseApiService {
    public async getLookupData() {
        const response = await this.request.Get<ApiResponse>({
            url: "/api/lookup/external",
            config: {
                authorizationType: AuthorizationType.ApiKey,
                credentials: {
                    type: AuthorizationType.ApiKey,
                    header: "x-api-key",
                    key: "LOOKUP_KEY"
                }
            }
        });

        return response.data;
    }
}
```

---

## 🧠 Default Behavior

When you use the module with minimal configuration:

- `HttpRequest.Initialize()` returns a shared singleton client
- request bodies default to JSON serialization
- responses are parsed automatically based on `Content-Type`
- shared authorization is applied unless request-level auth is provided

This makes the package behave like a focused, reusable request client for service-driven frontend architectures.

---

## 🧪 Usage Examples

### 🔹 Bearer authentication

```ts
const request = HttpRequest.Initialize({
    useAuthorization: AuthorizationType.Bearer,
    useCredential: () => ({
        type: AuthorizationType.Bearer,
        token: "ACCESS_TOKEN"
    })
});
```

### 🔹 Basic authentication

```ts
request.SetAuthorizationConfig({
    useAuthorization: AuthorizationType.Basic,
    useCredential: {
        type: AuthorizationType.Basic,
        username: "demo",
        password: "123456"
    }
});
```

### 🔹 API key authentication

```ts
request.SetAuthorizationConfig({
    useAuthorization: AuthorizationType.ApiKey,
    useCredential: {
        type: AuthorizationType.ApiKey,
        header: "x-api-key",
        key: "MY_API_KEY"
    }
});
```

### 🔹 PUT request

```ts
const response = await request.Put<ApiResponse>({
    url: "/api/items/5",
    data: {
        name: "Updated Name"
    }
});
```

### 🔹 PATCH request

```ts
const response = await request.Patch<ApiResponse>({
    url: "/api/items/5/status",
    data: {
        isActive: true
    }
});
```

### 🔹 DELETE request with body

```ts
const response = await request.Delete<ApiResponse>({
    url: "/api/items/delete-range",
    data: {
        ids: [1, 2, 3]
    }
});
```

### 🔹 Plain text response

```ts
const response = await request.Get<string>({
    url: "/api/ping"
});
```

---

## ⚠️ Notes & Limitations

- `Digest` authorization is defined but not implemented for active request execution.
- The module currently targets browser-like environments because it uses `btoa` and `window.DOMParser`.
- `response.ok` is not checked automatically before parsing the payload.
- Error handling is expected to be managed by the consuming service layer.
- `HttpConfig.method` exists in the config type, but the concrete request methods currently determine the HTTP verb directly.
- `multipart/form-data` may require special handling depending on how `FormData` is sent.

---

## 📝 Example Use Cases

- shared API client in frontend applications
- authenticated service-layer architecture
- token-based request pipelines
- typed API response consumption
- centralizing `fetch` logic across multiple modules

---

## 📝 Notes

This module can be extended further with features such as:

- automatic `response.ok` error handling
- interceptors or middleware-style hooks
- retry support
- timeout support
- request cancellation with `AbortController`
- custom error model parsing
- environment-safe XML parsing for non-browser runtimes

The current design intentionally stays lightweight, readable, and easy to integrate into service-based TypeScript projects.
