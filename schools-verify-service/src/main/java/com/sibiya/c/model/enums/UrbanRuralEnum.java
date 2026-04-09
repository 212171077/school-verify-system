package com.sibiya.c.model.enums;

public enum UrbanRuralEnum {
  URBAN("Urban"),
  RURAL("Rural");

  private final String displayName;

  UrbanRuralEnum(String displayNameX) {
    displayName = displayNameX;
  }

  public static UrbanRuralEnum fromString(String enumValue) {
    for (UrbanRuralEnum v : values()) {
      if (v.displayName.equalsIgnoreCase(enumValue)) {
        return v;
      }
    }
    return null;
  }

  @Override
  public String toString() {
    return displayName;
  }

  public String getFriendlyName() {
    return toString();
  }
}
