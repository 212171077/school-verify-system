package com.sibiya.c.model.enums;

import com.sibiya.c.constants.AppConstants;

/** The Enum WspTypeEnum. */
public enum YesNoEnum {
  YES("Yes") {
    @Override
    public Long getYesNoLookupId() {
      return AppConstants.YES_ID;
    }
  },

  NO("No") {
    @Override
    public Long getYesNoLookupId() {
      return AppConstants.NO_ID;
    }
  };

  /** The display name. */
  private final String displayName;

  private Long id;

  /**
   * Instantiates a new wsp type enum.
   *
   * @param displayNameX the display name X
   */
  YesNoEnum(String displayNameX) {
    displayName = displayNameX;
  }

  /**
   * Gets the id passport enum by value.
   *
   * @param value the value
   * @return the id passport enum by value
   */
  public static YesNoEnum getIdPassportEnumByValue(int value) {
    for (YesNoEnum status : YesNoEnum.values()) {
      if (status.ordinal() == value) return status;
    }

    return null;
  }

  public static YesNoEnum fromString(String enumValue) {
    for (YesNoEnum v : values()) {
      if (v.displayName.equalsIgnoreCase(enumValue)) {
        return v;
      }
    }
    return null;
  }

  /**
   * Gets the friendly name.
   *
   * @return the friendly name
   */
  public String getFriendlyName() {
    return toString();
  }

  /**
   * Gets the registration name.
   *
   * @return the registration name
   */
  public Long getYesNoLookupId() {
    return id;
  }
}
