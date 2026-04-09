import 'package:flutter/material.dart';
import 'package:schools_verify/pages/success_bottom_sheet.dart';
import '../service/schools_verify_service.dart';
import 'common.dart';
import 'dart:io';
import 'package:image_picker/image_picker.dart';
import 'package:permission_handler/permission_handler.dart';

import 'failure_bottom_sheet.dart';


class ReportIncidentPage extends StatefulWidget {
  const ReportIncidentPage({super.key});

  @override
  _ReportIncidentPageState createState() => _ReportIncidentPageState();
}

class _ReportIncidentPageState extends State<ReportIncidentPage> {
  final _formKey = GlobalKey<FormState>();
  late TextEditingController _nameController;
  late TextEditingController _surnameController;
  late TextEditingController _emailController;
  late TextEditingController _phoneController;
  late TextEditingController _locationController;
  late TextEditingController _descriptionController;
  int _currentPageIndex = 0;
  bool _isAnonymous = false;
  String? _incidentType;
  DateTime? _incidentDate;
  TimeOfDay? _incidentTime;
  File? _selectedImage;
  final ImagePicker _picker = ImagePicker();


  final List<String> _incidentTypes = [
    'Theft',
    'Bullying',
    'Vandalism',
    'Physical Altercation',
    'Harassment',
    'Discrimination',
    'Substance Abuse',
    'Cheating/Academic Dishonesty',
    'Damage to Property',
    'Threats/Violence',
    'Mental Health Concerns',
    'Other',
  ];


  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController();
    _surnameController = TextEditingController();
    _emailController = TextEditingController();
    _phoneController = TextEditingController();
    _locationController = TextEditingController();
    _descriptionController = TextEditingController();
    _checkPermissions();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _surnameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _locationController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }

  Future<void> _pickImage() async {
    final XFile? image = await _picker.pickImage(
      source: ImageSource.gallery,
      imageQuality: 80,
    );
    if (image != null) {
      setState(() {
        _selectedImage = File(image.path);
      });
    }
  }

  Future<void> _checkPermissions() async {
    await [
      Permission.camera,
      Permission.photos,
      Permission.storage,
    ].request();
  }

  Future<void> _takePhoto() async {
    final XFile? photo = await _picker.pickImage(
      source: ImageSource.camera,
      imageQuality: 80,
    );
    if (photo != null) {
      setState(() {
        _selectedImage = File(photo.path);
      });
    }
  }


  Future<void> _submitForm(BuildContext context) async {
    if (_formKey.currentState!.validate()) {


      bool isSent = await SchoolsVerifyService.reportIncident(
          reporterName: _nameController.text,
          reporterSurname: _surnameController.text,
          reporterEmail: _emailController.text,
          reporterCellNumber: _phoneController.text,
          incidentType: _incidentType ?? '',
          date:  _incidentDate?.toIso8601String()  ?? '',
          time: _incidentTime!.toString(),
          location: _locationController.text,
          isAnonymous: _isAnonymous,
          description: _descriptionController.text,
          selectedImage: _selectedImage);

      if (isSent) {
        showModalBottomSheet(
          context: context,
          builder: (BuildContext context) {
            return const SuccessBottomSheet(
              title: "Incident Reported",
              message: "Thank you for reporting the incident. "
                  "We appreciate your efforts in helping us maintain a safe and supportive environment. "
                  "An acknowledgement email will be sent to you shortly with further information regarding your report.",
              navTo: "home",
              eventTitle: 'Incident Report',
              eventDesc:
              "Success Bottom Sheet, Close Button Clicked On Incident Report Page",
            );
          },
        );
      } else {
        showModalBottomSheet(
          context: context,
          builder: (BuildContext context) {
            return const FailureBottomSheet(
              title: "Service Unavailable",
              message: "We apologize for the inconvenience, but we are unable to submit your incident report at this time. "
                  "Please try again later or contact our support team for assistance.",
              navTo: "home",
              eventTitle: 'Incident Report',
              eventDesc:
              "Failure Bottom Sheet, Close Button Clicked On Incident Report Page",
            );
          },
        );
      }


    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: Common.buildAppBar(context),
      body: SingleChildScrollView(
        child: Column(
          children: [
            Common.buildHomeCard(
              "Report an Incident",
              "We value your input in maintaining safety and transparency.",
              "assets/images/report.jpg",
            ),
            Container(
              padding: const EdgeInsets.all(16.0),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (_currentPageIndex == 0) ...[
                      const Text(
                        'Personal Details',
                        style: TextStyle(
                          fontSize: 25.0,
                          fontWeight: FontWeight.bold,
                          fontFamily: "DefaultFont",
                          color: Common.primaryColor,
                        ),
                      ),
                      const SizedBox(height: 15.0),
                      Theme(
                        data: Theme.of(context).copyWith(
                          unselectedWidgetColor: Colors.grey[500], // Border color for unchecked box
                          checkboxTheme: CheckboxThemeData(
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(6),
                            ),
                            side: BorderSide(color:  Common.primaryColor, width: 2),
                            splashRadius: 24,
                            visualDensity: VisualDensity.compact,
                          ),
                        ),
                        child: ListTileTheme(
                          contentPadding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 4.0),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12.0),
                          ),
                          tileColor: Colors.grey[100],
                          child: CheckboxListTile(
                            title: Text(
                              "Report anonymously",
                              style: TextStyle(
                                fontWeight: FontWeight.w600,
                                fontSize: 16.0,
                                color: Common.primaryColor,
                              ),
                            ),
                            value: _isAnonymous,
                            activeColor: Common.primaryColor,
                            checkColor: Colors.white,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(8.0),
                            ),
                            onChanged: (value) {
                              setState(() {
                                _isAnonymous = value!;
                              });
                            },
                          ),
                        ),
                      ),

                      if (_isAnonymous) ...[
                        const SizedBox(height: 20),
                        TextFormField(
                          controller: _emailController,
                          decoration: Common.buildInputDecoration(
                            'Email Address',
                            'Enter your email address',
                          ),
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return 'Please enter your email address';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 10),
                        const Text(
                          "Please note: The email address you provide will be used solely for the purpose of sending you a reference number associated with your report. It will not be stored, retained, or shared with any third parties.",
                          style: TextStyle(
                            fontSize: 12,
                            fontStyle: FontStyle.italic,
                            color: Colors.black54,
                          ),
                        ),
                      ],


                      if (!_isAnonymous) ...[
                        const SizedBox(height: 20),
                        TextFormField(
                          controller: _nameController,
                          decoration: Common.buildInputDecoration(
                            'Name',
                            'Enter your name',
                          ),
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return 'Please enter your name';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 20),
                        TextFormField(
                          controller: _surnameController,
                          decoration: Common.buildInputDecoration(
                            'Surname',
                            'Enter your surname',
                          ),
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return 'Please enter your surname';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 20),
                        TextFormField(
                          controller: _emailController,
                          decoration: Common.buildInputDecoration(
                            'Email Address',
                            'Enter your email address',
                          ),
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return 'Please enter your email address';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 20),
                        TextFormField(
                          controller: _phoneController,
                          decoration: Common.buildInputDecoration(
                            'Phone Number',
                            'Enter your phone number',
                          ),
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return 'Please enter your phone number';
                            }
                            return null;
                          },
                        ),
                      ],
                    ],
                    if (_currentPageIndex == 1) ...[
                      const Text(
                        'Incident Details',
                        style: TextStyle(
                          fontSize: 25.0,
                          fontWeight: FontWeight.bold,
                          fontFamily: "DefaultFont",
                          color: Common.primaryColor,
                        ),
                      ),
                      const SizedBox(height: 15.0),
                      DropdownButtonFormField<String>(
                        decoration: Common.buildInputDecoration(
                          'Incident Type',
                          'Select the type of incident',
                        ),
                        value: _incidentType,
                        items: _incidentTypes
                            .map((type) => DropdownMenuItem(
                          value: type,
                          child: Text(type),
                        ))
                            .toList(),
                        onChanged: (value) {
                          setState(() {
                            _incidentType = value;
                          });
                        },
                        validator: (value) {
                          if (value == null || value.isEmpty) {
                            return 'Please select an incident type';
                          }
                          return null;
                        },
                      ),
                      const SizedBox(height: 20),
                      TextFormField(
                        readOnly: true,
                        decoration: Common.buildInputDecoration(
                          'Date and Time of Incident',
                          _incidentDate == null
                              ? 'Select the date and time of the incident'
                              : '${_incidentDate!.toLocal().toString().split(' ')[0]} ${_incidentTime != null ? _incidentTime!.format(context) : ''}',
                        ),
                        onTap: () async {
                          // Select the date first
                          DateTime? pickedDate = await showDatePicker(
                            context: context,
                            initialDate: DateTime.now(),
                            firstDate: DateTime(2000),
                            lastDate: DateTime.now(),
                          );
                          if (pickedDate != null) {
                            setState(() {
                              _incidentDate = pickedDate;
                            });

                            // Select the time after the date is selected
                            TimeOfDay? pickedTime = await showTimePicker(
                              context: context,
                              initialTime: TimeOfDay.now(),
                            );
                            if (pickedTime != null) {
                              setState(() {
                                _incidentTime = pickedTime;
                                // Combine the date and time
                                _incidentDate = DateTime(
                                  _incidentDate!.year,
                                  _incidentDate!.month,
                                  _incidentDate!.day,
                                  _incidentTime!.hour,
                                  _incidentTime!.minute,
                                );
                              });
                            }
                          }
                        },
                        validator: (value) {
                          if (_incidentDate == null) {
                            return 'Please select the date and time of the incident';
                          }
                          return null;
                        },
                      ),

                      const SizedBox(height: 20),
                      TextFormField(
                        controller: _locationController,
                        decoration: Common.buildInputDecoration(
                          'Location of the Incident/Name of school',
                          'Enter the location of the incident',
                        ),
                        validator: (value) {
                          if (value == null || value.isEmpty) {
                            return 'Please enter the location of the incident';
                          }
                          return null;
                        },
                      ),
                      const SizedBox(height: 20),
                      TextFormField(
                        controller: _descriptionController,
                        decoration: Common.buildInputDecoration(
                          'Incident Description',
                          'Describe the incident',
                        ),
                        maxLines: 4,
                        validator: (value) {
                          if (value == null || value.isEmpty) {
                            return 'Please describe the incident';
                          }
                          return null;
                        },
                      ),
                      const SizedBox(height: 20),
                      Text(
                        'Upload Image (Optional)',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: Common.primaryColor,
                        ),
                      ),
                      const SizedBox(height: 10),
                      Row(
                        children: [
                          if (_selectedImage != null)
                            ClipRRect(
                              borderRadius: BorderRadius.circular(8.0),
                              child: Image.file(
                                _selectedImage!,
                                width: 80,
                                height: 80,
                                fit: BoxFit.cover,
                              ),
                            )
                          else
                            Container(
                              width: 80,
                              height: 80,
                              decoration: BoxDecoration(
                                border: Border.all(color: Colors.grey),
                                borderRadius: BorderRadius.circular(8.0),
                              ),
                              child: const Icon(Icons.image, size: 40, color: Colors.grey),
                            ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Padding(
                              padding: const EdgeInsets.symmetric(vertical: 12.0),
                              child: OutlinedButton.icon(
                                style: OutlinedButton.styleFrom(
                                  foregroundColor: Common.primaryColor,
                                  side: BorderSide(color: Common.primaryColor, width: 2),
                                  elevation: 0,
                                  padding: const EdgeInsets.symmetric(vertical: 16.0, horizontal: 12.0),
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(12.0),
                                  ),
                                  textStyle: const TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                onPressed: () {
                                  showModalBottomSheet(
                                    context: context,
                                    backgroundColor: Colors.white,
                                    shape: const RoundedRectangleBorder(
                                      borderRadius: BorderRadius.vertical(top: Radius.circular(25.0)),
                                    ),
                                    builder: (BuildContext context) {
                                      return SafeArea(
                                        child: Column(
                                          mainAxisSize: MainAxisSize.min,
                                          children: [
                                            const SizedBox(height: 16),
                                            Container(
                                              width: 50,
                                              height: 5,
                                              decoration: BoxDecoration(
                                                color: Colors.grey[300],
                                                borderRadius: BorderRadius.circular(10),
                                              ),
                                            ),
                                            const SizedBox(height: 16),
                                            const Text(
                                              "Upload Image",
                                              style: TextStyle(
                                                fontSize: 20,
                                                fontWeight: FontWeight.w600,
                                                color: Colors.black87,
                                              ),
                                            ),
                                            const SizedBox(height: 8),
                                            const Padding(
                                              padding: EdgeInsets.symmetric(horizontal: 24.0),
                                              child: Text(
                                                "Choose an option below to attach an image to your report.",
                                                textAlign: TextAlign.center,
                                                style: TextStyle(color: Colors.black54),
                                              ),
                                            ),
                                            const SizedBox(height: 20),
                                            ListTile(
                                              leading: const Icon(Icons.camera_alt_rounded, color: Common.primaryColor),
                                              title: const Text("Take a Photo"),
                                              onTap: () {
                                                Navigator.pop(context);
                                                _takePhoto();
                                              },
                                            ),
                                            ListTile(
                                              leading: const Icon(Icons.photo_library_rounded, color: Common.primaryColor),
                                              title: const Text("Choose from Gallery"),
                                              onTap: () {
                                                Navigator.pop(context);
                                                _pickImage();
                                              },
                                            ),
                                            const SizedBox(height: 20),
                                          ],
                                        ),
                                      );
                                    },
                                  );
                                },
                                icon: const Icon(Icons.upload),
                                label: const Text('Add Image'),
                              ),
                            ),
                          ),



                        ],
                      ),

                    ],
                    const SizedBox(height: 20),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        if (_currentPageIndex > 0)
                          ElevatedButton(
                            style: Common.getWizardButtonStyle(),
                            onPressed: () {
                              setState(() {
                                _currentPageIndex--;
                              });
                            },
                            child: Text(
                              'PREVIOUS',
                              style: Common.getWizardButtonTextStyle(),
                            ),
                          ),



                        ElevatedButton(
                          style:  _currentPageIndex == 0 ? Common.getWizardButtonStyle() : Common.getWizardSubmitButtonStyle(),
                          onPressed: () {
                            if (_formKey.currentState!.validate()) {
                              if (_currentPageIndex == 0) {
                                setState(() {
                                  _currentPageIndex++;
                                });
                              } else {
                                _submitForm(context);
                              }
                            }
                          },
                          child: Text(
                            _currentPageIndex == 0 ? 'NEXT' : 'SUBMIT',
                         style: _currentPageIndex == 0 ? Common.getWizardButtonTextStyle() : Common.getWizardSubmitButtonTextStyle(),
                          ),
                        ),
                      ],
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