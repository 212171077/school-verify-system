import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/pages/common.dart';
import 'package:schools_verify/pages/success_bottom_sheet.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:schools_verify/validator/common_validator.dart';
import '../service/schools_verify_service.dart';
import '../theme/app_spacing.dart';
import '../widgets/page_header.dart';
import '../widgets/app_footer.dart';
import 'failure_bottom_sheet.dart';

class ContactPage extends StatefulWidget {
  const ContactPage({super.key});

  @override
  _ContactPageState createState() => _ContactPageState();
}

class _ContactPageState extends State<ContactPage> {
  final _formKey   = GlobalKey<FormState>();
  bool  _isLoading = false;

  late String _name;
  late String _email;
  late String _phone;
  late String _message;

  @override
  Widget build(BuildContext context) {
    final sessionProvider = Provider.of<SessionProvider>(context);
    final theme           = Theme.of(context);

    return Scaffold(
      appBar: Common.buildAppBar(context),
      body: Column(
        children: [
          const PageHeader(
            title:     'Contact Us',
            subtitle:  'Your questions and comments matter to us.',
            imagePath: 'assets/images/contact.jpg',
            imageHeight: 160,
          ),
          Expanded(
            child: SingleChildScrollView(
              // Standardised content padding
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.md, AppSpacing.md, AppSpacing.md, AppSpacing.xxl,
              ),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Section header
                    Row(
                      children: [
                        Icon(Icons.person_outline_rounded,
                            size: 20, color: theme.colorScheme.primary),
                        const SizedBox(width: AppSpacing.sm),
                        Text(
                          'Your Details',
                          style: theme.textTheme.titleMedium!.copyWith(
                            color:      theme.colorScheme.primary,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.md),

                    TextFormField(
                      decoration: Common.buildInputDecoration(
                          'Full Name', 'Enter your full name', context: context),
                      validator: CommonValidator.validateFullName,
                      onSaved:   (v) => _name = v!,
                      textInputAction: TextInputAction.next,
                    ),
                    const SizedBox(height: AppSpacing.formGap),
                    TextFormField(
                      decoration: Common.buildInputDecoration(
                          'Email', 'your@email.com', context: context),
                      keyboardType: TextInputType.emailAddress,
                      validator:   CommonValidator.validateEmail,
                      onSaved:     (v) => _email = v!,
                      textInputAction: TextInputAction.next,
                    ),
                    const SizedBox(height: AppSpacing.formGap),
                    TextFormField(
                      decoration: Common.buildInputDecoration(
                          'Phone Number', '0XX XXX XXXX', context: context),
                      keyboardType: TextInputType.phone,
                      validator:   CommonValidator.validateCellNumber,
                      onSaved:     (v) => _phone = v!,
                      textInputAction: TextInputAction.next,
                    ),

                    const SizedBox(height: AppSpacing.lg),
                    Row(
                      children: [
                        Icon(Icons.chat_bubble_outline_rounded,
                            size: 20, color: theme.colorScheme.primary),
                        const SizedBox(width: AppSpacing.sm),
                        Text(
                          'Your Message',
                          style: theme.textTheme.titleMedium!.copyWith(
                            color:      theme.colorScheme.primary,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: AppSpacing.md),
                    TextFormField(
                      decoration: Common.buildInputDecoration(
                          'Message', 'Type your message here…', context: context),
                      maxLines:  5,
                      validator: CommonValidator.validateMessage,
                      onSaved:   (v) => _message = v!,
                    ),
                    const SizedBox(height: AppSpacing.xl),

                    SizedBox(
                      width:  double.infinity,
                      height: 52,
                      child: ElevatedButton(
                        style: Common.getButtonStyle(),
                        onPressed: _isLoading ? null : () async {
                          SchoolsVerifyService.saveStatistic(
                            title:       'Contact us',
                            description: 'Submit Button Clicked',
                            sessionId:   sessionProvider.sessionId,
                          );
                          if (_formKey.currentState!.validate()) {
                            _formKey.currentState!.save();
                            setState(() => _isLoading = true);
                            final isSent = await SchoolsVerifyService
                                .sendContactUsMessage(
                                    name:    _name,
                                    email:   _email,
                                    phone:   _phone,
                                    message: _message);
                            setState(() => _isLoading = false);
                            if (isSent) {
                              showModalBottomSheet(
                                context: context,
                                builder: (_) => const SuccessBottomSheet(
                                  title:      'Message sent',
                                  message:    'Message sent successfully, thank you.',
                                  navTo:      'home',
                                  eventTitle: 'Contact us',
                                  eventDesc:  'Success, Close Button Clicked',
                                ),
                              );
                            } else {
                              showModalBottomSheet(
                                context: context,
                                builder: (_) => const FailureBottomSheet(
                                  title:      'Service unavailable',
                                  message:    'Unable to send your message. Please try again later.',
                                  navTo:      'home',
                                  eventTitle: 'Contact us',
                                  eventDesc:  'Failure, Close Button Clicked',
                                ),
                              );
                            }
                          }
                        },
                        child: _isLoading
                            ? const SizedBox(
                                width:  22,
                                height: 22,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2.5,
                                  color:       Colors.white,
                                ),
                              )
                            : const Text('SEND MESSAGE'),
                      ),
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
