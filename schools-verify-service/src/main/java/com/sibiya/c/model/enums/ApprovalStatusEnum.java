package com.sibiya.c.model.enums;

import lombok.Getter;

public enum ApprovalStatusEnum {
  APPROVED("APPROVED", "The institution has been officially accepted"),
  REJECTED("REJECTED", "The institution has been declined or not accepted"),
  PENDING_APPROVAL("PENDING", "The institution is awaiting review and approval"),
  ACTIVE("ACTIVE", "The institution is currently in an operational or usable state"),
  IN_ACTIVE("IN-ACTIVE", "The institution  is not currently in use or operational"),
  REGISTRATION_IN_PROGRESS("REGISTERING", "Registration process is currently ongoing"),
  UPDATE_IN_PROGRESS("UPDATING", "Update or modification process is currently underway"),
  PROVISIONAL_APPROVED(
      "PROV-APPROVED", "The institution application has been conditionally approved");

  private final String displayName;
  @Getter private final String description;

  ApprovalStatusEnum(String displayName, String description) {
    this.displayName = displayName;
    this.description = description;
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
    return displayName;
  }
}
