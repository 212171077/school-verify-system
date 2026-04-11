import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/pages/success_bottom_sheet.dart';
import 'package:schools_verify/service/session_provider.dart';
import '../service/schools_verify_service.dart';
import '../validator/common_validator.dart';
import '../theme/app_spacing.dart';
import '../widgets/page_header.dart';
import '../widgets/step_indicator.dart';
import '../widgets/app_footer.dart';
import 'common.dart';
import 'failure_bottom_sheet.dart';

class ReportInstitutionPage extends StatefulWidget {
  const ReportInstitutionPage({super.key});

  @override
  _ReportInstitutionPageState createState() => _ReportInstitutionPageState();
}

class _ReportInstitutionPageState extends State<ReportInstitutionPage> {
  final _formKey = GlobalKey<FormState>();
  bool _isSubmitting = false;
  int  _currentPageIndex = 0;

  late TextEditingController _nameController;
  late TextEditingController _surnameController;
  late TextEditingController _emailController;
  late TextEditingController _cellController;
  late TextEditingController _institutionController;
  late TextEditingController _knownAsController;
  late TextEditingController _additionalInfo;
  late TextEditingController _address1Controller;
  late TextEditingController _address2Controller;
  late TextEditingController _address3Controller;
  late TextEditingController _suburbController;
  late TextEditingController _postalCodeController;

  final List<String> _cities = ['Soshanguve', 'Hazyview'];
  String _city          = '';
  bool   _isCitySelected = false;

  @override
  void initState() {
    super.initState();
    _nameController        = TextEditingController();
    _surnameController     = TextEditingController();
    _emailController       = TextEditingController();
    _cellController        = TextEditingController();
    _institutionController = TextEditingController();
    _knownAsController     = TextEditingController();
    _additionalInfo        = TextEditingController();
    _address1Controller    = TextEditingController();
    _address2Controller    = TextEditingController();
    _address3Controller    = TextEditingController();
    _suburbController      = TextEditingController();
    _postalCodeController  = TextEditingController();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _surnameController.dispose();
    _emailController.dispose();
    _cellController.dispose();
    _institutionController.dispose();
    _knownAsController.dispose();
    _additionalInfo.dispose();
    _address1Controller.dispose();
    _address2Controller.dispose();
    _address3Controller.dispose();
    _suburbController.dispose();
    _postalCodeController.dispose();
    super.dispose();
  }

  Future<void> _submitForm(BuildContext context) async {
    final sessionProvider = Provider.of<SessionProvider>(context, listen: false);
    SchoolsVerifyService.saveStatistic(
      title:       'Report School',
      description: 'Submit Button Clicked',
      sessionId:   sessionProvider.sessionId,
    );
    if (_formKey.currentState!.validate()) {
      setState(() => _isSubmitting = true);
      final isSent = await SchoolsVerifyService.reportBogusInstitution(
        userName:         _nameController.text,
        userSurname:      _surnameController.text,
        userEmail:        _emailController.text,
        userCellNumber:   _cellController.text,
        instName:         _institutionController.text,
        instKnownAs:      _knownAsController.text,
        instAddressLine1: _address1Controller.text,
        instAddressLine2: _address2Controller.text,
        instAddressLine3: _address3Controller.text,
        cityName:         _city,
        instSuburb:       _suburbController.text,
        instPostalCode:   _postalCodeController.text,
        additionalInfo:   _additionalInfo.text,
      );
      setState(() => _isSubmitting = false);
      if (isSent) {
        showModalBottomSheet(
          context: context,
          builder: (_) => const SuccessBottomSheet(
            title:      'School reported',
            message:    'Thank you for reporting this school. An acknowledgement email will be sent shortly.',
            navTo:      'home',
            eventTitle: 'Report School',
            eventDesc:  'Success Bottom Sheet, Close Button Clicked',
          ),
        );
      } else {
        showModalBottomSheet(
          context: context,
          builder: (_) => const FailureBottomSheet(
            title:      'Service unavailable',
            message:    'Unable to submit your report. Please try again later.',
            navTo:      'home',
            eventTitle: 'Report School',
            eventDesc:  'Failure Bottom Sheet, Close Button Clicked',
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final sessionProvider = Provider.of<SessionProvider>(context);

    return Scaffold(
      appBar: Common.buildAppBar(context),
      body: Column(
        children: [
          const PageHeader(
            title:       'Report a Bogus School',
            subtitle:    'We protect the privacy of your personal information.',
            imagePath:   'assets/images/report.jpg',
            imageHeight: 160,
          ),

          // ── Step indicator ─────────────────────────────────────────────
          StepIndicator(
            totalSteps:  3,
            currentStep: _currentPageIndex,
            labels:      const ['Personal', 'School', 'Address'],
          ),

          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.md, AppSpacing.md, AppSpacing.md, AppSpacing.xxl,
              ),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // ── Page 0: Personal details ─────────────────────────
                    if (_currentPageIndex == 0) ...[
                      _SectionHeader(
                        title: 'Personal Details',
                        icon:  Icons.person_outline_rounded,
                      ),
                      TextFormField(
                        controller:  _nameController,
                        decoration:  Common.buildInputDecoration('Name', 'Enter name', context: context),
                        validator:   CommonValidator.validateName,
                        textInputAction: TextInputAction.next,
                      ),
                      const SizedBox(height: AppSpacing.formGap),
                      TextFormField(
                        controller:  _surnameController,
                        decoration:  Common.buildInputDecoration('Surname', 'Enter surname', context: context),
                        validator:   CommonValidator.validateSurname,
                        textInputAction: TextInputAction.next,
                      ),
                      const SizedBox(height: AppSpacing.formGap),
                      TextFormField(
                        controller:  _emailController,
                        decoration:  Common.buildInputDecoration('Email address', 'Enter email', context: context),
                        keyboardType: TextInputType.emailAddress,
                        validator:   CommonValidator.validateEmail,
                        textInputAction: TextInputAction.next,
                      ),
                      const SizedBox(height: AppSpacing.formGap),
                      TextFormField(
                        controller:  _cellController,
                        decoration:  Common.buildInputDecoration('Cell number', '0XX XXX XXXX', context: context),
                        keyboardType: TextInputType.phone,
                        validator:   CommonValidator.validateCellNumber,
                      ),
                    ],

                    // ── Page 1: School details ───────────────────────────
                    if (_currentPageIndex == 1) ...[
                      _SectionHeader(
                        title: 'School Details',
                        icon:  Icons.account_balance_rounded,
                      ),
                      TextFormField(
                        controller:  _institutionController,
                        decoration:  Common.buildInputDecoration('School Name', 'Enter school name', context: context),
                        validator:   _requiredValidator('school name'),
                        textInputAction: TextInputAction.next,
                      ),
                      const SizedBox(height: AppSpacing.formGap),
                      TextFormField(
                        controller:  _knownAsController,
                        decoration:  Common.buildInputDecoration('Also known as', 'Common name', context: context),
                        validator:   _requiredValidator('known as name'),
                        textInputAction: TextInputAction.next,
                      ),
                      const SizedBox(height: AppSpacing.formGap),
                      TextFormField(
                        controller:  _additionalInfo,
                        decoration:  Common.buildInputDecoration(
                            'Additional Info', 'Describe the situation…', context: context),
                        maxLines:    4,
                        validator:   _requiredValidator('additional information'),
                      ),
                    ],

                    // ── Page 2: School address ────────────────────────────
                    if (_currentPageIndex == 2) ...[
                      _SectionHeader(
                        title: 'School Address',
                        icon:  Icons.location_on_rounded,
                      ),
                      TextFormField(
                        controller:  _address1Controller,
                        decoration:  Common.buildInputDecoration('Address line 1', 'Street / number', context: context),
                        validator:   _requiredValidator('address line 1'),
                        textInputAction: TextInputAction.next,
                      ),
                      const SizedBox(height: AppSpacing.formGap),
                      TextFormField(
                        controller:  _address2Controller,
                        decoration:  Common.buildInputDecoration('Address line 2', 'Building / floor', context: context),
                        validator:   _requiredValidator('address line 2'),
                        textInputAction: TextInputAction.next,
                      ),
                      const SizedBox(height: AppSpacing.formGap),
                      TextFormField(
                        controller:  _address3Controller,
                        decoration:  Common.buildInputDecoration('Address line 3', 'Optional', context: context),
                        textInputAction: TextInputAction.next,
                      ),
                      const SizedBox(height: AppSpacing.formGap),
                      // Autocomplete city
                      Autocomplete<String>(
                        optionsBuilder: (textEditingValue) => _cities.where(
                          (o) => o.toLowerCase().contains(
                                textEditingValue.text.toLowerCase()),
                        ),
                        onSelected: (selection) => setState(() {
                          _city = selection;
                          _isCitySelected = true;
                        }),
                        fieldViewBuilder: (ctx, ctrl, focusNode, onFieldSubmitted) =>
                            TextFormField(
                              controller:   ctrl,
                              focusNode:    focusNode,
                              onFieldSubmitted: (_) => onFieldSubmitted(),
                                decoration:   Common.buildInputDecoration(
                                    'City / Town', 'Start typing…', context: ctx),
                              validator: (_) =>
                                  !_isCitySelected ? 'Please select a city/town' : null,
                            ),
                      ),
                      const SizedBox(height: AppSpacing.formGap),
                      TextFormField(
                        controller:  _suburbController,
                        decoration:  Common.buildInputDecoration('Suburb / Area', 'Enter suburb', context: context),
                        validator:   _requiredValidator('suburb/area'),
                        textInputAction: TextInputAction.next,
                      ),
                      const SizedBox(height: AppSpacing.formGap),
                      TextFormField(
                        controller:  _postalCodeController,
                        decoration:  Common.buildInputDecoration('Postal code', '0000', context: context),
                        keyboardType: TextInputType.number,
                        validator:   CommonValidator.validatePostalCode,
                      ),
                    ],

                    const SizedBox(height: AppSpacing.xl),

                    // ── Wizard nav buttons ─────────────────────────────────
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        if (_currentPageIndex > 0)
                          OutlinedButton.icon(
                            style:    Common.getWizardButtonStyle(),
                            onPressed: () {
                              SchoolsVerifyService.saveStatistic(
                                title:       'Report School',
                                description: 'Previous Button Clicked',
                                sessionId:   sessionProvider.sessionId,
                              );
                              setState(() => _currentPageIndex--);
                            },
                            icon:  const Icon(Icons.chevron_left_rounded),
                            label: const Text('PREVIOUS'),
                          ),
                        const Spacer(),
                        if (_currentPageIndex < 2)
                          ElevatedButton(
                            style: Common.getWizardSubmitButtonStyle(),
                            onPressed: () {
                              SchoolsVerifyService.saveStatistic(
                                title:       'Report School',
                                description: 'Next Button Clicked',
                                sessionId:   sessionProvider.sessionId,
                              );
                              if (_formKey.currentState!.validate()) {
                                setState(() => _currentPageIndex++);
                              }
                            },
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: const [
                                Text('NEXT'),
                                SizedBox(width: AppSpacing.sm),
                                Icon(Icons.chevron_right_rounded),
                              ],
                            ),
                          ),
                        if (_currentPageIndex == 2)
                          ElevatedButton(
                            style: Common.getWizardSubmitButtonStyle(),
                            onPressed: _isSubmitting
                                ? null
                                : () => _submitForm(context),
                            child: _isSubmitting
                                ? Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: const [
                                      Text('SUBMITTING…'),
                                      SizedBox(width: AppSpacing.sm),
                                      SizedBox(
                                        width: 16,
                                        height: 16,
                                        child: CircularProgressIndicator(
                                          strokeWidth: 2.5,
                                          color: Colors.white,
                                        ),
                                      ),
                                    ],
                                  )
                                : Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: const [
                                      Text('SUBMIT'),
                                      SizedBox(width: AppSpacing.sm),
                                      Icon(Icons.send_rounded),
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
    );
  }

  FormFieldValidator<String> _requiredValidator(String fieldName) =>
      (value) => (value == null || value.trim().isEmpty)
          ? 'Please enter $fieldName'
          : null;
}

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
