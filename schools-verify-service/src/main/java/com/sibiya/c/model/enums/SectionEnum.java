package com.sibiya.c.model.enums;

import com.sibiya.c.constants.AppConstants;

public enum SectionEnum {
  SECTION_21("21") {
    @Override
    public Long getYesNoLookupId() {
      return AppConstants.YES_ID;
    }
  },

  SECTION_22("22") {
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
  SectionEnum(String displayNameX) {
    displayName = displayNameX;
  }

  /**
   * Gets the id passport enum by value.
   *
   * @param value the value
   * @return the id passport enum by value
   */
  public static SectionEnum getIdPassportEnumByValue(int value) {
    for (SectionEnum status : SectionEnum.values()) {
      if (status.ordinal() == value) return status;
    }

    return null;
  }

  public static SectionEnum fromString(String enumValue) {
    if (enumValue.equalsIgnoreCase("YES")) {
      enumValue = "21";
    }
    for (SectionEnum v : values()) {
      if (v.displayName.equalsIgnoreCase(enumValue) || v.name().equalsIgnoreCase(enumValue)) {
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
