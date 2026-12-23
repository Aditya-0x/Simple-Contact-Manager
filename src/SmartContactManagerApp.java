package src;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Scanner;

// A conversational, user-friendly CLI client for managing contacts.
public class SmartContactManagerApp {
    private static final Scanner scanner = new Scanner(System.in);
    private static final ContactManager manager = new ContactManager();

    public static void main(String[] args) {
        initializeSampleContacts();
        
        // Start zero-dependency REST HTTP Web Server in background daemon thread
        int port = 8080;
        String envPort = System.getenv("PORT");
        if (envPort != null && !envPort.isEmpty()) {
            try {
                port = Integer.parseInt(envPort);
            } catch (NumberFormatException e) {
                // Fallback to default port
            }
        }

        try {
            ContactWebServer webServer = new ContactWebServer(port, manager);
            Thread serverThread = new Thread(webServer::start);
            serverThread.setDaemon(true);
            serverThread.start();
        } catch (Exception e) {
            System.err.println("⚠️  Unable to start Web Server on port " + port + ": " + e.getMessage());
        }

        showWelcomeBanner(port);

        boolean running = true;
        while (running) {
            showMainMenu();
            String choice = readLine().trim();
            System.out.println();

            switch (choice) {
                case "1" -> addContactFlow();
                case "2" -> viewAllContactsFlow();
                case "3" -> searchContactsFlow();
                case "4" -> updateContactFlow();
                case "5" -> deleteContactFlow();
                case "6" -> toggleFavoriteFlow();
                case "7" -> sortContactsFlow();
                case "8" -> {
                    System.out.println("Thanks for stopping by! Keep in touch.");
                    running = false;
                }
                default -> System.out.println("⚠️  Whoops, that wasn't a valid option. Please choose a number from 1 to 8.");
            }

            if (running) {
                System.out.print("\nPress Enter to return to the main menu...");
                readLine();
            }
        }
    }

    private static void showWelcomeBanner(int port) {
        System.out.println("┌────────────────────────────────────────────────────────┐");
        System.out.println("│              ✦ RECALL — PEOPLE & NOTES ✦               │");
        System.out.println("│       An intuitive, clean & modern organizer           │");
        System.out.println("├────────────────────────────────────────────────────────┤");
        System.out.printf("│       👉 Web Interface: http://localhost:%-5d         │%n", port);
        System.out.println("└────────────────────────────────────────────────────────┘");
    }

    private static void showMainMenu() {
        System.out.println("\n----------------------- Main Menu -----------------------");
        System.out.println("  [1] 👤 Add Contact          [5] ❌ Delete Contact");
        System.out.println("  [2] 📋 View All             [6] ⭐ Toggle Favorite");
        System.out.println("  [3] 🔍 Smart Search         [7] ⚙️  Sort Contacts");
        System.out.println("  [4] ✏️  Update Contact       [8] 🚪 Exit Application");
        System.out.println("---------------------------------------------------------");
        System.out.print("What would you like to do? (1-8): ");
    }

    private static void initializeSampleContacts() {
        manager.addContact(new Contact("Alice Smith", "+15550192834", "alice.smith@techcorp.com", "TechCorp", Arrays.asList("Work", "Tech"), true));
        manager.addContact(new Contact("Bob Jones", "+15559876543", "bob.jones@gmail.com", "", Arrays.asList("Friends", "Soccer"), false));
        manager.addContact(new Contact("Charlie Miller", "+442079460192", "charlie@millers.net", "Family Business", Arrays.asList("Family"), true));
        manager.addContact(new Contact("David Clark", "+15552345678", "david.clark@workmail.com", "Initech", Arrays.asList("Work"), false));
    }

    private static void addContactFlow() {
        System.out.println("--- 👤 Create a New Contact ---");

        // 1. Name
        String name;
        while (true) {
            System.out.print("Who are we adding today? (Name): ");
            name = readLine().trim();
            if (InputValidator.isNotEmpty(name)) {
                break;
            }
            System.out.println("❌ The contact's name can't be empty. Please enter a name.");
        }

        // 2. Phone
        String phone;
        while (true) {
            System.out.print("What is their phone number? (e.g. +15550192834): ");
            phone = readLine().trim();
            if (InputValidator.isValidPhone(phone)) {
                if (manager.isDuplicatePhone(phone, null)) {
                    System.out.print("⚠️  Wait! This number is already in your list. Keep it anyway? (y/n): ");
                    String confirm = readLine().trim().toLowerCase();
                    if (!confirm.equals("y") && !confirm.equals("yes")) {
                        continue;
                    }
                }
                break;
            }
            System.out.println("❌ That doesn't look like a valid phone number. Make sure it contains between 7 and 15 digits.");
        }

        // 3. Email
        String email;
        while (true) {
            System.out.print("And their email address? (e.g. contact@domain.com): ");
            email = readLine().trim();
            if (InputValidator.isValidEmail(email)) {
                if (manager.isDuplicateEmail(email, null)) {
                    System.out.print("⚠️  Wait! This email is already associated with someone else. Use it anyway? (y/n): ");
                    String confirm = readLine().trim().toLowerCase();
                    if (!confirm.equals("y") && !confirm.equals("yes")) {
                        continue;
                    }
                }
                break;
            }
            System.out.println("❌ That doesn't look like a valid email. Please double-check formatting.");
        }

        // 4. Company
        System.out.print("Which company are they with? (optional, press Enter to skip): ");
        String company = readLine().trim();

        // 5. Tags
        System.out.print("Add tags to help organize them (comma-separated, e.g. Work, Tech; or Enter to skip): ");
        String tagsInput = readLine().trim();
        List<String> tags = parseTags(tagsInput);

        // 6. Favorite
        System.out.print("Would you like to mark them as a Favorite? (y/n): ");
        String favInput = readLine().trim().toLowerCase();
        boolean isFavorite = favInput.equals("y") || favInput.equals("yes");

        // Save
        Contact newContact = new Contact(name, phone, email, company, tags, isFavorite);
        manager.addContact(newContact);
        System.out.println("\n🎉 Awesome! " + newContact.getName() + " has been added with ID: " + newContact.getId());
    }

    private static void viewAllContactsFlow() {
        System.out.println("--- 📋 All Stored Contacts ---");
        List<Contact> contacts = manager.getAllContacts();
        displayContactsTable(contacts);
    }

    private static void searchContactsFlow() {
        System.out.println("--- 🔍 Smart Search ---");
        System.out.print("Search by name, phone, email, company, or tag: ");
        String query = readLine().trim();
        List<Contact> results = manager.search(query);
        System.out.println("\nWe found " + results.size() + " matching contact(s):");
        displayContactsTable(results);
    }

    private static void updateContactFlow() {
        System.out.println("--- ✏️ Update a Contact ---");
        System.out.print("Enter the ID of the contact to update: ");
        String id = readLine().trim();
        Contact current = manager.getContactById(id);

        if (current == null) {
            System.out.println("❌ No contact found with ID: " + id);
            return;
        }

        System.out.println("\nUpdating details for: " + current.getName());
        System.out.println("(Leave input blank and press Enter to keep current values)");

        // 1. Name
        System.out.print("Name [" + current.getName() + "]: ");
        String name = readLine().trim();
        if (name.isEmpty()) {
            name = current.getName();
        }

        // 2. Phone
        String phone;
        while (true) {
            System.out.print("Phone [" + current.getPhoneNumber() + "]: ");
            phone = readLine().trim();
            if (phone.isEmpty()) {
                phone = current.getPhoneNumber();
                break;
            }
            if (InputValidator.isValidPhone(phone)) {
                if (manager.isDuplicatePhone(phone, id)) {
                    System.out.print("⚠️  Another contact already has this number. Proceed anyway? (y/n): ");
                    String confirm = readLine().trim().toLowerCase();
                    if (!confirm.equals("y") && !confirm.equals("yes")) {
                        continue;
                    }
                }
                break;
            }
            System.out.println("❌ Invalid phone format.");
        }

        // 3. Email
        String email;
        while (true) {
            System.out.print("Email [" + current.getEmail() + "]: ");
            email = readLine().trim();
            if (email.isEmpty()) {
                email = current.getEmail();
                break;
            }
            if (InputValidator.isValidEmail(email)) {
                if (manager.isDuplicateEmail(email, id)) {
                    System.out.print("⚠️  Another contact is already using this email address. Proceed anyway? (y/n): ");
                    String confirm = readLine().trim().toLowerCase();
                    if (!confirm.equals("y") && !confirm.equals("yes")) {
                        continue;
                    }
                }
                break;
            }
            System.out.println("❌ Invalid email format.");
        }

        // 4. Company
        System.out.print("Company [" + current.getCompany() + "]: ");
        String company = readLine().trim();
        if (company.isEmpty()) {
            company = current.getCompany();
        }

        // 5. Tags
        System.out.print("Tags " + current.getTags() + " (enter comma-separated values to replace): ");
        String tagsInput = readLine().trim();
        List<String> tags = tagsInput.isEmpty() ? current.getTags() : parseTags(tagsInput);

        // 6. Favorite
        System.out.print("Favorite? (y/n) [" + (current.isFavorite() ? "y" : "n") + "]: ");
        String favInput = readLine().trim().toLowerCase();
        boolean isFavorite = current.isFavorite();
        if (!favInput.isEmpty()) {
            isFavorite = favInput.equals("y") || favInput.equals("yes");
        }

        Contact updatedContact = new Contact(id, name, phone, email, company, tags, isFavorite,
                current.getNotes(), current.getAvatar(), current.getDateAdded());
        manager.updateContact(id, updatedContact);
        System.out.println("\n✅ Contact updated successfully!");
    }

    private static void deleteContactFlow() {
        System.out.println("--- ❌ Delete a Contact ---");
        System.out.print("Enter the ID of the contact to delete: ");
        String id = readLine().trim();
        Contact contact = manager.getContactById(id);

        if (contact == null) {
            System.out.println("❌ No contact found with ID: " + id);
            return;
        }

        System.out.print("Are you absolutely sure you want to delete '" + contact.getName() + "'? (y/n): ");
        String confirm = readLine().trim().toLowerCase();
        if (confirm.equals("y") || confirm.equals("yes")) {
            manager.deleteContact(id);
            System.out.println("✅ " + contact.getName() + " was deleted.");
        } else {
            System.out.println("❌ Deletion canceled.");
        }
    }

    private static void toggleFavoriteFlow() {
        System.out.println("--- ⭐ Toggle Favorite Status ---");
        System.out.print("Enter Contact ID: ");
        String id = readLine().trim();
        Contact contact = manager.getContactById(id);

        if (contact == null) {
            System.out.println("❌ No contact found with ID: " + id);
            return;
        }

        boolean newFavStatus = !contact.isFavorite();
        contact.setFavorite(newFavStatus);
        System.out.println("⭐ '" + contact.getName() + "' is now " + (newFavStatus ? "marked as Favorite ★" : "removed from Favorites."));
    }

    private static void sortContactsFlow() {
        System.out.println("--- ⚙️ Sort Contacts ---");
        System.out.println("  [1] Sort Alphabetically (A-Z)");
        System.out.println("  [2] Sort Alphabetically (Z-A)");
        System.out.println("  [3] Sort by Favorites First");
        System.out.print("Choose sorting option (1-3): ");
        String option = readLine().trim();

        switch (option) {
            case "1" -> {
                manager.sortByName(true);
                System.out.println("✅ Sorted alphabetically (A-Z).");
            }
            case "2" -> {
                manager.sortByName(false);
                System.out.println("✅ Sorted alphabetically (Z-A).");
            }
            case "3" -> {
                manager.sortByFavorite();
                System.out.println("✅ Sorted by Favorites first.");
            }
            default -> System.out.println("❌ Invalid sorting option. No changes made.");
        }
    }

    private static List<String> parseTags(String input) {
        List<String> tags = new ArrayList<>();
        if (input == null || input.isBlank()) {
            return tags;
        }
        String[] split = input.split(",");
        for (String s : split) {
            String trimmed = s.trim();
            if (!trimmed.isEmpty()) {
                tags.add(trimmed);
            }
        }
        return tags;
    }

    private static String readLine() {
        try {
            return scanner.nextLine();
        } catch (Exception e) {
            System.out.println("\n[System] Console input closed. Web interface remains active.");
            keepWebServerAlive();
            return "";
        }
    }

    private static void keepWebServerAlive() {
        while (true) {
            try {
                Thread.sleep(60000);
            } catch (InterruptedException ie) {
                break;
            }
        }
    }

    private static void displayContactsTable(List<Contact> contacts) {
        if (contacts == null || contacts.isEmpty()) {
            System.out.println("+----------------------------------------------------------------------------------------------------+");
            System.out.println("|                                       No contacts to display.                                      |");
            System.out.println("+----------------------------------------------------------------------------------------------------+");
            return;
        }

        String line = "+----------+--------------------+----------------+--------------------------+--------------------+----------------------+-----+";
        System.out.println(line);
        System.out.printf("| %-8s | %-18s | %-14s | %-24s | %-18s | %-20s | %-3s |\n",
                "ID", "Name", "Phone", "Email", "Company", "Tags", "Fav");
        System.out.println(line);

        for (Contact c : contacts) {
            String id = truncate(c.getId(), 8);
            String name = truncate(c.getName(), 18);
            String phone = truncate(c.getPhoneNumber(), 14);
            String email = truncate(c.getEmail(), 24);
            String company = truncate(c.getCompany(), 18);
            String tags = truncate(String.join(", ", c.getTags()), 20);
            String fav = c.isFavorite() ? " ★ " : "   ";

            System.out.printf("| %-8s | %-18s | %-14s | %-24s | %-18s | %-20s | %s |\n",
                    id, name, phone, email, company, tags, fav);
        }
        System.out.println(line);
    }

    private static String truncate(String text, int length) {
        if (text == null) {
            return "";
        }
        if (text.length() <= length) {
            return text;
        }
        return text.substring(0, length - 3) + "...";
    }
}
