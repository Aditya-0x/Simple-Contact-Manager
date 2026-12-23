package src;

import java.util.Arrays;
import java.util.List;

// Verifies the core business logic of the ContactManager.
public class ContactManagerTest {
    public static void main(String[] args) {
        System.out.println("Running Recall Tests...\n");

        verifyAddAndRetrieve();
        verifyDuplicateValidation();
        verifySearchFeatures();
        verifySortingLogic();
        verifyUpdateAndDeletion();
        verifyNotesAndPhoneSearch();
        verifyQueryAndSorting();
        verifyJsonRoundTripAndValidation();
        verifyDuplicateIdReplacement();

        System.out.println("\nAll tests completed and verified successfully!");
    }

    private static void assertEquals(Object expected, Object actual, String testName) {
        if ((expected == null && actual == null) || (expected != null && expected.equals(actual))) {
            System.out.println("✅ PASS: " + testName);
        } else {
            System.err.println("❌ FAIL: " + testName + " (Expected: " + expected + ", Got: " + actual + ")");
            System.exit(1);
        }
    }

    private static void verifyAddAndRetrieve() {
        ContactManager manager = new ContactManager();
        Contact contact = new Contact("Jane Doe", "+15551234567", "jane@example.com", "Acme Corp", Arrays.asList("Work"), true);
        manager.addContact(contact);

        Contact retrieved = manager.getContactById(contact.getId());
        assertEquals(contact, retrieved, "Retrieve contact by its short ID");
        assertEquals(1, manager.getAllContacts().size(), "Verify total contact count is 1");
    }

    private static void verifyDuplicateValidation() {
        ContactManager manager = new ContactManager();
        Contact existing = new Contact("Jane Doe", "+15551234567", "jane@example.com", "", null, false);
        manager.addContact(existing);

        // Phone duplicate validations
        assertEquals(true, manager.isDuplicatePhone("+15551234567", null), "Detect matching duplicate phone");
        assertEquals(true, manager.isDuplicatePhone("15551234567", null), "Detect duplicate phone ignoring leading '+'");
        assertEquals(false, manager.isDuplicatePhone("+15551234567", existing.getId()), "Exclude current contact ID from duplicate phone check");
        assertEquals(false, manager.isDuplicatePhone("+15559999999", null), "Validate a non-duplicate phone number");

        // Email duplicate validations
        assertEquals(true, manager.isDuplicateEmail("jane@example.com", null), "Detect matching duplicate email");
        assertEquals(true, manager.isDuplicateEmail("JANE@EXAMPLE.COM ", null), "Detect duplicate email with case mismatch and trailing spaces");
        assertEquals(false, manager.isDuplicateEmail("jane@example.com", existing.getId()), "Exclude current contact ID from duplicate email check");
        assertEquals(false, manager.isDuplicateEmail("other@example.com", null), "Validate a non-duplicate email");
    }

    private static void verifySearchFeatures() {
        ContactManager manager = new ContactManager();
        Contact c1 = new Contact("Alice Johnson", "+15551112222", "alice@corp.com", "CorpInc", Arrays.asList("Work", "Design"), false);
        Contact c2 = new Contact("Bob Smith", "+15553334444", "bob@gmail.com", "FreeAgent", Arrays.asList("Personal"), true);
        manager.addContact(c1);
        manager.addContact(c2);

        // Search name
        List<Contact> results = manager.search("alice");
        assertEquals(1, results.size(), "Search matching name partial ('alice')");
        assertEquals(c1.getId(), results.get(0).getId(), "Confirm correct contact ID returned for search");

        // Search company
        results = manager.search("corp");
        assertEquals(1, results.size(), "Search matching company partial ('corp')");

        // Search tags
        results = manager.search("design");
        assertEquals(1, results.size(), "Search matching tag partial ('design')");

        // Search email
        results = manager.search("gmail");
        assertEquals(1, results.size(), "Search matching email partial ('gmail')");

        // Search empty
        results = manager.search("   ");
        assertEquals(2, results.size(), "Empty search query returns all contacts");
    }

    private static void verifySortingLogic() {
        ContactManager manager = new ContactManager();
        Contact c1 = new Contact("Charlie", "+15551111111", "charlie@test.com", "", null, false);
        Contact c2 = new Contact("Alice", "+15552222222", "alice@test.com", "", null, true);
        Contact c3 = new Contact("Bob", "+15553333333", "bob@test.com", "", null, false);

        manager.addContact(c1);
        manager.addContact(c2);
        manager.addContact(c3);

        // Sort ascending
        manager.sortByName(true);
        List<Contact> sorted = manager.getAllContacts();
        assertEquals("Alice", sorted.get(0).getName(), "Sort alphabetically A-Z: 1st place");
        assertEquals("Bob", sorted.get(1).getName(), "Sort alphabetically A-Z: 2nd place");
        assertEquals("Charlie", sorted.get(2).getName(), "Sort alphabetically A-Z: 3rd place");

        // Sort descending
        manager.sortByName(false);
        sorted = manager.getAllContacts();
        assertEquals("Charlie", sorted.get(0).getName(), "Sort alphabetically Z-A: 1st place");
        assertEquals("Bob", sorted.get(1).getName(), "Sort alphabetically Z-A: 2nd place");
        assertEquals("Alice", sorted.get(2).getName(), "Sort alphabetically Z-A: 3rd place");

        // Sort by Favorite First
        manager.sortByFavorite();
        sorted = manager.getAllContacts();
        assertEquals("Alice", sorted.get(0).getName(), "Sort by Favorites first: Favorite contact should be top");
        assertEquals("Bob", sorted.get(1).getName(), "Sort by Favorites first secondary sort: Non-favorites sorted alphabetically A-Z");
        assertEquals("Charlie", sorted.get(2).getName(), "Sort by Favorites first secondary sort: Remaining non-favorites sorted alphabetically");
    }

    private static void verifyUpdateAndDeletion() {
        ContactManager manager = new ContactManager();
        Contact contact = new Contact("Original Name", "+15550000000", "original@test.com", "OrigCo", Arrays.asList("Orig"), false);
        manager.addContact(contact);

        // Update
        Contact updated = new Contact(contact.getId(), "Updated Name", "+15559999999", "updated@test.com", "NewCo", Arrays.asList("New"), true);
        boolean updateResult = manager.updateContact(contact.getId(), updated);
        assertEquals(true, updateResult, "Update existing contact data");
        
        Contact current = manager.getContactById(contact.getId());
        assertEquals("Updated Name", current.getName(), "Verify updated name");
        assertEquals("+15559999999", current.getPhoneNumber(), "Verify updated phone number");
        assertEquals("updated@test.com", current.getEmail(), "Verify updated email");
        assertEquals("NewCo", current.getCompany(), "Verify updated company");
        assertEquals(true, current.isFavorite(), "Verify updated favorite status");

        // Delete
        boolean deleteResult = manager.deleteContact(contact.getId());
        assertEquals(true, deleteResult, "Delete existing contact");
        assertEquals(0, manager.getAllContacts().size(), "Verify list size is zero after deletion");
        assertEquals(null, manager.getContactById(contact.getId()), "Verify lookup returns null for deleted contact");
    }

    private static void verifyNotesAndPhoneSearch() {
        ContactManager manager = new ContactManager();
        Contact c1 = new Contact("Eve Adams", "+1 (555) 010-2030", "eve@acme.engineering", "Acme", Arrays.asList("VIP"), false, "Met at JavaConf keynote", "", "2026-01-01");
        manager.addContact(c1);

        assertEquals(1, manager.search("javaconf").size(), "Search matches notes case-insensitively");
        assertEquals(1, manager.search("5550102030").size(), "Search matches normalized phone digits");
        Contact c2 = new Contact("Ben Lee", "+15559990002", "ben@example.com", "Other", Arrays.asList("Work"), false, "Regular note", "", "2026-01-01");
        manager.addContact(c2);
        assertEquals(0, manager.search("line2").size(), "Alphanumeric query 'line2' does not falsely match digit '2' in phones");
        assertEquals(0, manager.search("nonexistent").size(), "Search returns empty list when no field matches");
    }

    private static void verifyQueryAndSorting() {
        ContactManager manager = new ContactManager();
        Contact c1 = new Contact("Zoe", "+15551110001", "zoe@example.com", "Alpha", Arrays.asList("Work"), false);
        Contact c2 = new Contact("Aaron", "+15551110002", "aaron@example.com", "Alpha", Arrays.asList("Work"), true);
        Contact c3 = new Contact("Mia", "+15551110003", "mia@example.com", "Beta", Arrays.asList("Friends"), false);
        manager.addContact(c1);
        manager.addContact(c2);
        manager.addContact(c3);

        List<Contact> asc = manager.query("alpha", "name_asc");
        assertEquals(2, asc.size(), "Query filters by text ('alpha')");
        assertEquals("Aaron", asc.get(0).getName(), "Query sorts name_asc 1st");
        assertEquals("Zoe", asc.get(1).getName(), "Query sorts name_asc 2nd");

        List<Contact> desc = manager.query(null, "name_desc");
        assertEquals("Zoe", desc.get(0).getName(), "Query sorts name_desc 1st");

        List<Contact> fav = manager.query(null, "favorite");
        assertEquals("Aaron", fav.get(0).getName(), "Query sorts favorite first");
    }

    private static void verifyJsonRoundTripAndValidation() {
        Contact original = new Contact("id123", "O'Brien \"Ace\"", "+15554443333", "ace@domain.technology", "Path\\Co", Arrays.asList("Tag \"1\"", "Dev"), true, "Line 1\nLine 2 \\ end", "", "2026-02-02");
        String json = JsonUtils.toJson(original);
        Contact parsed = JsonUtils.fromJson(json);

        assertEquals("O'Brien \"Ace\"", parsed.getName(), "JSON round-trip preserves escaped quotes in name");
        assertEquals("Path\\Co", parsed.getCompany(), "JSON round-trip preserves backslash in company");
        assertEquals("Line 1\nLine 2 \\ end", parsed.getNotes(), "JSON round-trip preserves newlines and backslashes in notes");
        assertEquals(Arrays.asList("Tag \"1\"", "Dev"), parsed.getTags(), "JSON round-trip preserves escaped quotes in tags");
        assertEquals(true, parsed.isFavorite(), "JSON round-trip preserves isFavorite");

        Contact alias = JsonUtils.fromJson("{\"name\":\"Test\",\"phoneNumber\":\"+15551231234\",\"email\":\"t@example.com\",\"favorite\":true}");
        assertEquals(true, alias.isFavorite(), "JSON parser accepts 'favorite' alias");

        assertEquals(true, InputValidator.isValidEmail("user@acme.engineering"), "InputValidator accepts long modern TLD");
        assertEquals(false, InputValidator.isValidEmail("bad-email"), "InputValidator rejects malformed email");

        boolean rejectedBadJson = false;
        try {
            JsonUtils.fromJson("{invalid");
        } catch (IllegalArgumentException e) {
            rejectedBadJson = true;
        }
        assertEquals(true, rejectedBadJson, "JSON parser rejects malformed JSON");
    }

    private static void verifyDuplicateIdReplacement() {
        ContactManager manager = new ContactManager();
        Contact first = new Contact("dup-id", "First", "+15550001111", "first@example.com", "", null, false);
        Contact second = new Contact("dup-id", "Second", "+15550002222", "second@example.com", "", null, true);
        manager.addContact(first);
        manager.addContact(second);

        assertEquals(1, manager.getAllContacts().size(), "Duplicate ID replaces instead of duplicating list entry");
        assertEquals("Second", manager.getContactById("dup-id").getName(), "Duplicate ID keeps latest record");
    }
}
