package com.sibiya.c.service;

import com.sibiya.c.model.dto.LookupMenu;
import com.sibiya.c.model.dto.LookupMenuItem;
import com.sibiya.c.model.dto.MenuOptions;
import com.sibiya.c.model.dto.UserMenuItem;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class MenuService {
  public static final String COG_ICON = "pi pi-fw pi-cog";
  public static final String SIGN_IN_ICON = "pi pi-fw pi-sign-in";
  public static final String ROLE_INV = "ROLE_INV";
  public static final String ROLE_ADMIN = "ROLE_ADMIN";
  public static final String ROLE_SPVS = "ROLE_SPVS";

  public List<LookupMenu> getLookupMenus(List<String> userRoles) {

    if (!userRoles.contains(ROLE_ADMIN)) {
      return null;
    }
    List<LookupMenu> menus = new ArrayList<>();

    menus.add(
        new LookupMenu(
            "Geographic/Location",
            COG_ICON,
            Arrays.asList(
                new LookupMenuItem(
                    "Province",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/province")),
                new LookupMenuItem(
                    "District",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/district")),
                new LookupMenuItem(
                    "Region",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/region")),
                new LookupMenuItem(
                    "LocalMunName",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/local-mun-name")),
                new LookupMenuItem(
                    "DeptMunName",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/dept-mun-name")),
                new LookupMenuItem(
                    "SubPlace",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/sub-place")),
                new LookupMenuItem(
                    "TownCity",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/town-city")),
                new LookupMenuItem(
                    "TownshipVillage",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/township-village")),
                new LookupMenuItem(
                    "Ward",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/ward")),
                new LookupMenuItem(
                    "Suburb",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/suburb")))));

    menus.add(
        new LookupMenu(
            "Infrastructure/Property",
            COG_ICON,
            Arrays.asList(
                new LookupMenuItem(
                    "OwnerBuilding",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/owner-building")),
                new LookupMenuItem(
                    "OwnerLand",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/owner-land")),
                new LookupMenuItem(
                    "Circuit",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/circuit")),
                new LookupMenuItem(
                    "ExamCentre",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/exam-centre")))));

    menus.add(
        new LookupMenu(
            "People/Personal",
            COG_ICON,
            Arrays.asList(
                new LookupMenuItem(
                    "Addressee",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/addressee")),
                new LookupMenuItem(
                    "AddrInit",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/addr-init")),
                new LookupMenuItem(
                    "Gender",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/gender")),
                new LookupMenuItem(
                    "Title",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/title")))));

    menus.add(
        new LookupMenu(
            "Miscellaneous",
            COG_ICON,
            Arrays.asList(
                new LookupMenuItem(
                    "AppConfig",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/configs")),
                new LookupMenuItem(
                    "ExDept",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/ex-dept")),
                new LookupMenuItem(
                    "PhasePED",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/phase-ped")),
                new LookupMenuItem(
                    "Sector",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/sector")),
                new LookupMenuItem(
                    "Specialisation",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/specialisation")),
                new LookupMenuItem(
                    "TypeDoE",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/type-doe")),
                new LookupMenuItem(
                    "Reject Reason",
                    SIGN_IN_ICON,
                    Collections.singletonList("/dashboard/pages/lookups/reject-reason")))));

    return menus;
  }

  public List<UserMenuItem> getUserMenu(List<String> userRoles) {
    List<UserMenuItem> menu = new ArrayList<>();

    // Quick options
    List<UserMenuItem> quickOptions = new ArrayList<>();
    quickOptions.add(
        new UserMenuItem(
            "Dashboard", "pi pi-fw pi-home", Collections.singletonList("/dashboard"), null));
    quickOptions.add(
        new UserMenuItem(
            "My Profile",
            "pi pi-fw pi-user-edit",
            Collections.singletonList("/dashboard/pages/my-profile"),
            null));
    quickOptions.add(
        new UserMenuItem(
            "Add School",
            "pi pi-fw pi-building",
            Collections.singletonList("/dashboard/pages/add-school"),
            null));


    if (userRoles.contains(ROLE_INV)) {
      quickOptions.add(
          new UserMenuItem(
              "My Reported Schools",
              "pi pi-fw pi-volume-up",
              Collections.singletonList("/dashboard/pages/my-reported-schools"),
              null));
    }
    if (userRoles.contains(ROLE_INV)) {
      quickOptions.add(
          new UserMenuItem(
              "My Reported Incidents",
              "pi pi-fw pi-exclamation-triangle",
              Collections.singletonList("/dashboard/pages/my-incidents"),
              null));
    }

    menu.add(new UserMenuItem("Quick options", "pi pi-fw pi-home", null, quickOptions));

    // Configurations
    List<UserMenuItem> configItems = new ArrayList<>();

    if (userRoles.contains(ROLE_ADMIN)) {
      configItems.add(
          new UserMenuItem(
              "Lookups",
              "pi pi-fw pi-list",
              null,
              Arrays.asList(
                  new UserMenuItem(
                      "Geographic/Location",
                      COG_ICON,
                      null,
                      Arrays.asList(
                          new UserMenuItem(
                              "Province",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/province"),
                              null),
                          new UserMenuItem(
                              "District",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/district"),
                              null),
                          new UserMenuItem(
                              "Region",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/region"),
                              null),
                          new UserMenuItem(
                              "LocalMunName",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/local-mun-name"),
                              null),
                          new UserMenuItem(
                              "DeptMunName",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/dept-mun-name"),
                              null),
                          new UserMenuItem(
                              "SubPlace",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/sub-place"),
                              null),
                          new UserMenuItem(
                              "TownCity",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/town-city"),
                              null),
                          new UserMenuItem(
                              "TownshipVillage",
                              SIGN_IN_ICON,
                              Collections.singletonList(
                                  "/dashboard/pages/lookups/township-village"),
                              null),
                          new UserMenuItem(
                              "Ward",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/ward"),
                              null),
                          new UserMenuItem(
                              "Suburb",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/suburb"),
                              null))),
                  new UserMenuItem(
                      "Infrastructure/Property",
                      COG_ICON,
                      null,
                      Arrays.asList(
                          new UserMenuItem(
                              "OwnerBuilding",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/owner-building"),
                              null),
                          new UserMenuItem(
                              "OwnerLand",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/owner-land"),
                              null),
                          new UserMenuItem(
                              "Circuit",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/circuit"),
                              null),
                          new UserMenuItem(
                              "ExamCentre",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/exam-centre"),
                              null))),
                  new UserMenuItem(
                      "People/Personal",
                      COG_ICON,
                      null,
                      Arrays.asList(
                          new UserMenuItem(
                              "Addressee",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/addressee"),
                              null),
                          new UserMenuItem(
                              "AddrInit",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/addr-init"),
                              null),
                          new UserMenuItem(
                              "Gender",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/gender"),
                              null),
                          new UserMenuItem(
                              "Title",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/title"),
                              null))),
                  new UserMenuItem(
                      "Miscellaneous",
                      COG_ICON,
                      null,
                      Arrays.asList(
                          new UserMenuItem(
                              "AppConfig",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/configs"),
                              null),
                          new UserMenuItem(
                              "ExDept",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/ex-dept"),
                              null),
                          new UserMenuItem(
                              "PhasePED",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/phase-ped"),
                              null),
                          new UserMenuItem(
                              "Sector",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/sector"),
                              null),
                          new UserMenuItem(
                              "Specialisation",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/specialisation"),
                              null),
                          new UserMenuItem(
                              "TypeDoE",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/type-doe"),
                              null),
                          new UserMenuItem(
                              "Reject Reason",
                              SIGN_IN_ICON,
                              Collections.singletonList("/dashboard/pages/lookups/reject-reason"),
                              null))))));
    }

    if (userRoles.contains(ROLE_ADMIN)) {
      configItems.add(
          new UserMenuItem(
              "User Management",
              "pi pi-fw pi-users",
              Collections.singletonList("/dashboard/pages/user-management"),
              null));
    }

    if (userRoles.contains(ROLE_ADMIN)
        || userRoles.contains(ROLE_SPVS)
        || userRoles.contains(ROLE_INV)) {
      configItems.add(
          new UserMenuItem(
              "All Schools",
              "pi pi-fw pi-building",
              Collections.singletonList("/dashboard/pages/all-schools"),
              null));
      configItems.add(
          new UserMenuItem(
              "All Reported Schools",
              "pi pi-fw pi-volume-up",
              Collections.singletonList("/dashboard/pages/all-reported-schools"),
              null));
      // Incident reports are available only to administrators and investigators.
      if (userRoles.contains(ROLE_ADMIN) || userRoles.contains(ROLE_INV)) {
        configItems.add(
            new UserMenuItem(
                "All Reported Incidents",
                "pi pi-fw pi-exclamation-triangle",
                Collections.singletonList("/dashboard/pages/all-reported-incidents"),
                null));
      }
    }
    menu.add(new UserMenuItem("Configurations", COG_ICON, null, configItems));

    return menu;
  }

  public MenuOptions getMenuOptions(List<String> roles) {
    MenuOptions menuOptions = new MenuOptions();
    menuOptions.setLookupMenus(getLookupMenus(roles));
    menuOptions.setUserMenus(getUserMenu(roles));
    return menuOptions;
  }
}
