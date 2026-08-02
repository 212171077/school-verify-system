import 'dart:convert';
import 'dart:io';
import 'package:flutter_image_compress/flutter_image_compress.dart';
import 'package:http/http.dart' as http;
import 'package:schools_verify/model/welcome_data.dart';
import '../model/institution.dart';
import '../model/reported_institution.dart';
import 'dart:typed_data';


class SchoolsVerifyService {
  //static String hostName = "http://10.0.2.2:8084/api/schools-verify"; //Localhost
  static String hostName = "https://tertiaryverify.dedicated.co.za:8085/api/schools-verify";
  //static String hostName = "https://154.0.166.216:8084/api/schools-verify";

  static Future<List<Institution>> fetchAccreditedInstitutions() async {
    final response =
        await http.get(Uri.parse('$hostName/find_accredited_institutions'));
    if (response.statusCode == 200) {
      final data = jsonDecode(utf8.decode(response.bodyBytes));

      final List<Institution> institutions = [];

      for (var inst in data) {
        final institution = Institution(
          id: inst['id'],
          name: inst['name'] ?? '',
          dataYear: inst['dataYear'] ?? '',
          natEmis: inst['natEmis'] ?? '',
          instStatus: inst['instStatus'] ?? '',
          province: inst['province'] ?? '',
          sector: inst['sector'] ?? '',
          typeDoE: inst['typeDoE'] ?? '',
          phasePED: inst['phasePED'] ?? '',
          specialisation: inst['specialisation'] ?? '',
          ownerLand: inst['ownerLand'] ?? '',
          ownerBuilding: inst['ownerBuilding'] ?? '',
          exDept: inst['exDept'] ?? '',
          paypointNo: inst['paypointNo'] ?? '',
          componetNo: inst['componetNo'] ?? '',
          examNo: inst['examNo'] ?? '',
          examCentre: inst['examCentre'] ?? '',
          address: inst['address'] ?? '',
          gisLongitude: inst['gisLongitude'] ?? '',
          gisLatitude: inst['gisLatitude'] ?? '',
          postAddress: inst['postAddress'] ?? '',
          deptMunName: inst['deptMunName'] ?? '',
          localMunName: inst['localMunName'] ?? '',
          ward: inst['ward'] ?? '',
          subPlace: inst['subPlace'] ?? '',
          region: inst['region'] ?? '',
          district: inst['district'] ?? '',
          circuit: inst['circuit'] ?? '',
          addrInit: inst['addrInit'] ?? '',
          addreessee: inst['addreessee'],
          townshipVillage: inst['townshipVillage'] ?? '',
          townCity: inst['townCity'] ?? '',
          telNum: inst['telNum'] ?? '',
          section: inst['section'] ?? '',
          section21Funct: inst['section21Funct'] ?? '',
          quantile: inst['quantile'] ?? '',
          nodalArea: inst['nodalArea'] ?? '',
          registrationDate: inst['registrationDate'] ?? '',
          noFeeSchool: inst['noFeeSchool'] ?? '',
          allocation: inst['allocation'] ?? '',
          femorcationFrom: inst['femorcationFrom'] ?? '',
          femorcationTo: inst['femorcationTo'] ?? '',
          oldNATEMIS: inst['oldNATEMIS'] ?? '',
          newNATEMIS: inst['newNATEMIS'] ?? '',
          urbanRural: inst['urbanRural'] ?? '',
          learnersAndEducators: inst['learnersAndEducators'] ?? '',
          showApplyLink: false,
          applyLink: "",
          image: inst['image'] ?? '',
          statusDescription: inst['statusDescription'] ?? '',
        );

        institutions.add(institution);
      }

      return institutions;
    } else {
      throw Exception('Failed to load schools');
    }
  }

  static Future<List<Institution>> findAllInstitutions() async {
    final response =
        await http.get(Uri.parse('$hostName/find_all_institutions'));
    if (response.statusCode == 200) {
      final data = jsonDecode(utf8.decode(response.bodyBytes));

      final List<Institution> institutions = [];

      /*for (var inst in data) {
        final institution = Institution(
            id: inst['id'],
            name: inst['institutionName'],
            knownAs: '',
            cellNumber: inst['contactNumber'],
            email: '',
            accreditedNumber: inst['accreditationNumber'],
            addressList: [],
            image: inst['image'],
            accreditedStartDate: '',
            accreditedEndDate: '',
            applyLink: inst['applyLink'],
            showApplyLink: inst['prioritize'] == true &&
                inst['applyLink'] != null &&
                inst['applyLink'].isNotEmpty,
            status: inst['status'],
            statusDescription: inst['statusDescription'],
            prioritize: inst['prioritize']);
        institutions.add(institution);
      }*/

      return institutions;
    } else {
      throw Exception('Failed to load schools');
    }
  }

  static Future<bool> sendContactUsMessage({
    required String name,
    required String email,
    required String phone,
    required String message,
  }) async {
    final url = Uri.parse('$hostName/contact_us');
    final data = {
      'cellNumber': phone,
      'email': email,
      'fullName': name,
      'message': message
    };

    final response = await http.post(url,
        headers: {'Content-Type': 'application/json'}, body: json.encode(data));

    if (response.statusCode == 200) {
      return true;
    } else {
      return false;
    }
  }

  static Future<ReportedInstitution> findReportedInstitution(
      String refNumber) async {
    final response = await http
        .get(Uri.parse('$hostName/find_reported_institution/$refNumber'));

    if (response.statusCode == 200) {
      final data = jsonDecode(utf8.decode(response.bodyBytes));

      if (data['success']) {
        return ReportedInstitution(
            success: true,
            id: data['id'],
            createDate: data['createDate'],
            lastUpdateDate: data['lastUpdateDate'],
            institutionName: data['institutionName'],
            knownAs: data['knownAs'] ?? '',
            refNumber: data['refNumber'],
            investigatorFeedback: data['investigatorFeedback'],
            status: data['status'],
            additionalInfo: data['additionalInfo'],
            errorMessage: '');
      } else {
        return ReportedInstitution(
            success: false,
            id: 0,
            createDate: '',
            lastUpdateDate: '',
            institutionName: '',
            knownAs: '',
            refNumber: '',
            investigatorFeedback: '',
            status: '',
            additionalInfo: '',
            errorMessage: data['errorMessage']);
      }
    } else {
      throw Exception('Service unavailable');
    }
  }

  static Future<bool> reportBogusInstitution({
    required String userName,
    required String userSurname,
    required String userEmail,
    required String userCellNumber,
    required String instName,
    required String instKnownAs,
    required String instAddressLine1,
    required String instAddressLine2,
    required String instAddressLine3,
    required String cityName,
    required String instSuburb,
    required String instPostalCode,
    required String additionalInfo,
  }) async {
    final url = Uri.parse('$hostName/report_bogus_institution');
    final data = {
      'userName': userName,
      'userSurname': userSurname,
      'userEmail': userEmail,
      'userCellNumber': userCellNumber,
      'instName': instName,
      'instKnownAs': instKnownAs,
      'instAddressLine1': instAddressLine1,
      'instAddressLine2': instAddressLine2,
      'instAddressLine3': instAddressLine3,
      'cityName': cityName,
      'instSuburb': instSuburb,
      'instPostalCode': instPostalCode,
      'additionalInfo': additionalInfo
    };

    try {
      final response = await http.post(url,
          headers: {'Content-Type': 'application/json'},
          body: json.encode(data));

      if (response.statusCode == 200) {
        return true;
      } else {
        return false;
      }
    } catch (e) {
      print("An error occurred: $e");
      return false;
    }
  }

  static void saveStatistic(
      {required String title,
      required String description,
      required String sessionId}) async {
    final url = Uri.parse('$hostName/save_statistic');
    final data = {
      'title': title,
      'echoRef': sessionId,
      'description': description,
      'channel': 'MOBILE APP',
    };

    await http
        .post(url,
            headers: {'Content-Type': 'application/json'},
            body: json.encode(data))
        .then((response) {
      if (response.statusCode == 200) {
        // Request was successful.
        print('Statistic saved successfully.');
      } else {
        // Handle the error.
        print('Failed to save statistic: ${response.statusCode}');
      }
    }).catchError((error) {
      // Handle any exceptions.
      print('Error: $error');
    });
  }

  static Future<WelcomeData> getWelcomeData() async {
    try {
      final response = await http.get(Uri.parse('$hostName/get_welcome_data'));

      if (response.statusCode == 200) {
        final data = jsonDecode(utf8.decode(response.bodyBytes));

        if (data['success']) {
          return WelcomeData(
              dataPrivacyUrl: data['dataPrivacyUrl'], errorMessage: '');
        } else {
          return WelcomeData(
              dataPrivacyUrl: '', errorMessage: data['errorMessage']);
        }
      } else {
        throw Exception('Service unavailable');
      }
    } catch (e) {
      return WelcomeData(dataPrivacyUrl: '', errorMessage: e.toString());
    }
  }

  static Future<bool> reportIncident({
    required String reporterName,
    required String reporterSurname,
    required String reporterEmail,
    required String reporterCellNumber,
    required String incidentType,
    required String date,
    required String time,
    required String location,
    required bool isAnonymous,
    required String description,
    File? selectedImage
  }) async {
    final url = Uri.parse('$hostName/report_incident');
    String? base64Image;

    if (selectedImage != null) {
      final thumbBytes = await compressImageToThumbnail(selectedImage);
      base64Image= base64Encode(thumbBytes!);
    }

    final data = {
      'reporterName': reporterName,
      'reporterSurname': reporterSurname,
      'reporterEmail': reporterEmail,
      'reporterCellNumber': reporterCellNumber,
      'type': incidentType,
      'date': date,
      'time': time,
      'location': location,
      'description': description,
      'anonymous': isAnonymous,
      if (base64Image != null) 'image': base64Image,
    };

    try {
      final response = await http.post(url,
          headers: {'Content-Type': 'application/json'},
          body: json.encode(data));

      if (response.statusCode == 200) {
        return true;
      } else {
        return false;
      }
    } catch (e) {
      print("An error occurred: $e");
      return false;
    }
  }

  static Future<Uint8List?> compressImageToThumbnail(File file, {int width = 150, int height = 150}) async {
    return await FlutterImageCompress.compressWithFile(
      file.absolute.path,
      minWidth: width,
      minHeight: height,
      quality: 70,
      format: CompressFormat.jpeg,
    );
  }

}
