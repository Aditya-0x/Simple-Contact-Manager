package src;

import java.util.regex.Pattern;

// Utility class for contact data validation.
public class InputValidator {

    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "^[a-zA-Z0-9_+&*-]+(?:\\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,63}$"
    );

    // Allows digits, optional leading '+', spaces, dashes, and parentheses.
    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "^\\+?[0-9\\s\\-\\(\\)]{7,20}$"
    );

    // Checks if the email is in a valid format
    public static boolean isValidEmail(String email) {
        if (email == null || email.isBlank()) {
            return false;
        }
        return EMAIL_PATTERN.matcher(email.strip()).matches();
    }

    // Checks if the phone number meets formatting and length requirements (7 to 15 digits)
    public static boolean isValidPhone(String phone) {
        if (phone == null || phone.isBlank()) {
            return false;
        }
        if (!PHONE_PATTERN.matcher(phone).matches()) {
            return false;
        }
        String digitsOnly = phone.replaceAll("\\D", "");
        return digitsOnly.length() >= 7 && digitsOnly.length() <= 15;
    }

    // Helper to ensure a given field contains actual content
    public static boolean isNotEmpty(String text) {
        return text != null && !text.isBlank();
    }
}
