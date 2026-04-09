class ReportedInstitution {
  int id;
  bool success;
  String createDate;
  String lastUpdateDate;
  String institutionName;
  String knownAs;
  String refNumber;
  String investigatorFeedback;
  String status;
  String additionalInfo;
  String errorMessage;

  ReportedInstitution(
      {required this.id,
      required this.success,
      required this.createDate,
      required this.lastUpdateDate,
      required this.institutionName,
      required this.knownAs,
      required this.refNumber,
      required this.investigatorFeedback,
      required this.status,
      required this.additionalInfo,
      required this.errorMessage});
}
