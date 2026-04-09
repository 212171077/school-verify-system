package com.sibiya.c.model.enums;

import lombok.Getter;

public enum ReportedInstitutionsStatus {
  SUBMITTED("Submitted", 1L),
  UNDER_INVESTIGATION("Under Investigation", 2L),
  INVESTIGATION_PENDING("Investigation Pending", 3L),
  CLOSED("Closed", 4L);

  private final String displayName;
  @Getter private final Long statusId;

  ReportedInstitutionsStatus(String displayNameX, Long statusId) {
    displayName = displayNameX;
    this.statusId = statusId;
  }

  public static ReportedInstitutionsStatus fromString(String displayName) {
    for (ReportedInstitutionsStatus status : values()) {
      if (status.displayName.equalsIgnoreCase(displayName)
          || status.name().equalsIgnoreCase(displayName)) {
        return status;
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
