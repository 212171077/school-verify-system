package com.sibiya.c.model.enums;

import lombok.Getter;

@Getter
public enum InstStatusEnum {
  OPEN(
      "OPEN",
      "The school is currently operational, actively conducting classes, and admitting students."),
  CLOSED("CLOSED", "The school has temporarily or permanently ceased its operations.");

  private final String displayName;
  private final String statusDescription;

  InstStatusEnum(String displayName, String statusDescription) {
    this.displayName = displayName;
    this.statusDescription = statusDescription;
  }

  public static InstStatusEnum fromString(String displayName) {
    for (InstStatusEnum status : InstStatusEnum.values()) {
      if (status.displayName.equalsIgnoreCase(displayName)) {
        return status;
      }
    }
    throw new IllegalArgumentException("No enum constant with displayName: " + displayName);
  }
}
