package com.sibiya.c.exeption;

public class MailSenderException extends Exception {
  public MailSenderException(String errorMessage) {
    super(errorMessage);
  }
}
