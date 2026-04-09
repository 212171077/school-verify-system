
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:url_launcher/url_launcher_string.dart';
import '../model/institution.dart';
import '../service/schools_verify_service.dart';
import 'common.dart';

class InstitutionDetailsPage extends StatefulWidget {
  const InstitutionDetailsPage({super.key});

  @override
  State<InstitutionDetailsPage> createState() => _InstitutionDetailsPageState();
}

class _InstitutionDetailsPageState extends State<InstitutionDetailsPage> {
  Institution? institution;

  @override
  void initState() {
    super.initState();
  }

  @override
  Widget build(BuildContext context) {
    final sessionProvider = Provider.of<SessionProvider>(context);
    institution = ModalRoute.of(context)!.settings.arguments as Institution;
    String status = institution!.instStatus;
    Color statusColor =
        (status.toLowerCase() == 'open') ? Colors.green : Colors.amber;

    String statusDescription = institution!.statusDescription;

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: Common.buildAppBar(context),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Stack(
              children: [
                Card(
                  margin: const EdgeInsets.fromLTRB(0, 0, 0, 8),
                  elevation: 4,
                  shadowColor: Colors.black,
                  shape: const RoundedRectangleBorder(
                    borderRadius: BorderRadius.only(
                      bottomLeft: Radius.circular(50),
                      bottomRight: Radius.circular(50),
                    ),
                    side: BorderSide(
                      color: Common.primaryColor,
                      width: 1.0,
                    ),
                  ),
                  child: Hero(
                    tag: institution!.id,
                    child: ClipRRect(
                      borderRadius: const BorderRadius.only(
                        bottomLeft: Radius.circular(50.0),
                        bottomRight: Radius.circular(50.0),
                      ),
                      child: Stack(
                        children: [
                          SizedBox(
                            height: 140,
                            width: double.infinity,
                            child: Stack(
                              children: [
                                Container(
                                  width: double.infinity,
                                  height: 140,
                                  color: Common
                                      .primaryColor, // Adjust the opacity as needed
                                ),
                              ],
                            ),
                          ),
                          Positioned(
                            bottom: 0,
                            left: 0,
                            right: 0,
                            child: Container(
                              padding: const EdgeInsets.all(16.0),
                              decoration: const BoxDecoration(
                                gradient: LinearGradient(
                                  begin: Alignment.topCenter,
                                  end: Alignment.bottomCenter,
                                  colors: [
                                    Common.primaryColor,
                                    // Transparent at the top
                                    Common.primaryColor
                                    // Your color with some opacity
                                  ],
                                ),
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.center,
                                children: [
                                  Text(
                                    institution!.name,
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 24.0,
                                      fontWeight: FontWeight.bold,
                                      fontFamily: 'DefaultFont',
                                    ),
                                    textAlign: TextAlign.center,
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8.0),
            SizedBox(
              height: 5000,
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 5),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Card(
                          elevation: 2,
                          child: ListTile(
                            title: const Text('School Details'),
                            subtitle: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                ListTile(
                                  title: const Text(
                                    'Status',
                                   style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Row(
                                    children: [
                                      Center(
                                        child: Row(
                                          mainAxisAlignment:
                                              MainAxisAlignment.center,
                                          children: <Widget>[
                                            Chip(
                                              backgroundColor: statusColor,
                                              label: Row(
                                                children: [
                                                  Text(
                                                    status,
                                                    style: const TextStyle(
                                                      color: Colors.white,
                                                      fontSize: 8.0,
                                                    ),
                                                  ),
                                                ],
                                              ),
                                              padding: const EdgeInsets
                                                  .symmetric(
                                                  horizontal: 2.0,
                                                  vertical:
                                                      1.0), // Adjust the padding
                                            ),
                                            const SizedBox(
                                              width: 25,
                                            ),
                                            IconButton(
                                              icon: const Icon(Icons.info),
                                              onPressed: () {
                                                SchoolsVerifyService.saveStatistic(
                                                    title:
                                                        'School Details',
                                                    description:
                                                        'Status Description Dialog, Info Button Clicked',
                                                    sessionId: sessionProvider
                                                        .sessionId);
                                                showDialog(
                                                  context: context,
                                                  builder: (context) => Dialog(
                                                    shape:
                                                        RoundedRectangleBorder(
                                                      borderRadius:
                                                          BorderRadius.circular(
                                                              12.0),
                                                    ),
                                                    child: Container(
                                                      padding:
                                                          const EdgeInsets.all(
                                                              16.0),
                                                      child: Column(
                                                        mainAxisSize:
                                                            MainAxisSize.min,
                                                        children: [
                                                          const Text(
                                                            "Status description",
                                                            style: TextStyle(
                                                              fontSize: 20.0,
                                                              fontWeight:
                                                                  FontWeight
                                                                      .bold,
                                                              fontFamily:
                                                                  "DefaultFont",
                                                              color: Common
                                                                  .primaryColor,
                                                            ),
                                                          ),
                                                          const SizedBox(
                                                              height: 12.0),
                                                          Text(
                                                            statusDescription,
                                                            style:
                                                                const TextStyle(
                                                              fontSize: 16.0,
                                                              fontFamily:
                                                                  "DefaultFont",
                                                              color:
                                                                  Colors.black,
                                                            ),
                                                            textAlign: TextAlign
                                                                .center,
                                                          ),
                                                          const SizedBox(
                                                              height: 12.0),
                                                          OutlinedButton(
                                                            onPressed: () {
                                                              SchoolsVerifyService.saveStatistic(
                                                                  title:
                                                                      'School Details',
                                                                  description:
                                                                      'Status Description Dialog, Ok Button Clicked',
                                                                  sessionId:
                                                                      sessionProvider
                                                                          .sessionId);
                                                              Navigator.pop(
                                                                  context);
                                                            },
                                                            style:
                                                                OutlinedButton
                                                                    .styleFrom(
                                                              side: const BorderSide(
                                                                  color: Common
                                                                      .primaryColor),
                                                              shape:
                                                                  RoundedRectangleBorder(
                                                                borderRadius:
                                                                    BorderRadius
                                                                        .circular(
                                                                            20.0),
                                                              ),
                                                            ),
                                                            child: const Text(
                                                              'OK',
                                                              style: TextStyle(
                                                                color: Common
                                                                    .primaryColor,
                                                                fontFamily:
                                                                    "DefaultFont",
                                                              ),
                                                            ),
                                                          ),
                                                        ],
                                                      ),
                                                    ),
                                                  ),
                                                );
                                              },
                                              tooltip: 'Status Info',
                                            ),
                                          ],
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Official School Name',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.name),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Province',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.province)
                                  ,
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Sector',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.sector),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Type DoE',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.typeDoE),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Phase PED',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.phasePED),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Specialisation',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.specialisation),
                                ),
                                /*const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Owner Land',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.ownerLand),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Owner Building',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.ownerBuilding),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Ex Dept',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.exDept),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Component',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.componetNo),
                                ),*/
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Exam Centre',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.examCentre),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Exam Number',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.examNo),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Department Municipality Name',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.deptMunName),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Local Municipality Name',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.localMunName),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Ward Number',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.ward),
                                ),/*
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Sub Place',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.subPlace),
                                ),*/
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Region',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.region),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'District',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.district),
                                ),/*
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Circuit',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.circuit),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Addressee',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.addreessee),
                                ),*/
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Township Village',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.townshipVillage),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Town/City:',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.townCity),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Telephone Number',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.telNum),
                                ),/*
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Section:',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.section),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Section Function',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.section21Funct),
                                ),
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'Registration Date',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.registrationDate),
                                ),*/
                                const Divider(
                                    height: 1, color: Common.dividerGreyColor),
                                ListTile(
                                  title: const Text(
                                    'No Fee School',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.noFeeSchool),
                                ),
                                ListTile(
                                  title: const Text(
                                    'Urban/Rural',
                                    style: TextStyle(
                                        fontSize: 14.0,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: "DefaultFont"),
                                  ),
                                  subtitle: Text(institution!.urbanRural),
                                ),
                                Visibility(
                                  visible: institution!.showApplyLink,
                                  child: const Divider(
                                      height: 1,
                                      color: Common.dividerGreyColor),
                                ),
                                Visibility(
                                  visible: institution!.showApplyLink,
                                  child: GestureDetector(
                                    onTap: () async {
                                      String applyNowUrl =
                                          institution!.applyLink;
                                      if (await canLaunchUrlString(
                                          applyNowUrl)) {
                                        await launchUrlString(applyNowUrl);
                                      } else {
                                        // ignore: use_build_context_synchronously
                                        showDialog(
                                          context: context,
                                          builder: (context) => Dialog(
                                            shape: RoundedRectangleBorder(
                                              borderRadius:
                                                  BorderRadius.circular(12.0),
                                            ),
                                            child: Container(
                                              padding:
                                                  const EdgeInsets.all(16.0),
                                              child: Column(
                                                mainAxisSize: MainAxisSize.min,
                                                children: [
                                                  const Text(
                                                    "Error",
                                                    style: TextStyle(
                                                      fontSize: 20.0,
                                                      fontWeight:
                                                          FontWeight.bold,
                                                      fontFamily: "DefaultFont",
                                                      color:
                                                          Common.primaryColor,
                                                    ),
                                                  ),
                                                  const SizedBox(height: 12.0),
                                                  const Text(
                                                    "Failed to open the link.",
                                                    style: TextStyle(
                                                      fontSize: 16.0,
                                                      fontFamily: "DefaultFont",
                                                      color: Colors.black,
                                                    ),
                                                    textAlign: TextAlign.center,
                                                  ),
                                                  const SizedBox(height: 12.0),
                                                  OutlinedButton(
                                                    onPressed: () {
                                                      Navigator.pop(context);
                                                    },
                                                    style: OutlinedButton
                                                        .styleFrom(
                                                      side: const BorderSide(
                                                          color: Common
                                                              .primaryColor),
                                                      shape:
                                                          RoundedRectangleBorder(
                                                        borderRadius:
                                                            BorderRadius
                                                                .circular(20.0),
                                                      ),
                                                    ),
                                                    child: const Text(
                                                      'OK',
                                                      style: TextStyle(
                                                        color:
                                                            Common.primaryColor,
                                                        fontFamily:
                                                            "DefaultFont",
                                                      ),
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ),
                                          ),
                                        );
                                      }
                                    },
                                    child: const ListTile(
                                      title: Text(
                                        'Apply Now',
                                        style: TextStyle(
                                          fontSize: 14.0,
                                          color: Colors.blue,
                                        ),
                                      ),
                                      leading: Icon(Icons.link_outlined),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                    Card(
                      elevation: 2,
                      child: ListTile(
                        title: const Text('Address Details'),
                        subtitle: ListTile(
                          contentPadding: const EdgeInsets.only(
                            left: 14,
                            right: 0,
                            top: 0,
                            bottom: 0,
                          ),
                          leading: const Padding(
                            padding: EdgeInsets.only(
                              left: 0,
                            ),
                            child: Icon(
                              Icons.pin_drop_outlined,
                              size: 30,
                              color: Colors.black,
                            ),
                          ),
                          title: Text(
                            institution!.address,
                            style: const TextStyle(
                              fontSize: 14,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
