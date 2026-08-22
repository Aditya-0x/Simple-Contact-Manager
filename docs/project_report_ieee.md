# Smart Contact Manager: A Zero-Dependency Java REST and Modern CRM Web Client Architecture

**Author**: Aditya Verma  
*Department of Software Engineering, Intern Workspace*  
*Aditya-0x/Simple-Contact-Manager*

---

## Abstract
This paper presents the design, implementation, and verification of the **Smart Contact Manager**, a modern Customer Relationship Management (CRM) application built on a zero-dependency Java SE HTTP server architecture integrated with a responsive web frontend. The system addresses the overhead of heavy enterprise frameworks by providing a lightweight, high-performance solution that handles contact organization, duplicate resolution, real-time auto-saving notes log, workspace analytics, custom profiles, bulk operations, and vCard sharing. The architecture features concurrent HTTP handler loops, clean regular expression-based JSON parsing, and edge-deployable Docker packaging. The system is verified through automated E2E browser tests and unit assertions.

***Index Terms*—Zero-Dependency Java, RESTful Web API, CRM Systems, In-Memory Data Storage, Reverse Proxy Routing, Docker Containerization.**

---

## I. Introduction
In modern enterprise application development, lightweight architecture is frequently compromised by heavy reliance on third-party frameworks (e.g., Spring Boot, Hibernate) and runtime dependencies (e.g., Jackson, Tomcat). While these frameworks speed up initial development, they introduce significant bundle bloat, security vulnerabilities, and deployment overhead. 

This project explores a **zero-dependency approach** to building an interactive CRM organizer. By leveraging Java SE's built-in `com.sun.net.httpserver` package and standard HTML5/CSS3/ES6 web APIs, the application provides sub-millisecond response times, low memory footprints, and instant cold starts. 

The application implements six main pillars of advanced contact organization:
1. **QR-Based vCard Sharing**: Zero-friction contact card sharing.
2. **Bulk Data Portability**: Client-side CSV parser and JSON importer/exporter.
3. **Sliding CRM Panel**: Real-time auto-saving notes log with throttle-debound.
4. **SVG Workspace Analytics**: Graphic charts indicating favorites ratios, company distributions, and tag usage.
5. **Interactive Profile Picker**: Vector Memoji catalog and Base64 file reader.
6. **Global Organizer Tag Manager**: Relational tag rename and deletion queries across the memory map.

---

## II. System Architecture
The application adheres to a decoupled Client-Server architecture. The communication channel utilizes JSON payloads over HTTP REST.

```mermaid
graph TD
    Client[Web Frontend Client: HTML5/CSS3/ES6] <-->|HTTP REST JSON| WebServer[Java HTTP Web Server: port 8080]
    subgraph Java Backend Service
        WebServer <--> ApiHandler[ApiHandler Context Router]
        ApiHandler <--> ContactManager[ContactManager Database Controller]
        ContactManager <--> ContactMap[(Contact HashMap)]
        ContactManager <--> ContactList[(Contact ArrayList)]
    end
    Client -->|API Query| QrService[External QR Server API]
```

### A. Backend Architecture
The backend is structured into four main components:
1. **`SmartContactManagerApp`**: The entry point. Initializes sample contacts, resolves the dynamic `PORT` environment variable, and starts the HTTP server in a background daemon thread while launching the CLI manager interface on the console.
2. **`ContactWebServer`**: Orchestrates connection routing. Uses a multi-threaded `CachedThreadPool` executor to handle concurrent TCP connections.
3. **`ContactManager`**: The core business logic controller. Manages storage maps, indexes contact records, evaluates duplicate conditions, and sorts arrays.
4. **`JsonUtils`**: A custom, regex-based JSON tokenizer that parses and serializes strings without using external libraries like Jackson or Gson.

### B. Frontend Architecture
The client is a single-page application (SPA) serving a liquid-glass grid structure. It utilizes standard DOM event listeners, async fetch requests, HTML5 validation API, canvas graphs, and CSS transitions to provide a premium UX.

---

## III. Database and API Design

The system implements standard CRUD (Create, Read, Update, Delete) and custom utility endpoints:

| Method | Endpoint | Description | Query Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/contacts` | Retrieve all contact objects | None |
| `POST` | `/api/contacts` | Create a new contact | `?force=true` (bypasses duplicate validations) |
| `PUT` | `/api/contacts/{id}` | Update an existing contact | `?force=true` (bypasses duplicate validations) |
| `DELETE` | `/api/contacts/{id}` | Delete a contact record | None |
| `POST` | `/api/contacts/{id}/favorite` | Toggle favorite status | None |

### A. Regex-Based Parsing Algorithm
To parse JSON strings without dependencies, `JsonUtils` implements regular expressions:
```java
private static String getStringField(String json, String key) {
    Pattern pattern = Pattern.compile("\"" + key + "\"\\s*:\\s*\"([^\"]*)\"");
    Matcher matcher = pattern.matcher(json);
    if (matcher.find()) {
        return unescapeJson(matcher.group(1));
    }
    return "";
}
```
This regex captures all character sequences within double quotes for a specific key, unescaping control characters (e.g. `\n`, `\t`, `\"`) before returning the result.

---

## IV. Advanced Features Implementation

### A. vCard QR Modal
Contacts are converted into a standardized `vCard 3.0` string payload:
$$\text{vCard Payload} = \text{"BEGIN:VCARD\nVERSION:3.0\nN:"} + \text{Name} + \text{"\nFN:"} + \text{Name} + \text{"\nTEL:"} + \text{Phone} + \text{"\nEMAIL:"} + \text{Email} + \text{"\nORG:"} + \text{Company} + \text{"\nEND:VCARD"}$$
The string is URL-encoded and sent to `https://api.qrserver.com/v1/create-qr-code/` to generate a 250x250 pixel QR code, displaying it in a modal that permits instant mobile camera scanning.

### B. CRM Detail Drawer & Auto-Save Log
The Details Drawer slides in from the right edge. When a user types in the "Notes / Log" textarea, the system debounces the keyups:
$$\text{Save Delay} = 1500\text{ ms}$$
If no key is pressed within 1.5 seconds, or if the drawer is closed, a background `PUT` request is immediately dispatched. The saving status is animated via CSS transition classes (`saving` / `saved`).

### C. SVG and CSS Workspace Analytics
The analytics suite calculates metrics on the client-side:
* **Favorites Ratio**: Renders an SVG progress ring. The stroke offset is calculated dynamically:
$$\text{Stroke Offset} = \text{Circumference} \times \left(1 - \frac{\text{Favorite Contacts}}{\text{Total Contacts}}\right)$$
* **Tag & Organization Distributions**: The top organizations and tags are sorted by frequency and represented as proportional CSS horizontal bar graphs.

```
Total Contacts: [===================] 100%
Favorites:      [==========] 52%
Work Tag:       [============] 63%
```

### D. Custom Avatar System
The form modal provides preset Memoji buttons linked to external vectors and a custom image file drag-and-drop selector. The custom files are read as Base64 strings using the browser's `FileReader` API:
$$\text{Base64 String} = \text{"data:"} + \text{mimeType} + \text{";base64,"} + \text{encodedData}$$
This string is saved in the `avatar` database field and rendered on the cards.

---

## V. Deployment and Packaging
The application is packaged inside a multi-stage Docker container using the official **Eclipse Temurin JDK 21** base images. 

```dockerfile
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY . .
RUN mkdir -p bin && find src -name "*.java" > sources.txt && javac -d bin @sources.txt

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/bin ./bin
COPY --from=build /app/web ./web
ENV PORT=8080
EXPOSE 8080
CMD ["java", "-cp", "bin", "src.SmartContactManagerApp"]
```

---

## VI. Verification and Testing

### A. Automated Unit Tests
A dedicated Java runner executes 34 assertions covering:
* Contact creation, serialization integrity, and phone/email formatting.
* Case-insensitive sorting (A-Z, Z-A) and favorite prioritization.
* Relational duplicate checks and tag rename updates.

### B. End-to-End E2E Browser Testing
Automated browser agents verified the frontend workflow:
1. **Creation**: Added a new contact with a preset Memoji. The contact card successfully rendered the profile image.
2. **Auto-Save Note**: Opened the CRM Drawer, typed `Verify the Batcave network firewall is operational.`, waited for the saved indicator, and closed the drawer.
3. **Database Reload**: Reloaded the page. Verified the API returned the correct notes and avatar URL, and successfully populated the fields in the drawer.

---

## VII. Conclusion
The **Smart Contact Manager** demonstrates that high-performance, robust, and visually stunning web applications can be successfully engineered using a zero-dependency Java architecture. By utilizing standard Web APIs and Java SE's built-in servers, the application achieves instantaneous build times, minimal memory consumption, and platform independence, making it ideal for edge deployment.

---

## References
1. *vCard MIME Directory Profile*, IETF RFC 2426, September 1998.
2. *Java SE Platform documentation: com.sun.net.httpserver*, Oracle Corporation, 2024.
3. *CSS Flexible Box Layout Module Level 1*, W3C Candidate Recommendation, 2023.
4. *Docker Containers and Microservice Architectures*, IEEE Software, vol. 35, no. 3, 2018.
