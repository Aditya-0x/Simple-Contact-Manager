package src;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// Manages the contact storage, supporting fast lookups by ID and various list operations.
public class ContactManager {
    private final Map<String, Contact> contactMap = new HashMap<>();
    private final List<Contact> contactList = new ArrayList<>();

    // Adds a contact to both the lookup map and the ordered list
    public void addContact(Contact contact) {
        if (contact == null) return;
        contactMap.put(contact.getId(), contact);
        contactList.add(contact);
    }

    // Deletes a contact by ID. Returns true if it existed and was deleted.
    public boolean deleteContact(String id) {
        Contact contact = contactMap.remove(id);
        if (contact == null) {
            return false;
        }
        contactList.remove(contact);
        return true;
    }

    // Updates contact information in-place. Returns true if contact was found.
    public boolean updateContact(String id, Contact updated) {
        Contact current = contactMap.get(id);
        if (current == null) {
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
    public Contact getContactById(String id) {
        return contactMap.get(id);
    }

    // Returns a copy of all stored contacts to protect the internal list structure
    public List<Contact> getAllContacts() {
        return new ArrayList<>(contactList);
    }

    // Searches case-insensitively across name, phone, email, company, and tags
    public List<Contact> search(String query) {
        if (query == null || query.isBlank()) {
            return getAllContacts();
        }
        String normalizedQuery = query.strip().toLowerCase();
        return contactList.stream()
                .filter(contact -> matchesQuery(contact, normalizedQuery))
                .toList();
    }

    private boolean matchesQuery(Contact contact, String query) {
        return contact.getName().toLowerCase().contains(query)
                || contact.getPhoneNumber().contains(query)
                || contact.getEmail().toLowerCase().contains(query)
                || contact.getCompany().toLowerCase().contains(query)
                || contact.getTags().stream().anyMatch(tag -> tag.toLowerCase().contains(query));
    }

    // Sorts contacts alphabetically by name
    public void sortByName(boolean ascending) {
        Comparator<Contact> byName = Comparator.comparing(Contact::getName, String.CASE_INSENSITIVE_ORDER);
        contactList.sort(ascending ? byName : byName.reversed());
    }

    // Sorts contacts with favorites at the top, then alphabetically by name
    public void sortByFavorite() {
        contactList.sort(
            Comparator.comparing(Contact::isFavorite)
                      .reversed()
                      .thenComparing(Contact::getName, String.CASE_INSENSITIVE_ORDER)
        );
    }

    // Checks if the phone number is already registered to another contact (ignoring non-digit chars)
    public boolean isDuplicatePhone(String phone, String excludeId) {
        if (phone == null || phone.isBlank()) {
            return false;
        }
        String cleanPhone = phone.replaceAll("\\D", "");
        return contactList.stream()
                .filter(c -> excludeId == null || !c.getId().equals(excludeId))
                .map(c -> c.getPhoneNumber().replaceAll("\\D", ""))
                .anyMatch(cleanPhone::equals);
    }

    // Checks if the email address is already registered to another contact
    public boolean isDuplicateEmail(String email, String excludeId) {
        if (email == null || email.isBlank()) {
            return false;
        }
        String cleanEmail = email.strip().toLowerCase();
        return contactList.stream()
                .filter(c -> excludeId == null || !c.getId().equals(excludeId))
                .map(c -> c.getEmail().strip().toLowerCase())
                .anyMatch(cleanEmail::equals);
    }
}
