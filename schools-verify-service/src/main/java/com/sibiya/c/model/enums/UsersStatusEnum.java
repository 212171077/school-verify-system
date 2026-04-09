package com.sibiya.c.model.enums;

public enum UsersStatusEnum {
  ACTIVE("Active"),
  IN_ACTIVE("In-Active"),
  EMAIL_NOT_CONFIRMED("Email not confirmed");

  private final String displayName;

  UsersStatusEnum(String displayNameX) {
    displayName = displayNameX;
  }

  public static UsersStatusEnum fromString(String enumValue) {
    for (UsersStatusEnum v : values()) {
      if (v.displayName.equalsIgnoreCase(enumValue)) {
        return v;
      }
    }
    return null;
  }

  /*
   * (non-Javadoc)
   *
   * @see java.lang.Enum#toString()
   */
  @Override
  public String toString() {
    return displayName;
  }

  public String getFriendlyName() {
    return toString();
  }
}
