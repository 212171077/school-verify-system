package com.sibiya.c.security.jwt;

import com.sibiya.c.security.services.impl.UserDetailsImpl;
import io.jsonwebtoken.*;
import java.util.Date;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component
public class JwtUtils {
  private static final String ISSUER = "School Verify";

  @Value("${sibiya.c.app.jwtSecret}")
  private String jwtSecret;

  @Value("${sibiya.c.app.jwtExpirationMs}")
  private int jwtExpirationMs;

  public String generateJwtToken(Authentication authentication) {

    UserDetailsImpl userPrincipal = (UserDetailsImpl) authentication.getPrincipal();

    return Jwts.builder()
        .setSubject((userPrincipal.getUsername()))
        .setIssuer(ISSUER)
        .setAudience("USER_".concat(String.valueOf(userPrincipal.getId())))
        .claim("passwordChangeRequired", userPrincipal.isChangePassword())
        .setIssuedAt(new Date())
        .setExpiration(new Date((new Date()).getTime() + jwtExpirationMs))
        .signWith(SignatureAlgorithm.HS512, jwtSecret)
        .compact();
  }

  public Claims verifiedClaims(String token) {
    return Jwts.parser().setSigningKey(jwtSecret).requireIssuer(ISSUER)
        .parseClaimsJws(token).getBody();
  }
}
