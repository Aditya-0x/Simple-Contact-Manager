package src;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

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
        List<String> tags = c.getTags() != null ? c.getTags() : List.of();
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

    public static String escapeJson(String s) {
        if (s == null) return "";
        StringBuilder sb = new StringBuilder(s.length() + 16);
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            switch (ch) {
                case '\\' -> sb.append("\\\\");
                case '"' -> sb.append("\\\"");
                case '\b' -> sb.append("\\b");
                case '\f' -> sb.append("\\f");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default -> {
                    if (ch < 0x20) {
                        sb.append(String.format("\\u%04x", (int) ch));
                    } else {
                        sb.append(ch);
                    }
                }
            }
        }
        return sb.toString();
    }

    // Zero-dependency recursive-descent JSON object parser for Contact payloads.
    public static Contact fromJson(String json) {
        if (json == null || json.isBlank()) {
            throw new IllegalArgumentException("JSON payload cannot be empty");
        }
        Object parsed = new Parser(json).parse();
        if (!(parsed instanceof Map<?, ?> map)) {
            throw new IllegalArgumentException("Expected a JSON object");
        }

        String name = getString(map, "name");
        String phoneNumber = getString(map, "phoneNumber");
        String email = getString(map, "email");
        String company = getString(map, "company");
        boolean isFavorite = map.containsKey("isFavorite")
                ? getBoolean(map, "isFavorite")
                : getBoolean(map, "favorite");
        List<String> tags = getStringList(map, "tags");
        String notes = getString(map, "notes");
        String avatar = getString(map, "avatar");
        String dateAdded = getString(map, "dateAdded");

        String id = getString(map, "id");
        if (!id.isEmpty()) {
            return new Contact(id, name, phoneNumber, email, company, tags, isFavorite, notes, avatar, dateAdded);
        }
        return new Contact(name, phoneNumber, email, company, tags, isFavorite, notes, avatar, dateAdded);
    }

    private static String getString(Map<?, ?> map, String key) {
        Object val = map.get(key);
        return val instanceof String s ? s : "";
    }

    private static boolean getBoolean(Map<?, ?> map, String key) {
        Object val = map.get(key);
        if (val instanceof Boolean b) return b;
        if (val instanceof String s) return Boolean.parseBoolean(s);
        return false;
    }

    private static List<String> getStringList(Map<?, ?> map, String key) {
        List<String> result = new ArrayList<>();
        Object val = map.get(key);
        if (val instanceof List<?> list) {
            for (Object item : list) {
                if (item instanceof String s && !s.isBlank()) {
                    result.add(s);
                }
            }
        }
        return result;
    }

    private static final class Parser {
        private final String input;
        private int pos;

        Parser(String input) {
            this.input = input;
        }

        Object parse() {
            skipWhitespace();
            Object value = parseValue();
            skipWhitespace();
            if (pos != input.length()) {
                throw new IllegalArgumentException("Unexpected trailing characters at position " + pos);
            }
            return value;
        }

        private Object parseValue() {
            skipWhitespace();
            if (pos >= input.length()) {
                throw new IllegalArgumentException("Unexpected end of JSON input");
            }
            char ch = input.charAt(pos);
            return switch (ch) {
                case '{' -> parseObject();
                case '[' -> parseArray();
                case '"' -> parseString();
                case 't' -> parseLiteral("true", Boolean.TRUE);
                case 'f' -> parseLiteral("false", Boolean.FALSE);
                case 'n' -> parseLiteral("null", null);
                default -> {
                    if (ch == '-' || (ch >= '0' && ch <= '9')) {
                        yield parseNumber();
                    }
                    throw new IllegalArgumentException("Unexpected character '" + ch + "' at position " + pos);
                }
            };
        }

        private Map<String, Object> parseObject() {
            Map<String, Object> obj = new LinkedHashMap<>();
            pos++; // '{'
            skipWhitespace();
            if (peek('}')) {
                pos++;
                return obj;
            }
            while (true) {
                skipWhitespace();
                if (!peek('"')) {
                    throw new IllegalArgumentException("Expected string key at position " + pos);
                }
                String key = parseString();
                skipWhitespace();
                expect(':');
                Object value = parseValue();
                obj.put(key, value);
                skipWhitespace();
                if (peek('}')) {
                    pos++;
                    return obj;
                }
                expect(',');
            }
        }

        private List<Object> parseArray() {
            List<Object> arr = new ArrayList<>();
            pos++; // '['
            skipWhitespace();
            if (peek(']')) {
                pos++;
                return arr;
            }
            while (true) {
                arr.add(parseValue());
                skipWhitespace();
                if (peek(']')) {
                    pos++;
                    return arr;
                }
                expect(',');
            }
        }

        private String parseString() {
            expect('"');
            StringBuilder sb = new StringBuilder();
            while (pos < input.length()) {
                char ch = input.charAt(pos++);
                if (ch == '"') {
                    return sb.toString();
                }
                if (ch == '\\') {
                    if (pos >= input.length()) {
                        throw new IllegalArgumentException("Unterminated escape sequence");
                    }
                    char esc = input.charAt(pos++);
                    switch (esc) {
                        case '"' -> sb.append('"');
                        case '\\' -> sb.append('\\');
                        case '/' -> sb.append('/');
                        case 'b' -> sb.append('\b');
                        case 'f' -> sb.append('\f');
                        case 'n' -> sb.append('\n');
                        case 'r' -> sb.append('\r');
                        case 't' -> sb.append('\t');
                        case 'u' -> {
                            if (pos + 4 > input.length()) {
                                throw new IllegalArgumentException("Invalid unicode escape at position " + pos);
                            }
                            String hex = input.substring(pos, pos + 4);
                            try {
                                sb.append((char) Integer.parseInt(hex, 16));
                            } catch (NumberFormatException e) {
                                throw new IllegalArgumentException("Invalid unicode escape: \\u" + hex);
                            }
                            pos += 4;
                        }
                        default -> throw new IllegalArgumentException("Invalid escape character '\\" + esc + "'");
                    }
                } else {
                    sb.append(ch);
                }
            }
            throw new IllegalArgumentException("Unterminated string literal");
        }

        private Object parseLiteral(String literal, Object value) {
            if (input.startsWith(literal, pos)) {
                pos += literal.length();
                return value;
            }
            throw new IllegalArgumentException("Expected '" + literal + "' at position " + pos);
        }

        private Number parseNumber() {
            int start = pos;
            if (peek('-')) pos++;
            while (pos < input.length() && Character.isDigit(input.charAt(pos))) pos++;
            boolean isFloat = false;
            if (peek('.')) {
                isFloat = true;
                pos++;
                while (pos < input.length() && Character.isDigit(input.charAt(pos))) pos++;
            }
            if (peek('e') || peek('E')) {
                isFloat = true;
                pos++;
                if (peek('+') || peek('-')) pos++;
                while (pos < input.length() && Character.isDigit(input.charAt(pos))) pos++;
            }
            String token = input.substring(start, pos);
            try {
                return isFloat ? Double.parseDouble(token) : Long.parseLong(token);
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException("Invalid number '" + token + "' at position " + start);
            }
        }

        private void skipWhitespace() {
            while (pos < input.length() && Character.isWhitespace(input.charAt(pos))) {
                pos++;
            }
        }

        private boolean peek(char ch) {
            return pos < input.length() && input.charAt(pos) == ch;
        }

        private void expect(char ch) {
            if (!peek(ch)) {
                throw new IllegalArgumentException("Expected '" + ch + "' at position " + pos);
            }
            pos++;
        }
    }
}
