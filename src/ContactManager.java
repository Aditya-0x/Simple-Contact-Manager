package src;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// Thread-safe contact storage supporting O(1) lookups by ID and list operations.
public class ContactManager {
    private final Map<String, Contact> contactMap = new HashMap<>();
    private final List<Contact> contactList = new ArrayList<>();

    // Adds a contact to both the lookup map and the ordered list (replaces existing entry if ID collides)
    public synchronized void addContact(Contact contact) {
        if (contact == null) return;
        Contact previous = contactMap.put(contact.getId(), contact);
        if (previous != null) {
            contactList.remove(previous);
        }
        contactList.add(contact);
    }

    // Deletes a contact by ID. Returns true if it existed and was deleted.
    public synchronized boolean deleteContact(String id) {
        Contact contact = contactMap.remove(id);
        if (contact == null) {
            return false;
        }
        contactList.remove(contact);
        return true;
    }

    // Updates contact information in-place. Returns true if contact was found.
    public synchronized boolean updateContact(String id, Contact updated) {
        Contact current = contactMap.get(id);
        if (current == null || updated == null) {
            return false;
        }
        current.setName(updated.getName());
        current.setPhoneNumber(updated.getPhoneNumber());
        current.setEmail(updated.getEmail());
        current.setCompany(updated.getCompany());
        current.setTags(updated.getTags());
        current.setFavorite(updated.isFavorite());
        current.setNotes(updated.getNotes());
        current.setAvatar(updated.getAvatar());
        if (updated.getDateAdded() != null && !updated.getDateAdded().isEmpty()) {
            current.setDateAdded(updated.getDateAdded());
        }
        return true;
    }

    // Fast lookup for a single contact by its unique ID
    public synchronized Contact getContactById(String id) {
        return contactMap.get(id);
    }

    // Atomically toggles favorite status and returns the updated contact (or null if missing)
    public synchronized Contact toggleFavorite(String id) {
        Contact current = contactMap.get(id);
        if (current == null) {
            return null;
        }
        current.setFavorite(!current.isFavorite());
        return current;
    }

    // Returns a copy of all stored contacts to protect the internal list structure
    public synchronized List<Contact> getAllContacts() {
        return new ArrayList<>(contactList);
    }

    // Searches case-insensitively across name, phone (including digits-only), email, company, tags, and notes
    public synchronized List<Contact> search(String query) {
        if (query == null || query.isBlank()) {
            return getAllContacts();
        }
        String normalizedQuery = query.strip().toLowerCase();
        String queryDigits = normalizedQuery.matches("[+0-9\\s\\-\\(\\)]+")
                ? normalizedQuery.replaceAll("\\D", "")
                : "";
        return contactList.stream()
                .filter(contact -> matchesQuery(contact, normalizedQuery, queryDigits))
                .toList();
    }

    // Returns a filtered and optionally sorted copy without mutating insertion order
    public synchronized List<Contact> query(String q, String sort) {
        List<Contact> results = new ArrayList<>(search(q));
        if (sort != null && !sort.isBlank()) {
            String normalizedSort = sort.strip().toLowerCase().replace('-', '_');
            Comparator<Contact> byName = Comparator.comparing(
                    c -> c.getName() != null ? c.getName() : "",
                    String.CASE_INSENSITIVE_ORDER
            );
            switch (normalizedSort) {
                case "name_asc" -> results.sort(byName);
                case "name_desc" -> results.sort(byName.reversed());
                case "favorite", "fav_first" -> results.sort(
                        Comparator.comparing(Contact::isFavorite).reversed().thenComparing(byName)
                );
                default -> { /* Preserve current order for unknown sort keys */ }
            }
        }
        return results;
    }

    private boolean matchesQuery(Contact contact, String query, String queryDigits) {
        String name = safeLower(contact.getName());
        String phone = contact.getPhoneNumber() != null ? contact.getPhoneNumber() : "";
        String phoneDigits = phone.replaceAll("\\D", "");
        String email = safeLower(contact.getEmail());
        String company = safeLower(contact.getCompany());
        String notes = safeLower(contact.getNotes());
        List<String> tags = contact.getTags() != null ? contact.getTags() : List.of();

        return name.contains(query)
                || phone.toLowerCase().contains(query)
                || (!queryDigits.isEmpty() && phoneDigits.contains(queryDigits))
                || email.contains(query)
                || company.contains(query)
                || notes.contains(query)
                || tags.stream().anyMatch(tag -> safeLower(tag).contains(query));
    }

    private static String safeLower(String value) {
        return value == null ? "" : value.toLowerCase();
    }

    // Sorts contacts alphabetically by name
    public synchronized void sortByName(boolean ascending) {
        Comparator<Contact> byName = Comparator.comparing(
                c -> c.getName() != null ? c.getName() : "",
                String.CASE_INSENSITIVE_ORDER
        );
        contactList.sort(ascending ? byName : byName.reversed());
    }

    // Sorts contacts with favorites at the top, then alphabetically by name
    public synchronized void sortByFavorite() {
        Comparator<Contact> byName = Comparator.comparing(
                c -> c.getName() != null ? c.getName() : "",
                String.CASE_INSENSITIVE_ORDER
        );
        contactList.sort(
                Comparator.comparing(Contact::isFavorite)
                        .reversed()
                        .thenComparing(byName)
        );
    }

    // Checks if the phone number is already registered to another contact (ignoring non-digit chars)
    public synchronized boolean isDuplicatePhone(String phone, String excludeId) {
        if (phone == null || phone.isBlank()) {
            return false;
        }
        String cleanPhone = phone.replaceAll("\\D", "");
        if (cleanPhone.isEmpty()) {
            return false;
        }
        return contactList.stream()
                .filter(c -> excludeId == null || !c.getId().equals(excludeId))
                .map(c -> c.getPhoneNumber() != null ? c.getPhoneNumber().replaceAll("\\D", "") : "")
                .anyMatch(cleanPhone::equals);
    }

    // Checks if the email address is already registered to another contact
    public synchronized boolean isDuplicateEmail(String email, String excludeId) {
        if (email == null || email.isBlank()) {
            return false;
        }
        String cleanEmail = email.strip().toLowerCase();
        return contactList.stream()
                .filter(c -> excludeId == null || !c.getId().equals(excludeId))
                .map(c -> c.getEmail() != null ? c.getEmail().strip().toLowerCase() : "")
                .anyMatch(cleanEmail::equals);
    }
}
