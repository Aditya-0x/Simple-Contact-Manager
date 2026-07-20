package src;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

// Represents a single contact in the system.
public class Contact {
    private final String id;
    private String name;
    private String phoneNumber;
    private String email;
    private String company;
    private List<String> tags;
    private boolean isFavorite;
    private String notes;
    private String avatar;
    private String dateAdded;

    // Create a new contact with a randomized short identifier (first 8 chars of a UUID)
    public Contact(String name, String phoneNumber, String email, String company, List<String> tags, boolean isFavorite) {
        this(UUID.randomUUID().toString().substring(0, 8), name, phoneNumber, email, company, tags, isFavorite, "", "", java.time.LocalDate.now().toString());
    }

    // Create a contact with a pre-existing or specific ID (used for loading and testing)
    public Contact(String id, String name, String phoneNumber, String email, String company, List<String> tags, boolean isFavorite) {
        this(id, name, phoneNumber, email, company, tags, isFavorite, "", "", java.time.LocalDate.now().toString());
    }

    // Create a new contact with all fields, generating a random ID
    public Contact(String name, String phoneNumber, String email, String company, List<String> tags, boolean isFavorite, String notes, String avatar, String dateAdded) {
        this(UUID.randomUUID().toString().substring(0, 8), name, phoneNumber, email, company, tags, isFavorite, notes, avatar, dateAdded);
    }

    // Create a contact with all fields (fully featured constructor)
    public Contact(String id, String name, String phoneNumber, String email, String company, List<String> tags, boolean isFavorite, String notes, String avatar, String dateAdded) {
        this.id = Objects.requireNonNull(id, "Contact ID cannot be null");
        this.name = name;
        this.phoneNumber = phoneNumber;
        this.email = email;
        this.company = company != null ? company : "";
        this.tags = tags != null ? new ArrayList<>(tags) : new ArrayList<>();
        this.isFavorite = isFavorite;
        this.notes = notes != null ? notes : "";
        this.avatar = avatar != null ? avatar : "";
        if (dateAdded == null || dateAdded.isEmpty()) {
            this.dateAdded = java.time.LocalDate.now().toString();
        } else {
            this.dateAdded = dateAdded;
        }
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getCompany() {
        return company;
    }

    public void setCompany(String company) {
        this.company = company;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags != null ? new ArrayList<>(tags) : new ArrayList<>();
    }

    public boolean isFavorite() {
        return isFavorite;
    }

    public void setFavorite(boolean favorite) {
        isFavorite = favorite;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes != null ? notes : "";
    }

    public String getAvatar() {
        return avatar;
    }

    public void setAvatar(String avatar) {
        this.avatar = avatar != null ? avatar : "";
    }

    public String getDateAdded() {
        return dateAdded;
    }

    public void setDateAdded(String dateAdded) {
        if (dateAdded == null || dateAdded.isEmpty()) {
            this.dateAdded = java.time.LocalDate.now().toString();
        } else {
            this.dateAdded = dateAdded;
        }
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Contact contact)) return false;
        return Objects.equals(id, contact.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return String.format("Contact[ID=%s, Name=%s, Phone=%s, Email=%s, Company=%s, Tags=%s, Fav=%b]",
                id, name, phoneNumber, email, company, tags, isFavorite);
    }
}
