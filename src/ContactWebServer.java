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
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.List;
import java.util.concurrent.Executors;

public class ContactWebServer {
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

    // Helper to read HTTP request body
    private static String readBody(HttpExchange exchange) throws IOException {
        try (InputStream is = exchange.getRequestBody();
             ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[1024];
            int len;
            while ((len = is.read(buffer)) != -1) {
                bos.write(buffer, 0, len);
            }
            return bos.toString(StandardCharsets.UTF_8);
        }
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

    // Serves the static assets (HTML, CSS, JS) of the web application
    private class StaticHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (handleOptions(exchange)) return;

            String path = exchange.getRequestURI().getPath();
            // Map root and index to index.html
            if (path.equals("/") || path.equals("/index.html")) {
                path = "/index.html";
            }

            // Simple white-list to serve only explicitly defined frontend assets for safety
            File file;
            String contentType;
            if (path.equals("/index.html")) {
                file = new File("web/index.html");
                contentType = "text/html; charset=utf-8";
            } else if (path.equals("/style.css")) {
                file = new File("web/style.css");
                contentType = "text/css; charset=utf-8";
            } else if (path.equals("/app.js")) {
                file = new File("web/app.js");
                contentType = "application/javascript; charset=utf-8";
            } else {
                sendResponse(exchange, 404, "404 Not Found", "text/plain");
                return;
            }

            if (!file.exists()) {
                sendResponse(exchange, 404, "File Not Found: " + file.getPath(), "text/plain");
                return;
            }

            byte[] fileBytes = Files.readAllBytes(file.toPath());
            exchange.getResponseHeaders().set("Content-Type", contentType);
            exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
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
                System.out.println("DEBUG HTTP: " + method + " " + path + (query != null ? "?" + query : ""));
                
                // Parse options
                boolean force = query != null && query.contains("force=true");

                // Route api requests
                if (method.equalsIgnoreCase("GET") && path.equals("/api/contacts")) {
                    // Get all contacts
                    List<Contact> contacts = manager.getAllContacts();
                    String json = JsonUtils.toJson(contacts);
                    sendResponse(exchange, 200, json, "application/json");
                    
                } else if (method.equalsIgnoreCase("POST") && path.equals("/api/contacts")) {
                    // Create Contact
                    String body = readBody(exchange);
                    Contact newContact = JsonUtils.fromJson(body);

                    // Validations
                    if (!InputValidator.isNotEmpty(newContact.getName())) {
                        sendResponse(exchange, 400, "{\"error\":\"Name cannot be empty\"}", "application/json");
                        return;
                    }
                    if (!InputValidator.isValidPhone(newContact.getPhoneNumber())) {
                        sendResponse(exchange, 400, "{\"error\":\"Invalid phone number format\"}", "application/json");
                        return;
                    }
                    if (!InputValidator.isValidEmail(newContact.getEmail())) {
                        sendResponse(exchange, 400, "{\"error\":\"Invalid email format\"}", "application/json");
                        return;
                    }

                    // Duplicate checks
                    if (!force) {
                        if (manager.isDuplicatePhone(newContact.getPhoneNumber(), null)) {
                            sendResponse(exchange, 409, "{\"error\":\"duplicatePhone\", \"message\":\"This phone number is already in your contacts. Add anyway?\"}", "application/json");
                            return;
                        }
                        if (manager.isDuplicateEmail(newContact.getEmail(), null)) {
                            sendResponse(exchange, 409, "{\"error\":\"duplicateEmail\", \"message\":\"This email is already registered to another contact. Add anyway?\"}", "application/json");
                            return;
                        }
                    }

                    manager.addContact(newContact);
                    sendResponse(exchange, 201, JsonUtils.toJson(newContact), "application/json");

                } else if (path.startsWith("/api/contacts/")) {
                    // Operations on a specific contact: /api/contacts/{id}
                    String[] parts = path.split("/");
                    if (parts.length < 4) {
                        sendResponse(exchange, 400, "{\"error\":\"Invalid path parameters\"}", "application/json");
                        return;
                    }
                    
                    String id = parts[3];
                    Contact existing = manager.getContactById(id);
                    if (existing == null) {
                        sendResponse(exchange, 404, "{\"error\":\"Contact not found\"}", "application/json");
                        return;
                    }

                    if (method.equalsIgnoreCase("PUT")) {
                        // Update Contact
                        String body = readBody(exchange);
                        Contact updatedContact = JsonUtils.fromJson(body);

                        if (!InputValidator.isNotEmpty(updatedContact.getName())) {
                            sendResponse(exchange, 400, "{\"error\":\"Name cannot be empty\"}", "application/json");
                            return;
                        }
                        if (!InputValidator.isValidPhone(updatedContact.getPhoneNumber())) {
                            sendResponse(exchange, 400, "{\"error\":\"Invalid phone number format\"}", "application/json");
                            return;
                        }
                        if (!InputValidator.isValidEmail(updatedContact.getEmail())) {
                            sendResponse(exchange, 400, "{\"error\":\"Invalid email format\"}", "application/json");
                            return;
                        }

                        // Duplicate checks excluding current contact ID
                        if (!force) {
                            if (manager.isDuplicatePhone(updatedContact.getPhoneNumber(), id)) {
                                sendResponse(exchange, 409, "{\"error\":\"duplicatePhone\", \"message\":\"Another contact has this phone number. Update anyway?\"}", "application/json");
                                return;
                            }
                            if (manager.isDuplicateEmail(updatedContact.getEmail(), id)) {
                                sendResponse(exchange, 409, "{\"error\":\"duplicateEmail\", \"message\":\"Another contact has this email address. Update anyway?\"}", "application/json");
                                return;
                            }
                        }

                        Contact updated = new Contact(id, updatedContact.getName(), updatedContact.getPhoneNumber(),
                                updatedContact.getEmail(), updatedContact.getCompany(), updatedContact.getTags(),
                                updatedContact.isFavorite(), updatedContact.getNotes(), updatedContact.getAvatar(),
                                updatedContact.getDateAdded());
                        manager.updateContact(id, updated);
                        sendResponse(exchange, 200, JsonUtils.toJson(updated), "application/json");

                    } else if (method.equalsIgnoreCase("DELETE")) {
                        // Delete Contact
                        manager.deleteContact(id);
                        sendResponse(exchange, 200, "{\"success\":true}", "application/json");

                    } else if (method.equalsIgnoreCase("POST") && parts.length == 5 && parts[4].equals("favorite")) {
                        // Toggle Favorite
                        boolean newFavStatus = !existing.isFavorite();
                        existing.setFavorite(newFavStatus);
                        sendResponse(exchange, 200, JsonUtils.toJson(existing), "application/json");

                    } else {
                        sendResponse(exchange, 405, "{\"error\":\"Method not allowed\"}", "application/json");
                    }
                } else {
                    sendResponse(exchange, 404, "{\"error\":\"Not found\"}", "application/json");
                }
            } catch (Exception e) {
                e.printStackTrace();
                sendResponse(exchange, 500, "{\"error\":\"Internal Server Error: " + e.getMessage() + "\"}", "application/json");
            }
        }
    }
}
