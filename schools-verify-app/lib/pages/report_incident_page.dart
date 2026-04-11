import 'package:flutter/material.dart';
import 'package:schools_verify/pages/success_bottom_sheet.dart';
import '../service/schools_verify_service.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../widgets/page_header.dart';
import '../widgets/step_indicator.dart';
import '../widgets/app_footer.dart';
import 'common.dart';
import 'dart:io';
import 'package:image_picker/image_picker.dart';
import 'package:permission_handler/permission_handler.dart';
import 'failure_bottom_sheet.dart';

class ReportIncidentPage extends StatefulWidget {
  const ReportIncidentPage({super.key});

  @override
  ReportIncidentPageState createState() => ReportIncidentPageState();
}

class ReportIncidentPageState extends State<ReportIncidentPage> {
  final _formKey         = GlobalKey<FormState>();
  int   _currentPageIndex = 0;
  bool  _isSubmitting     = false;
  bool  _isAnonymous      = false;

  late TextEditingController _nameController;
  late TextEditingController _surnameController;
  late TextEditingController _emailController;
  late TextEditingController _phoneController;
  late TextEditingController _locationController;
  late TextEditingController _descriptionController;
  late TextEditingController _dateTimeController;

  String?   _incidentType;
  DateTime? _incidentDate;
  TimeOfDay? _incidentTime;
  File?     _selectedImage;
  final     ImagePicker _picker = ImagePicker();

  final List<String> _incidentTypes = [
    'Theft', 'Bullying', 'Vandalism', 'Physical Altercation',
    'Harassment', 'Discrimination', 'Substance Abuse',
    'Cheating/Academic Dishonesty', 'Damage to Property',
    'Threats/Violence', 'Mental Health Concerns', 'Other',
  ];

  @override
  void initState() {
    super.initState();
    _nameController        = TextEditingController();
    _surnameController     = TextEditingController();
    _emailController       = TextEditingController();
    _phoneController       = TextEditingController();
    _locationController    = TextEditingController();
    _descriptionController = TextEditingController();
    _dateTimeController    = TextEditingController();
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
    _dateTimeController.dispose();
    super.dispose();
  }

  Future<void> _checkPermissions() async {
    await [Permission.camera, Permission.photos, Permission.storage].request();
  }

  Future<void> _pickImage() async {
    final XFile? image =
        await _picker.pickImage(source: ImageSource.gallery, imageQuality: 80);
    if (image != null) setState(() => _selectedImage = File(image.path));
  }

  Future<void> _takePhoto() async {
    final XFile? photo =
        await _picker.pickImage(source: ImageSource.camera, imageQuality: 80);
    if (photo != null) setState(() => _selectedImage = File(photo.path));
  }

  Future<void> _submitForm() async {
    if (_formKey.currentState!.validate()) {
      setState(() => _isSubmitting = true);
      final isSent = await SchoolsVerifyService.reportIncident(
        reporterName:       _nameController.text,
        reporterSurname:    _surnameController.text,
        reporterEmail:      _emailController.text,
        reporterCellNumber: _phoneController.text,
        incidentType:       _incidentType ?? '',
        date:               _incidentDate?.toIso8601String() ?? '',
        time:               _incidentTime?.toString() ?? '',
        location:           _locationController.text,
        isAnonymous:        _isAnonymous,
        description:        _descriptionController.text,
        selectedImage:      _selectedImage,
      );
      
      if (!mounted) return;
      setState(() => _isSubmitting = false);

      if (isSent) {
        showModalBottomSheet(
          context: context,
          builder: (_) => const SuccessBottomSheet(
            title:      'Incident Reported',
            message:    'Thank you. An acknowledgement email will be sent shortly.',
            navTo:      'home',
            eventTitle: 'Incident Report',
            eventDesc:  'Success, Close Button Clicked',
          ),
        );
      } else {
        showModalBottomSheet(
          context: context,
          builder: (_) => const FailureBottomSheet(
            title:      'Service Unavailable',
            message:    'Unable to submit your report. Please try again later.',
            navTo:      'home',
            eventTitle: 'Incident Report',
            eventDesc:  'Failure, Close Button Clicked',
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final bottomInset = MediaQuery.of(context).viewInsets.bottom;
    return Scaffold(
      appBar: Common.buildAppBar(context),
      // Use SafeArea and account for keyboard insets to avoid small overflows
      body: SafeArea(
        child: Column(
        children: [
          const PageHeader(
            title:       'Report an Incident',
            subtitle:    'Help us maintain safety and transparency.',
            imagePath:   'assets/images/report.jpg',
            imageHeight: 160,
          ),

          StepIndicator(
            totalSteps:  2,
            currentStep: _currentPageIndex,
            labels:      const ['Reporter', 'Incident'],
          ),

          Expanded(
            child: SingleChildScrollView(
              // include keyboard bottom inset so footer + content won't overflow
              padding: EdgeInsets.fromLTRB(
                AppSpacing.md, AppSpacing.md, AppSpacing.md, AppSpacing.xxl,
              ).copyWith(bottom: AppSpacing.xxl + bottomInset),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // ── PAGE 0: Personal details ─────────────────────────
                    if (_currentPageIndex == 0) ...[
                      _SectionHeader(
                        title: 'Reporter Details',
                        icon:  Icons.person_outline_rounded,
                      ),

                      // Anonymous toggle
                      _AnonymousToggle(
                        value:     _isAnonymous,
                        onChanged: (v) => setState(() => _isAnonymous = v),
                      ),
                      const SizedBox(height: AppSpacing.md),

                      if (_isAnonymous) ...[
                        TextFormField(
                          controller:  _emailController,
                            decoration:  Common.buildInputDecoration(
                                  'Email (for reference number)', 'your@email.com', context: context),
                          keyboardType: TextInputType.emailAddress,
                          validator: (v) => (v == null || v.isEmpty)
                              ? 'Please enter your email address' : null,
                        ),
                        const SizedBox(height: AppSpacing.sm),
                        Container(
                          padding: const EdgeInsets.all(AppSpacing.sm),
                          decoration: BoxDecoration(
                            color:        theme.colorScheme.surfaceContainerHighest,
                            borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
                          ),
                          child: Row(
                            children: [
                              Icon(Icons.lock_outline_rounded,
                                  size: 14, color: theme.colorScheme.onSurfaceVariant),
                              const SizedBox(width: AppSpacing.xs),
                              Expanded(
                                child: Text(
                                  'Your email is used only to send the reference number. '
                                  'It will not be stored or shared.',
                                  style: TextStyle(
                                    fontSize:  11,
                                    fontStyle: FontStyle.italic,
                                    color:     theme.colorScheme.onSurfaceVariant,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],

                      if (!_isAnonymous) ...[
                        TextFormField(
                          controller:  _nameController,
                          decoration:  Common.buildInputDecoration('Name', 'Enter your name', context: context),
                          validator: (v) =>
                              (v == null || v.isEmpty) ? 'Please enter your name' : null,
                          textInputAction: TextInputAction.next,
                        ),
                        const SizedBox(height: AppSpacing.formGap),
                        TextFormField(
                          controller:  _surnameController,
                          decoration:  Common.buildInputDecoration('Surname', 'Enter your surname', context: context),
                          validator: (v) =>
                              (v == null || v.isEmpty) ? 'Please enter your surname' : null,
                          textInputAction: TextInputAction.next,
                        ),
                        const SizedBox(height: AppSpacing.formGap),
                        TextFormField(
                          controller:  _emailController,
                          decoration:  Common.buildInputDecoration(
                              'Email Address', 'your@email.com', context: context),
                          keyboardType: TextInputType.emailAddress,
                          validator: (v) =>
                              (v == null || v.isEmpty) ? 'Please enter your email' : null,
                          textInputAction: TextInputAction.next,
                        ),
                        const SizedBox(height: AppSpacing.formGap),
                        TextFormField(
                          controller:  _phoneController,
                          decoration:  Common.buildInputDecoration(
                              'Phone Number', '0XX XXX XXXX', context: context),
                          keyboardType: TextInputType.phone,
                          validator: (v) =>
                              (v == null || v.isEmpty) ? 'Please enter your phone number' : null,
                        ),
                      ],
                    ],

                    // ── PAGE 1: Incident details ──────────────────────────
                    if (_currentPageIndex == 1) ...[
                      _SectionHeader(
                        title: 'Incident Details',
                        icon:  Icons.report_problem_rounded,
                      ),

                      DropdownButtonFormField<String>(
                        decoration: Common.buildInputDecoration(
                            'Incident Type', 'Select the type of incident', context: context)
                          .copyWith(
                            prefixIcon: Icon(Icons.category_rounded, color: theme.colorScheme.primary),
                            filled: true,
                            fillColor: theme.colorScheme.surfaceContainerHighest,
                            contentPadding: const EdgeInsets.symmetric(vertical: 14, horizontal: 12),
                          ),
                        value: _incidentType,
                        isExpanded: true,
                        isDense: true,
                        icon: Icon(Icons.keyboard_arrow_down_rounded, color: theme.colorScheme.primary),
                        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
                        dropdownColor: theme.colorScheme.surface,
                        elevation: 8,
                        menuMaxHeight: 300,
                        // Use this to ensure the menu shows below the field
                        alignment: AlignmentDirectional.bottomStart,
                        items: _incidentTypes.map((type) => DropdownMenuItem(
                          value: type,
                          child: Text(type, style: theme.textTheme.bodyMedium),
                        )).toList(),
                        onChanged: (v) => setState(() => _incidentType = v),
                        validator: (v) =>
                            (v == null || v.isEmpty) ? 'Please select an incident type' : null,
                      ),
                      const SizedBox(height: AppSpacing.formGap),

                      // Date & time picker
                      TextFormField(
                        controller: _dateTimeController,
                        readOnly:   true,
                        style: theme.textTheme.bodyMedium!.copyWith(fontWeight: FontWeight.w500),
                        decoration: Common.buildInputDecoration(
                          'Date & Time of Incident',
                          'Tap to select date and time', context: context,
                        ).copyWith(
                           prefixIcon: Icon(Icons.calendar_today_rounded, color: theme.colorScheme.primary),
                           suffixIcon: Icon(Icons.edit_calendar_rounded, size: 18, color: theme.colorScheme.onSurfaceVariant),
                           filled: true,
                           fillColor: theme.colorScheme.surfaceContainerHighest,
                         ),
                        onTap: () async {
                          final pickedDate = await showDatePicker(
                            context:     context,
                            initialDate: _incidentDate ?? DateTime.now(),
                            firstDate:   DateTime(2000),
                            lastDate:    DateTime.now(),
                          );
                          if (pickedDate != null) {
                            // Always set the date if user selected one
                            _incidentDate = pickedDate;
                            // Ask for time - but if user cancels, still show date
                            if (!mounted) return;
                            final pickedTime = await showTimePicker(
                              context:     context,
                              initialTime: _incidentTime ?? TimeOfDay.now(),
                            );
                            if (pickedTime != null) _incidentTime = pickedTime;
                            // Build a friendly display string even if time was not chosen
                            final dateText = '${pickedDate.year}-${pickedDate.month.toString().padLeft(2, '0')}-${pickedDate.day.toString().padLeft(2, '0')}';
                            final timeText = _incidentTime != null ? ' at ${_incidentTime!.format(context)}' : '';
                            setState(() {
                              _dateTimeController.text = dateText + timeText;
                            });
                          }
                        },
                        validator: (v) => (v == null || v.isEmpty)
                            ? 'Please select the date and time' : null,
                      ),
                      const SizedBox(height: AppSpacing.formGap),

                      TextFormField(
                        controller:  _locationController,
                        decoration:  Common.buildInputDecoration(
                            'Location / School Name',
                            'Enter the location of the incident', context: context),
                        validator: (v) => (v == null || v.isEmpty)
                            ? 'Please enter the location' : null,
                        textInputAction: TextInputAction.next,
                      ),
                      const SizedBox(height: AppSpacing.formGap),
                      TextFormField(
                        controller:  _descriptionController,
                        decoration:  Common.buildInputDecoration(
                            'Incident Description', 'Describe what happened…', context: context),
                        maxLines:    5,
                        validator: (v) => (v == null || v.isEmpty)
                            ? 'Please describe the incident' : null,
                      ),

                      const SizedBox(height: AppSpacing.lg),

                      // Image upload
                      Text(
                        'Upload Evidence (Optional)',
                        style: theme.textTheme.titleSmall!.copyWith(
                          color: AppColors.primary,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: AppSpacing.sm),
                      Row(
                        children: [
                          // Thumbnail / placeholder
                          GestureDetector(
                            onTap: () => _showImagePicker(context),
                            child: ClipRRect(
                              borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
                              child: _selectedImage != null
                                  ? Image.file(
                                      _selectedImage!,
                                      width:  80,
                                      height: 80,
                                      fit:    BoxFit.cover,
                                    )
                                      : Container(
                                      width:  80,
                                      height: 80,
                                      decoration: BoxDecoration(
                                        color:        theme.colorScheme.surfaceContainerHighest,
                                        borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
                                        border: Border.all(
                                          color: theme.colorScheme.outline,
                                        ),
                                      ),
                                      child: Icon(
                                        Icons.add_photo_alternate_rounded,
                                        size:  36,
                                        color: theme.colorScheme.onSurfaceVariant,
                                      ),
                                    ),
                            ),
                          ),
                          const SizedBox(width: AppSpacing.md),
                          Expanded(
                            child: OutlinedButton.icon(
                              onPressed: () => _showImagePicker(context),
                              icon:  const Icon(Icons.upload_rounded),
                              label: Text(
                                _selectedImage != null
                                    ? 'Change Image'
                                    : 'Add Image',
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],

                    const SizedBox(height: AppSpacing.xl),

                    // ── Navigation buttons ────────────────────────────────
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        if (_currentPageIndex > 0)
                          OutlinedButton.icon(
                            style:    Common.getWizardButtonStyle(),
                            onPressed: () => setState(() => _currentPageIndex--),
                            icon:      const Icon(Icons.chevron_left_rounded),
                            label:     const Text('PREVIOUS'),
                          ),
                        const Spacer(),
                        if (_currentPageIndex == 0)
                          ElevatedButton(
                            style:     Common.getWizardSubmitButtonStyle(),
                            onPressed: () {
                              if (_formKey.currentState!.validate()) {
                                setState(() => _currentPageIndex++);
                              }
                            },
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: const [
                                Text('NEXT'),
                                SizedBox(width: AppSpacing.sm),
                                Icon(Icons.chevron_right_rounded, size: 18),
                              ],
                            ),
                          ),
                        if (_currentPageIndex == 1)
                          ElevatedButton(
                            style:     Common.getWizardSubmitButtonStyle(),
                            onPressed: _isSubmitting
                                ? null
                                : _submitForm,
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text(_isSubmitting ? 'SUBMITTING…' : 'SUBMIT'),
                                const SizedBox(width: AppSpacing.sm),
                                _isSubmitting
                                    ? const SizedBox(
                                        width: 16, height: 16,
                                        child: CircularProgressIndicator(
                                            strokeWidth: 2.5, color: Colors.white))
                                        : const Icon(Icons.send_rounded, size: 18),
                              ],
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
          const AppFooter(),
        ],
      ),
    ),
  );
  }

  void _showImagePicker(BuildContext context) {
    showModalBottomSheet(
      context: context,
      builder: (_) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const SizedBox(height: AppSpacing.sm),
            Text(
              'Upload Evidence Image',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: AppSpacing.sm),
            ListTile(
              leading: const Icon(Icons.camera_alt_rounded,
                  color: AppColors.primary),
              title: const Text('Take a Photo'),
              onTap: () { Navigator.pop(context); _takePhoto(); },
            ),
            ListTile(
              leading: const Icon(Icons.photo_library_rounded,
                  color: AppColors.primary),
              title: const Text('Choose from Gallery'),
              onTap: () { Navigator.pop(context); _pickImage(); },
            ),
            const SizedBox(height: AppSpacing.md),
          ],
        ),
      ),
    );
  }
}

// ── Reusable helpers ─────────────────────────────────────────────────────────
class _SectionHeader extends StatelessWidget {
  final String title;
  final IconData icon;
  const _SectionHeader({required this.title, required this.icon});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.md),
      child: Row(
        children: [
          Icon(icon, size: 20, color: theme.colorScheme.primary),
          const SizedBox(width: AppSpacing.sm),
          Text(
            title,
            style: theme.textTheme.titleMedium!.copyWith(
              color:      theme.colorScheme.primary,
              fontWeight: FontWeight.w800,
            ),
          ),
        ],
      ),
    );
  }
}

class _AnonymousToggle extends StatelessWidget {
  final bool value;
  final ValueChanged<bool> onChanged;
  const _AnonymousToggle({required this.value, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      decoration: BoxDecoration(
        color:        theme.colorScheme.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
      ),
      child: SwitchListTile(
        title: const Text(
          'Report Anonymously',
          style: TextStyle(fontWeight: FontWeight.w600, fontSize: 15),
        ),
        subtitle: const Text('Hide your personal details from this report'),
        value:    value,
        onChanged: onChanged,
        activeColor: theme.colorScheme.primary,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
        ),
      ),
    );
  }
}
