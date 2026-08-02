class TopAchieverModel {
  int rank;
  String learnerName;
  String school;
  String district;
  String? achievement;
  String? image;
  int? distinctions;
  String? award;
  String? location;
  String? recognition;

  TopAchieverModel({
    required this.rank,
    required this.learnerName,
    required this.school,
    required this.district,
    this.achievement,
    this.image,
    this.distinctions,
    this.award,
    this.location,
    this.recognition,
  });
}

class MinisterialAwardModel {
  String learnerName;
  String school;
  String location;
  String award;
  String recognition;
  String? image;

  MinisterialAwardModel({
    required this.learnerName,
    required this.school,
    required this.location,
    required this.award,
    required this.recognition,
    this.image,
  });
}

class NotedAchieverModel {
  String learnerName;
  String school;
  int distinctions;
  String? image;

  NotedAchieverModel({
    required this.learnerName,
    required this.school,
    required this.distinctions,
    this.image,
  });
}

class TopAchieversDataModel {
  List<TopAchieverModel> topThree;
  List<MinisterialAwardModel> ministerialAwards;
  List<NotedAchieverModel> notedAchievers;
  String academicYear;

  TopAchieversDataModel({
    required this.topThree,
    required this.ministerialAwards,
    required this.notedAchievers,
    required this.academicYear,
  });

  // Factory constructor for JSON deserialization (if needed later)
  factory TopAchieversDataModel.fromJson(Map<String, dynamic> json) {
    return TopAchieversDataModel(
      topThree: (json['topThree'] as List?)?.map((e) => TopAchieverModel(
        rank: e['rank'] ?? 0,
        learnerName: e['learnerName'] ?? '',
        school: e['school'] ?? '',
        district: e['district'] ?? '',
        achievement: e['achievement'],
        image: e['image'],
      )).toList() ?? [],
      ministerialAwards: (json['ministerialAwards'] as List?)?.map((e) => MinisterialAwardModel(
        learnerName: e['learnerName'] ?? '',
        school: e['school'] ?? '',
        location: e['location'] ?? '',
        award: e['award'] ?? '',
        recognition: e['recognition'] ?? '',
        image: e['image'],
      )).toList() ?? [],
      notedAchievers: (json['notedAchievers'] as List?)?.map((e) => NotedAchieverModel(
        learnerName: e['learnerName'] ?? '',
        school: e['school'] ?? '',
        distinctions: e['distinctions'] ?? 0,
        image: e['image'],
      )).toList() ?? [],
      academicYear: json['academicYear'] ?? '2025',
    );
  }
}
