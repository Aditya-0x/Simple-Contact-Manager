package src;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class JsonUtils {

    public static String toJson(Contact c) {
        if (c == null) return "null";
        StringBuilder sb = new StringBuilder();
        sb.append("{");
        sb.append("\"id\":\"").append(escapeJson(c.getId())).append("\",");
        sb.append("\"name\":\"").append(escapeJson(c.getName())).append("\",");
        sb.append("\"phoneNumber\":\"").append(escapeJson(c.getPhoneNumber())).append("\",");
        sb.append("\"email\":\"").append(escapeJson(c.getEmail())).append("\",");
        sb.append("\"company\":\"").append(escapeJson(c.getCompany())).append("\",");
        sb.append("\"isFavorite\":").append(c.isFavorite()).append(",");
        sb.append("\"notes\":\"").append(escapeJson(c.getNotes())).append("\",");
        sb.append("\"avatar\":\"").append(escapeJson(c.getAvatar())).append("\",");
        sb.append("\"dateAdded\":\"").append(escapeJson(c.getDateAdded())).append("\",");
        sb.append("\"tags\":[");
        List<String> tags = c.getTags();
        for (int i = 0; i < tags.size(); i++) {
            sb.append("\"").append(escapeJson(tags.get(i))).append("\"");
            if (i < tags.size() - 1) {
                sb.append(",");
            }
        }
        sb.append("]");
        sb.append("}");
        return sb.toString();
    }

    public static String toJson(List<Contact> list) {
        if (list == null) return "[]";
        StringBuilder sb = new StringBuilder();
        sb.append("[");
        for (int i = 0; i < list.size(); i++) {
            sb.append(toJson(list.get(i)));
            if (i < list.size() - 1) {
                sb.append(",");
            }
        }
        sb.append("]");
        return sb.toString();
    }

    private static String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\b", "\\b")
                .replace("\f", "\\f")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }

    // A simple regex-based JSON parser for our contact objects
    public static Contact fromJson(String json) {
        String name = getStringField(json, "name");
        String phoneNumber = getStringField(json, "phoneNumber");
        String email = getStringField(json, "email");
        String company = getStringField(json, "company");
        boolean isFavorite = getBooleanField(json, "isFavorite");
        List<String> tags = getStringListField(json, "tags");
        String notes = getStringField(json, "notes");
        String avatar = getStringField(json, "avatar");
        String dateAdded = getStringField(json, "dateAdded");
        
        String id = getStringField(json, "id");
        if (id != null && !id.isEmpty()) {
            return new Contact(id, name, phoneNumber, email, company, tags, isFavorite, notes, avatar, dateAdded);
        } else {
            return new Contact(name, phoneNumber, email, company, tags, isFavorite, notes, avatar, dateAdded);
        }
    }

    private static String getStringField(String json, String key) {
        Pattern pattern = Pattern.compile("\"" + key + "\"\\s*:\\s*\"([^\"]*)\"");
        Matcher matcher = pattern.matcher(json);
        if (matcher.find()) {
            return unescapeJson(matcher.group(1));
        }
        return "";
    }

    private static boolean getBooleanField(String json, String key) {
        Pattern pattern = Pattern.compile("\"" + key + "\"\\s*:\\s*(true|false)");
        Matcher matcher = pattern.matcher(json);
        if (matcher.find()) {
            return Boolean.parseBoolean(matcher.group(1));
        }
        return false;
    }

    private static List<String> getStringListField(String json, String key) {
        List<String> result = new ArrayList<>();
        Pattern pattern = Pattern.compile("\"" + key + "\"\\s*:\\s*\\[(.*?)\\]");
        Matcher matcher = pattern.matcher(json);
        if (matcher.find()) {
            String arrayContent = matcher.group(1);
            if (!arrayContent.trim().isEmpty()) {
                Pattern itemPattern = Pattern.compile("\"([^\"]*)\"");
                Matcher itemMatcher = itemPattern.matcher(arrayContent);
                while (itemMatcher.find()) {
                    result.add(unescapeJson(itemMatcher.group(1)));
                }
            }
        }
        return result;
    }

    private static String unescapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\\"", "\"")
                .replace("\\\\", "\\")
                .replace("\\/", "/")
                .replace("\\b", "\b")
                .replace("\\f", "\f")
                .replace("\\n", "\n")
                .replace("\\r", "\r")
                .replace("\\t", "\t");
    }
}
