package com.sibiya.c.model.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.core.io.FileSystemResource;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MenuOptions {
  private List<LookupMenu> lookupMenus;
  private List<UserMenuItem>  userMenus;
}
