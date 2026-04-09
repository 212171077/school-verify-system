package com.sibiya.c.model.dto;

import java.util.List;
import lombok.Data;
import org.springframework.core.io.FileSystemResource;

@Data
public class Mail {
  private Integer id;
  private String from;
  private String[] to;
  private String[] cc;
  private String subject;
  private String content;
  private List<FileSystemResource> attachments;

  public Mail() {
    content = "text/plain";
  }
}
