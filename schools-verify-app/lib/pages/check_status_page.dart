import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/pages/check_status_bottom_sheet.dart';
import 'package:schools_verify/service/session_provider.dart';
import '../model/reported_institution.dart';
import '../service/schools_verify_service.dart';
import '../theme/app_spacing.dart';
import '../widgets/page_header.dart';
import '../widgets/app_footer.dart';
import 'common.dart';
import 'failure_bottom_sheet.dart';

class CheckStatusPage extends StatefulWidget {
  const CheckStatusPage({super.key});

  @override
  _CheckStatusPageState createState() => _CheckStatusPageState();
}

class _CheckStatusPageState extends State<CheckStatusPage> {
  final _formKey       = GlobalKey<FormState>();
  final _refCtrl       = TextEditingController();
  bool  _isSearching   = false;

  @override
  void dispose() {
    _refCtrl.dispose();
    super.dispose();
  }

  void _showInfoDialog(BuildContext context) {
    final sp = Provider.of<SessionProvider>(context, listen: false);
    SchoolsVerifyService.saveStatistic(
      title:       'Check status',
      description: 'Reference number Info Button Clicked',
      sessionId:   sp.sessionId,
    );
    showDialog(
      context: context,
      builder: (_) => Dialog(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
        ),
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.lg),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.confirmation_number_outlined,
                  size: 40, color: Theme.of(context).colorScheme.primary),
              const SizedBox(height: AppSpacing.md),
              Text(
                'What is a reference number?',
                style: Theme.of(context).textTheme.titleMedium!.copyWith(
                  color: Theme.of(context).colorScheme.primary,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: AppSpacing.sm),
              const Text(
                'A reference number is a unique identifier assigned to any '
                'bogus school report. It is provided to you after completing '
                'the report form and is unique to your submission.',
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: AppSpacing.lg),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () {
                    SchoolsVerifyService.saveStatistic(
                      title:       'Check status',
                      description: 'Reference number dialog, OK clicked',
                      sessionId:   sp.sessionId,
                    );
                    Navigator.pop(context);
                  },
                  child: const Text('GOT IT'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _search(BuildContext context) async {
    final sp = Provider.of<SessionProvider>(context, listen: false);
    SchoolsVerifyService.saveStatistic(
      title:       'Check status',
      description: 'Check status search triggered',
      sessionId:   sp.sessionId,
    );
    if (_formKey.currentState!.validate()) {
      _formKey.currentState!.save();
      setState(() => _isSearching = true);

      final ReportedInstitution result =
          await SchoolsVerifyService.findReportedInstitution(_refCtrl.text.trim());

      setState(() => _isSearching = false);

      if (result.success) {
        showModalBottomSheet(
          context: context,
          builder: (_) => CheckStatusBottomSheet(reportedInstitution: result),
        );
      } else {
        showModalBottomSheet(
          context: context,
          builder: (_) => FailureBottomSheet(
            title:      'Not found',
            message:    result.errorMessage,
            navTo:      '',
            eventTitle: 'Check Status',
            eventDesc:  'Failure Bottom Sheet, Close Button Clicked',
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: Common.buildAppBar(context),
      body: Column(
        children: [
          const PageHeader(
            title:       'Check Status',
            subtitle:    'Enter your reference number to view the progress report.',
            imagePath:   'assets/images/status.jpg',
            imageHeight: 160,
          ),
            Expanded(
            child: SingleChildScrollView(
              // Standardised content padding: left/right/top = md, large bottom spacing for footer
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.md, AppSpacing.md, AppSpacing.md, AppSpacing.xxl,
              ),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Section heading
                    Row(
                      children: [
                        Icon(Icons.confirmation_number_outlined,
                            size: 20, color: theme.colorScheme.primary),
                        const SizedBox(width: AppSpacing.sm),
                        Text(
                          'Reference Number',
                          style: theme.textTheme.titleMedium!.copyWith(
                            color:      theme.colorScheme.primary,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.md),

                    // Explanatory note
                    Container(
                      padding: const EdgeInsets.all(AppSpacing.md),
                      decoration: BoxDecoration(
                        color:        theme.colorScheme.primaryContainer,
                        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            Icons.info_outline_rounded,
                            size:  18,
                            color: theme.colorScheme.primary,
                          ),
                          const SizedBox(width: AppSpacing.sm),
                          Expanded(
                            child: Text(
                              'Enter the reference number you received after '
                              'submitting a bogus school report.',
                              style: TextStyle(
                                fontSize:   12,
                                color:      theme.colorScheme.onPrimaryContainer,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: AppSpacing.lg),

                    // Input + search button
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(
                          child: TextFormField(
                            controller: _refCtrl,
                            decoration: InputDecoration(
                              labelText:  'Reference Number',
                              hintText:   'e.g. REF-2024-XXXXX',
                              prefixIcon: const Icon(Icons.numbers_rounded),
                              suffixIcon: IconButton(
                                icon: const Icon(Icons.info_outline_rounded),
                                onPressed: () => _showInfoDialog(context),
                              ),
                            ),
                            validator: (v) =>
                                (v == null || v.trim().isEmpty)
                                    ? 'Please enter your reference number'
                                    : null,
                            textInputAction: TextInputAction.search,
                            onFieldSubmitted: (_) => _search(context),
                          ),
                        ),
                        const SizedBox(width: AppSpacing.sm),
                        SizedBox(
                          height: 56,
                          child: ElevatedButton(
                            onPressed: _isSearching
                                ? null
                                : () => _search(context),
                            style: ElevatedButton.styleFrom(
                              padding: const EdgeInsets.symmetric(
                                horizontal: AppSpacing.md,
                              ),
                              shape: RoundedRectangleBorder(
                                borderRadius:
                                    BorderRadius.circular(AppSpacing.radiusMd),
                              ),
                            ),
                            child: _isSearching
                                ? const SizedBox(
                                    width:  22,
                                    height: 22,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 2.5,
                                      color:       Colors.white,
                                    ),
                                  )
                                : const Icon(Icons.search_rounded, size: 24),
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
}
