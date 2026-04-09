package com.sibiya.c.model.enums;

import com.sibiya.c.constants.AppConstants;

public enum NoFeeSchoolEnum {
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

  NoFeeSchoolEnum(String displayNameX) {
    displayName = displayNameX;
  }

  /**
   * Gets the id passport enum by value.
   *
   * @param value the value
   * @return the id passport enum by value
   */
  public static NoFeeSchoolEnum getIdPassportEnumByValue(int value) {
    for (NoFeeSchoolEnum status : NoFeeSchoolEnum.values()) {
      if (status.ordinal() == value) return status;
    }

    return null;
  }

  public static NoFeeSchoolEnum fromString(String enumValue) {
    for (NoFeeSchoolEnum v : values()) {
      if (v.displayName.equalsIgnoreCase(enumValue)) {
        return v;
      }
    }
    return null;
  }

  public String getFriendlyName() {
    return toString();
  }

  public Long getYesNoLookupId() {
    return id;
  }
}
