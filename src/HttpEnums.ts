export enum ContentType {
    // JSON
    Application_JSON = "application/json",
    Application_JSON_UTF8 = "application/json; charset=utf-8",

    // Form
    Application_X_WWW_FORM_URLENCODED = "application/x-www-form-urlencoded",
    Multipart_Form_Data = "multipart/form-data",

    // Text
    Text_Plain = "text/plain",
    Text_HTML = "text/html",
    Text_CSS = "text/css",
    Text_JAVASCRIPT = "text/javascript",

    // XML 
    Application_XML = "application/xml",
    Text_XML = "text/xml",

    // Excel
    Application_VND_OPENXML_SPREADSHEET = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    Application_VND_MS_EXCEL = "application/vnd.ms-excel",

    // Images
    Image_JPEG = "image/jpeg",
    Image_PNG = "image/png",
    Image_GIF = "image/gif",
    Image_SVG_XML = "image/svg+xml",

    // Audio / Video
    Audio_MPEG = "audio/mpeg",
    Video_MP4 = "video/mp4",

    // Binary / Other
    Application_OCTET_STREAM = "application/octet-stream",
    Application_PDF = "application/pdf",
    Application_ZIP = "application/zip"
}


export enum AuthorizationType {
    Bearer = "Bearer",
    Basic = "Basic",
    Digest = "Digest",
    ApiKey = "ApiKey",
    NoAuth = 0,
}


export enum Method {
    POST = "POST",
    GET = "GET",
    PATCH = "PATCH",
    PUT = "PUT",
    DELETE = "DELETE",
}