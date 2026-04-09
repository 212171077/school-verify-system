package com.sibiya.c.model.dto;

import javax.persistence.Column;
import javax.persistence.Lob;
import javax.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProfileImgRequest {

  @NotNull private Long userId;

  @Lob
  @NotNull
  @Column(name = "image", columnDefinition = "TEXT")
  private String image;
}
