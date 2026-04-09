package com.sibiya.c.utils;

import static org.apache.commons.lang3.StringUtils.EMPTY;

import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.lang.reflect.Field;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.function.Function;
import javax.imageio.ImageIO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class CommonUtil {

    public static final SimpleDateFormat SDF = new SimpleDateFormat("dd/MM/yyyy");
    private static final Logger LOGGER = LoggerFactory.getLogger(CommonUtil.class);

    /**
     * Input: thisIsMyString Output:this Is My String
     */
    public static String spiltWordByUpperCase(String input) {
        String output = "";
        if (input != null && !input.isEmpty()) {
            String[] elements = input.split("(?=\\p{Upper})");
            if (elements.length > 0) {
                for (String word : elements) {
                    output += word + " ";
                }
            } else {
                output = input;
            }
        } else {
            output = input;
        }
        return output.trim();
    }

    public static String generateRandomText() {
        int leftLimit = 97; // letter 'a'
        int rightLimit = 122; // letter 'z'
        int targetStringLength = 10;
        Random random = new Random();
        StringBuilder buffer = new StringBuilder(targetStringLength);
        for (int i = 0; i < targetStringLength; i++) {
            int randomLimitedInt = leftLimit + (int) (random.nextFloat() * (rightLimit - leftLimit + 1));
            Random rand = new Random();
            int n = rand.nextInt(15) + 1;
            if (n > 10) {
                buffer.append(Character.toUpperCase((char) randomLimitedInt));
            } else {
                buffer.append((char) randomLimitedInt);
            }
        }
        String generatedString = buffer.toString();
        generatedString = generatedString.trim();
        LOGGER.info("Generated String: {}", generatedString);
        return generatedString;
    }

    public static String convertToTitleCase(String input) {
        if (input == null || input.isEmpty()) {
            return input;
        }

        String[] parts = input.split("\\s");
        StringBuilder formattedName = new StringBuilder();

        for (String part : parts) {
            if (!part.isEmpty()) {
                formattedName.append(Character.toUpperCase(part.charAt(0)))
                        .append(part.substring(1).toLowerCase())
                        .append(" ");
            }
        }

        return formattedName.toString().trim();
    }


    public static <T, R> R mapNullable(T value, Function<T, R> mapper) {
        return Optional.ofNullable(value)
                .map(mapper)
                .orElse((R) EMPTY);
    }

    public static <T> T createObjectFromMap(Map<String, String> map, Class<T> clazz)
            throws Exception {
        T object = clazz.newInstance();

        for (Map.Entry<String, String> entry : map.entrySet()) {
            String fieldName = entry.getKey();
            String value = String.valueOf(entry.getValue());

            Field field = clazz.getDeclaredField(fieldName);
            field.setAccessible(true);

            Class<?> fieldType = field.getType();
            Object fieldValue = null;

            if (fieldType == String.class) {
                fieldValue = value;
            } else if (fieldType == Integer.class && isValueNull(value)) {
                fieldValue = Integer.valueOf(value);
            } else if (fieldType == Double.class && isValueNull(value)) {
                fieldValue = Double.valueOf(value);
            } else if (fieldType == Boolean.class && isValueNull(value)) {
                fieldValue = Boolean.valueOf(value);
            } else if (fieldType == Byte.class) {
                fieldValue = Byte.valueOf(value);
            } else if (fieldType == Short.class && isValueNull(value)) {
                fieldValue = Short.valueOf(value);
            } else if (fieldType == Long.class && isValueNull(value)) {
                fieldValue = Long.valueOf(value);
            } else if (fieldType == Float.class && isValueNull(value)) {
                fieldValue = Float.valueOf(value);
            } else if (fieldType == Character.class) {
                fieldValue = value.charAt(0);
            }

            if (fieldValue != null) {
                field.set(object, fieldValue);
            }
        }

        return object;
    }

    public static String generatePassword() {

        int leftLimit = 97; // letter 'a'
        int rightLimit = 122; // letter 'z'
        int targetStringLength = 10;
        Random random = new Random();
        StringBuilder buffer = new StringBuilder(targetStringLength);
        for (int i = 0; i < targetStringLength; i++) {
            int randomLimitedInt = leftLimit + (int) (random.nextFloat() * (rightLimit - leftLimit + 1));
            Random rand = new Random();
            int n = rand.nextInt(15) + 1;
            if (n > 10) {
                buffer.append(Character.toUpperCase((char) randomLimitedInt));
            } else {
                buffer.append((char) randomLimitedInt);
            }
        }
        String generatedString = buffer.toString();
        generatedString = generatedString.trim();
        return generatedString;
    }

    public static Date addDaysToDate(Date start, int days) {
        Calendar cal = Calendar.getInstance();
        cal.setTime(start);
        cal.add(Calendar.DATE, days);
        return cal.getTime();
    }

    private static boolean isValueNull(String value) {
        return value != null && !value.equalsIgnoreCase("null");
    }

    public static String compressBase64ImageToThumbnail(String base64Image, int thumbWidth, int thumbHeight) throws IOException {
        // Decode base64 to bytes
        byte[] imageBytes = Base64.getDecoder().decode(base64Image);

        // Read bytes into BufferedImage
        InputStream is = new ByteArrayInputStream(imageBytes);
        BufferedImage originalImage = ImageIO.read(is);

        // Create thumbnail
        BufferedImage thumbnail = new BufferedImage(thumbWidth, thumbHeight, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = thumbnail.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        g.drawImage(originalImage, 0, 0, thumbWidth, thumbHeight, null);
        g.dispose();

        // Write thumbnail to byte array
        ByteArrayOutputStream os = new ByteArrayOutputStream();
        ImageIO.write(thumbnail, "jpg", os);

        // Encode thumbnail to base64
        return Base64.getEncoder().encodeToString(os.toByteArray());
    }
}
