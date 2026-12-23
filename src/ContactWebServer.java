package src;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;

public class ContactWebServer {
    private static final int MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB limit (accommodates 1.5 MB base64 avatars)

    private final HttpServer server;
    private final ContactManager manager;

    public ContactWebServer(int port, ContactManager manager) throws IOException {
        this.manager = manager;
        this.server = HttpServer.create(new InetSocketAddress(port), 0);

        // Setup contexts
        server.createContext("/", new StaticHandler());
        server.createContext("/api/contacts", new ApiHandler());

        // Use a multi-threaded executor for responsiveness
        server.setExecutor(Executors.newCachedThreadPool());
    }

    public void start() {
        server.start();
    }

    public void stop(int delay) {
        server.stop(delay);
    }

    private static class PayloadTooLargeException extends IOException {
        PayloadTooLargeException(String message) {
            super(message);
        }
    }

    // Helper to read HTTP request body with a hard size limit
    private static String readBody(HttpExchange exchange) throws IOException {
        try (InputStream is = exchange.getRequestBody();
             ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[4096];
            int total = 0;
            int len;
            while ((len = is.read(buffer)) != -1) {
                total += len;
                if (total > MAX_BODY_BYTES) {
                    throw new PayloadTooLargeException("Request body exceeds 2 MB limit");
                }
                bos.write(buffer, 0, len);
            }
            return bos.toString(StandardCharsets.UTF_8);
        }
    }

    private static Map<String, String> parseQueryParams(String query) {
        Map<String, String> params = new HashMap<>();
        if (query == null || query.isBlank()) {
            return params;
        }
        for (String pair : query.split("&")) {
            if (pair.isEmpty()) continue;
            int idx = pair.indexOf('=');
            if (idx >= 0) {
                String key = URLDecoder.decode(pair.substring(0, idx), StandardCharsets.UTF_8);
                String val = URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.UTF_8);
                params.put(key, val);
            } else {
                params.put(URLDecoder.decode(pair, StandardCharsets.UTF_8), "");
            }
        }
        return params;
    }

    private static void sendJsonError(HttpExchange exchange, int statusCode, String message) throws IOException {
        sendResponse(exchange, statusCode, "{\"error\":\"" + JsonUtils.escapeJson(message) + "\"}", "application/json; charset=utf-8");
    }

    // Helper to send HTTP responses with CORS headers
    private static void sendResponse(HttpExchange exchange, int statusCode, String body, String contentType) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");

        if (bytes.length == 0) {
            exchange.sendResponseHeaders(statusCode, -1);
        } else {
            exchange.sendResponseHeaders(statusCode, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        }
    }

    // Handler for CORS preflight options
    private static boolean handleOptions(HttpExchange exchange) throws IOException {
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
            exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
            exchange.sendResponseHeaders(204, -1);
            return true;
        }
        return false;
    }

    // Serves the static assets (HTML, CSS, JS, favicon) of the web application
    private class StaticHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleOptions(exchange)) return;

            String path = exchange.getRequestURI().getPath();
            if (path.equals("/") || path.equals("/index.html")) {
                path = "/index.html";
            }

            if (path.equals("/favicon.ico") || path.equals("/favicon.png")) {
                File iconFile = new File("web/favicon.png");
                if (!iconFile.exists()) {
                    sendResponse(exchange, 404, "Icon Not Found", "text/plain; charset=utf-8");
                    return;
                }
                byte[] iconBytes = Files.readAllBytes(iconFile.toPath());
                exchange.getResponseHeaders().set("Content-Type", "image/png");
                exchange.getResponseHeaders().set("Cache-Control", "public, max-age=86400");
                exchange.sendResponseHeaders(200, iconBytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(iconBytes);
                }
                return;
            }

            // Explicit white-list of frontend assets
            File file;
            String contentType;
            String cacheControl;
            if (path.equals("/index.html")) {
                file = new File("web/index.html");
                contentType = "text/html; charset=utf-8";
                cacheControl = "no-cache";
            } else if (path.equals("/style.css")) {
                file = new File("web/style.css");
                contentType = "text/css; charset=utf-8";
                cacheControl = "public, max-age=3600";
            } else if (path.equals("/app.js")) {
                file = new File("web/app.js");
                contentType = "application/javascript; charset=utf-8";
                cacheControl = "public, max-age=3600";
            } else if (path.equals("/logo.png")) {
                file = new File("web/logo.png");
                contentType = "image/png";
                cacheControl = "public, max-age=86400";
            } else {
                sendResponse(exchange, 404, "404 Not Found", "text/plain; charset=utf-8");
                return;
            }

            if (!file.exists()) {
                sendResponse(exchange, 404, "File Not Found: " + file.getPath(), "text/plain; charset=utf-8");
                return;
            }

            byte[] fileBytes = Files.readAllBytes(file.toPath());
            exchange.getResponseHeaders().set("Content-Type", contentType);
            exchange.getResponseHeaders().set("Cache-Control", cacheControl);
            exchange.sendResponseHeaders(200, fileBytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(fileBytes);
            }
        }
    }

    // Handles the REST API operations (/api/contacts)
    private class ApiHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            try {
                if (handleOptions(exchange)) return;

                String method = exchange.getRequestMethod();
                String path = exchange.getRequestURI().getPath();
                String query = exchange.getRequestURI().getQuery();
                Map<String, String> params = parseQueryParams(query);
                boolean force = "true".equalsIgnoreCase(params.get("force"));

                // Route API requests
                if (method.equalsIgnoreCase("GET") && path.equals("/api/contacts")) {
                    List<Contact> contacts = manager.query(params.get("q"), params.get("sort"));
                    sendResponse(exchange, 200, JsonUtils.toJson(contacts), "application/json; charset=utf-8");

                } else if (method.equalsIgnoreCase("POST") && path.equals("/api/contacts")) {
                    String body = readBody(exchange);
                    Contact newContact = JsonUtils.fromJson(body);

                    if (!InputValidator.isNotEmpty(newContact.getName())) {
                        sendJsonError(exchange, 400, "Name cannot be empty");
                        return;
                    }
                    if (!InputValidator.isValidPhone(newContact.getPhoneNumber())) {
                        sendJsonError(exchange, 400, "Invalid phone number format");
                        return;
                    }
                    if (!InputValidator.isValidEmail(newContact.getEmail())) {
                        sendJsonError(exchange, 400, "Invalid email format");
                        return;
                    }

                    synchronized (manager) {
                        if (!force) {
                            if (manager.isDuplicatePhone(newContact.getPhoneNumber(), null)) {
                                sendResponse(exchange, 409, "{\"error\":\"duplicatePhone\", \"message\":\"This phone number is already in your contacts. Add anyway?\"}", "application/json; charset=utf-8");
                                return;
                            }
                            if (manager.isDuplicateEmail(newContact.getEmail(), null)) {
                                sendResponse(exchange, 409, "{\"error\":\"duplicateEmail\", \"message\":\"This email is already registered to another contact. Add anyway?\"}", "application/json; charset=utf-8");
                                return;
                            }
                        }
                        manager.addContact(newContact);
                    }
                    sendResponse(exchange, 201, JsonUtils.toJson(newContact), "application/json; charset=utf-8");

                } else if (path.startsWith("/api/contacts/")) {
                    String[] parts = path.split("/");
                    if (parts.length < 4 || parts[3].isBlank()) {
                        sendJsonError(exchange, 400, "Invalid path parameters");
                        return;
                    }

                    String id = URLDecoder.decode(parts[3], StandardCharsets.UTF_8);
                    Contact existing = manager.getContactById(id);
                    if (existing == null) {
                        sendJsonError(exchange, 404, "Contact not found");
                        return;
                    }

                    if (method.equalsIgnoreCase("GET") && parts.length == 4) {
                        sendResponse(exchange, 200, JsonUtils.toJson(existing), "application/json; charset=utf-8");

                    } else if (method.equalsIgnoreCase("PUT") && parts.length == 4) {
                        String body = readBody(exchange);
                        Contact updatedContact = JsonUtils.fromJson(body);

                        if (!InputValidator.isNotEmpty(updatedContact.getName())) {
                            sendJsonError(exchange, 400, "Name cannot be empty");
                            return;
                        }
                        if (!InputValidator.isValidPhone(updatedContact.getPhoneNumber())) {
                            sendJsonError(exchange, 400, "Invalid phone number format");
                            return;
                        }
                        if (!InputValidator.isValidEmail(updatedContact.getEmail())) {
                            sendJsonError(exchange, 400, "Invalid email format");
                            return;
                        }

                        Contact saved;
                        synchronized (manager) {
                            Contact current = manager.getContactById(id);
                            if (current == null) {
                                sendJsonError(exchange, 404, "Contact not found");
                                return;
                            }
                            if (!force) {
                                if (manager.isDuplicatePhone(updatedContact.getPhoneNumber(), id)) {
                                    sendResponse(exchange, 409, "{\"error\":\"duplicatePhone\", \"message\":\"Another contact has this phone number. Update anyway?\"}", "application/json; charset=utf-8");
                                    return;
                                }
                                if (manager.isDuplicateEmail(updatedContact.getEmail(), id)) {
                                    sendResponse(exchange, 409, "{\"error\":\"duplicateEmail\", \"message\":\"Another contact has this email address. Update anyway?\"}", "application/json; charset=utf-8");
                                    return;
                                }
                            }
                            // Preserve existing dateAdded when omitted or blank
                            String dateAdded = (updatedContact.getDateAdded() != null && !updatedContact.getDateAdded().isEmpty())
                                    ? updatedContact.getDateAdded()
                                    : current.getDateAdded();
                            saved = new Contact(id, updatedContact.getName(), updatedContact.getPhoneNumber(),
                                    updatedContact.getEmail(), updatedContact.getCompany(), updatedContact.getTags(),
                                    updatedContact.isFavorite(), updatedContact.getNotes(), updatedContact.getAvatar(),
                                    dateAdded);
                            manager.updateContact(id, saved);
                        }
                        sendResponse(exchange, 200, JsonUtils.toJson(saved), "application/json; charset=utf-8");

                    } else if (method.equalsIgnoreCase("DELETE") && parts.length == 4) {
                        manager.deleteContact(id);
                        sendResponse(exchange, 200, "{\"success\":true}", "application/json; charset=utf-8");

                    } else if (method.equalsIgnoreCase("POST") && parts.length == 5 && parts[4].equals("favorite")) {
                        Contact toggled = manager.toggleFavorite(id);
                        if (toggled == null) {
                            sendJsonError(exchange, 404, "Contact not found");
                            return;
                        }
                        sendResponse(exchange, 200, JsonUtils.toJson(toggled), "application/json; charset=utf-8");

                    } else {
                        sendJsonError(exchange, 405, "Method not allowed");
                    }
                } else {
                    sendJsonError(exchange, 404, "Not found");
                }
            } catch (PayloadTooLargeException e) {
                sendJsonError(exchange, 413, e.getMessage());
            } catch (IllegalArgumentException e) {
                sendJsonError(exchange, 400, "Invalid JSON payload: " + e.getMessage());
            } catch (Exception e) {
                e.printStackTrace();
                sendJsonError(exchange, 500, "Internal Server Error");
            }
        }
    }
}
