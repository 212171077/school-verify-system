package com.sibiya.c.constants;

import java.io.Serializable;
import java.text.SimpleDateFormat;
import java.util.Locale;
import org.apache.commons.logging.Log;
import org.apache.commons.logging.LogFactory;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AppConstants implements Serializable {

  public static final SimpleDateFormat SDF = new SimpleDateFormat("yyyy-MM-dd", Locale.ENGLISH);
  public static final String FROM_EMAIL = "info@gautengschool.co.za";
  public static final String ERROR_LOG = "ERROR: ";
  public static final String DEFAULT_RECIPIENT_EMAIL = "venussibiya@gmail.com";
  public static final Long YES_ID = 1L;
  public static final Long NO_ID = 2L;

  protected static final Log logger = LogFactory.getLog(AppConstants.class);
  private static final long serialVersionUID = 1L;
}
