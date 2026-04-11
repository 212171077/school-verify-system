import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/pages/common.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:url_launcher/url_launcher_string.dart';
import '../model/institution.dart';
import '../service/schools_verify_service.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../widgets/loading_widgets.dart';
import '../widgets/state_widgets.dart';
import '../widgets/page_header.dart';

class SearchInstitution extends StatefulWidget {
  const SearchInstitution({super.key});

  @override
  _SearchInstitutionState createState() => _SearchInstitutionState();
}

class _SearchInstitutionState extends State<SearchInstitution> {
  List<Institution> items       = [];
  bool              _isLoading  = true;
  bool              _hasError   = false;

  final TextEditingController _searchController = TextEditingController();
  List<Institution>           _filteredList     = [];

  void _filterList(String value) {
    setState(() {
      _filteredList = items.where((item) {
        final q = value.toLowerCase();
        return item.name.toLowerCase().contains(q) ||
               item.province.toLowerCase().contains(q) ||
               item.townshipVillage.toLowerCase().contains(q);
      }).toList();
    });
  }

  @override
  void initState() {
    super.initState();
    _fetchInstitutions();
  }

  Future<void> _fetchInstitutions() async {
    try {
      items         = await SchoolsVerifyService.fetchAccreditedInstitutions();
      _filteredList = items;
      _searchController.addListener(() => _filterList(_searchController.text));
      setState(() { _isLoading = false; });
    } catch (_) {
      setState(() { _isLoading = false; _hasError = true; });
    }
  }

  void _showInfoDialog(BuildContext context) {
    final sessionProvider = Provider.of<SessionProvider>(context, listen: false);
    SchoolsVerifyService.saveStatistic(
      title:       'Search School',
      description: 'Search School Info Icon Clicked',
      sessionId:   sessionProvider.sessionId,
    );
    showDialog(
      context: context,
      builder: (_) => _InfoDialog(
        title: 'Search Information',
        body:  'Search by school name, province, or township. '
               'Simply type your query in the search bar to filter results.',
        onClose: () {
          SchoolsVerifyService.saveStatistic(
            title: 'Search School',
            description: 'Search Info Dialog OK Clicked',
            sessionId: sessionProvider.sessionId,
          );
          Navigator.pop(context);
        },
      ),
    );
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final sessionProvider = Provider.of<SessionProvider>(context);
    final theme           = Theme.of(context);

    return Scaffold(
      appBar: Common.buildAppBar(context),
      body: Column(
        children: [
          // ── Header ──────────────────────────────────────────────────
          const PageHeader(
            title:    'Registered Schools',
            subtitle: 'Schools registered with the Dept. of Education',
            imagePath: 'assets/images/search.jpg',
          ),

          // ── Search bar ───────────────────────────────────────────────
          if (!_isLoading && !_hasError)
            Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.md, AppSpacing.md, AppSpacing.md, 0,
              ),
              child: TextField(
                controller:  _searchController,
                decoration: InputDecoration(
                  hintText:   'Search by name, province, township…',
                  prefixIcon: const Icon(Icons.search_rounded),
                  suffixIcon: IconButton(
                    icon:      const Icon(Icons.info_outline_rounded),
                    onPressed: () => _showInfoDialog(context),
                  ),
                ),
              ),
            ),

          // ── Result count chip ─────────────────────────────────────────
          if (!_isLoading && !_hasError && _searchController.text.isNotEmpty)
            Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.md, AppSpacing.sm, AppSpacing.md, 0,
              ),
              child: Align(
                alignment: Alignment.centerLeft,
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: AppSpacing.sm,
                    vertical:   AppSpacing.xxs + 2,
                  ),
                  decoration: BoxDecoration(
                    color:        theme.colorScheme.primaryContainer,
                    borderRadius: BorderRadius.circular(AppSpacing.radiusFull),
                  ),
                  child: Text(
                    '${_filteredList.length} result${_filteredList.length == 1 ? '' : 's'}',
                    style: TextStyle(
                      fontSize:   12,
                      fontWeight: FontWeight.w600,
                      color:      theme.colorScheme.primary,
                    ),
                  ),
                ),
              ),
            ),

          // ── Body ─────────────────────────────────────────────────────
          Expanded(
            child: _isLoading
                ? _buildSkeletons()
                : _hasError
                    ? ErrorStateWidget(
                        message:  'Could not load school data.',
                        onRetry:  () {
                          setState(() { _isLoading = true; _hasError = false; });
                          _fetchInstitutions();
                        },
                      )
                    : _filteredList.isEmpty
                        ? EmptyStateWidget(
                            icon:     Icons.search_off_rounded,
                            title:    'No schools found',
                            subtitle: 'Try a different keyword or clear the search.',
                          )
                        : ListView.separated(
                            padding: const EdgeInsets.symmetric(
                              horizontal: AppSpacing.md,
                              vertical:   AppSpacing.md,
                            ),
                            itemCount:     _filteredList.length,
                            separatorBuilder: (_, __) => const SizedBox(height: AppSpacing.sm),
                            itemBuilder: (context, index) {
                              final inst = _filteredList[index];
                              return _SchoolCard(
                                institution:     inst,
                                sessionProvider: sessionProvider,
                              );
                            },
                          ),
          ),
        ],
      ),
    );
  }

  Widget _buildSkeletons() {
    return ListView.separated(
      padding: const EdgeInsets.all(AppSpacing.md),
      itemCount: 6,
      separatorBuilder: (_, __) => const SizedBox(height: AppSpacing.sm),
      itemBuilder: (_, __) => const SkeletonListCard(),
    );
  }
}

// ── School card ──────────────────────────────────────────────────────────────
class _SchoolCard extends StatefulWidget {
  final Institution      institution;
  final SessionProvider  sessionProvider;

  const _SchoolCard({required this.institution, required this.sessionProvider});

  @override
  State<_SchoolCard> createState() => _SchoolCardState();
}

class _SchoolCardState extends State<_SchoolCard> {
  bool _expanded = false;

  Future<void> _launchLink(String url, BuildContext context) async {
    try {
      if (await canLaunchUrlString(url)) {
        await launchUrlString(url);
      }
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final inst  = widget.institution;
    final theme = Theme.of(context);

    return Card(
      elevation: 2,
      margin:    EdgeInsets.zero,
      shape:     RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () {
          SchoolsVerifyService.saveStatistic(
            title:       'Search school',
            description: 'Viewing school: ${inst.name}',
            sessionId:   widget.sessionProvider.sessionId,
          );
          setState(() => _expanded = !_expanded);
        },
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // ── Row: logo + name + chevron ───────────────────────────────
            Padding(
              padding: const EdgeInsets.all(AppSpacing.md),
              child: Row(
                children: [
                  // School logo / placeholder
                  ClipRRect(
                    borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
                    child: SizedBox(
                      width:  48,
                      height: 48,
                      child: inst.image.contains('assets/images/')
                          ? Image.asset(inst.image, fit: BoxFit.cover)
                          : Image.network(
                              inst.image,
                              fit: BoxFit.cover,
                              errorBuilder: (_, __, ___) => Container(
                                color: theme.colorScheme.primaryContainer,
                                child: Icon(
                                  Icons.school_rounded,
                                  color: theme.colorScheme.primary,
                                  size:  24,
                                ),
                              ),
                            ),
                    ),
                  ),
                  const SizedBox(width: AppSpacing.md),
                  // Name + meta
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          inst.name,
                          style: theme.textTheme.titleSmall!.copyWith(
                            color: theme.colorScheme.onSurface,
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                        const SizedBox(height: 4),
                        Row(
                          children: [
                            Icon(
                              Icons.location_on_rounded,
                              size:  12,
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                            const SizedBox(width: 2),
                            Expanded(
                              child: Text(
                                '${inst.province} · ${inst.townshipVillage}',
                                style: theme.textTheme.bodySmall!.copyWith(
                                  color: theme.colorScheme.onSurfaceVariant,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  AnimatedRotation(
                    turns:    _expanded ? 0.5 : 0,
                    duration: const Duration(milliseconds: 200),
                    child: Icon(
                      Icons.expand_more_rounded,
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                ],
              ),
            ),

            // ── Expanded details ─────────────────────────────────────────
            AnimatedCrossFade(
              firstChild:  const SizedBox.shrink(),
              secondChild: _ExpandedDetails(
                institution:     inst,
                sessionProvider: widget.sessionProvider,
                onLaunchLink:    (url) => _launchLink(url, context),
              ),
              crossFadeState: _expanded
                  ? CrossFadeState.showSecond
                  : CrossFadeState.showFirst,
              duration: const Duration(milliseconds: 250),
            ),
          ],
        ),
      ),
    );
  }
}

// ── Expanded details section ─────────────────────────────────────────────────
class _ExpandedDetails extends StatelessWidget {
  final Institution     institution;
  final SessionProvider sessionProvider;
  final void Function(String) onLaunchLink;

  const _ExpandedDetails({
    required this.institution,
    required this.sessionProvider,
    required this.onLaunchLink,
  });

  @override
  Widget build(BuildContext context) {
    final inst  = institution;
    final theme = Theme.of(context);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Divider(height: 1),
        Padding(
          padding: const EdgeInsets.all(AppSpacing.md),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Detail chips
              Wrap(
                spacing:   AppSpacing.sm,
                runSpacing: AppSpacing.sm,
                children: [
                  if (inst.telNum.isNotEmpty)
                    _DetailChip(icon: Icons.phone_rounded, label: inst.telNum),
                  if (inst.phasePED.isNotEmpty)
                    _DetailChip(icon: Icons.category_rounded, label: inst.phasePED),
                ],
              ),
              if (inst.address.isNotEmpty) ...[
                const SizedBox(height: AppSpacing.sm),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(
                      Icons.pin_drop_outlined,
                      size:  14,
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                    const SizedBox(width: AppSpacing.xs),
                    Expanded(
                      child: Text(
                        inst.address,
                        style: theme.textTheme.bodySmall!.copyWith(
                          color: theme.colorScheme.onSurfaceVariant,
                        ),
                      ),
                    ),
                  ],
                ),
              ],
              const SizedBox(height: AppSpacing.md),
              // Action row
              Row(
                children: [
                  OutlinedButton.icon(
                    onPressed: () {
                      SchoolsVerifyService.saveStatistic(
                        title:       'Search School',
                        description: 'More Info clicked: ${inst.name}',
                        sessionId:   sessionProvider.sessionId,
                      );
                      Navigator.pushNamed(context, 'institution_details', arguments: inst);
                    },
                    icon:  const Icon(Icons.info_outline_rounded, size: 16),
                    label: const Text('MORE INFO'),
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(
                        horizontal: AppSpacing.md, vertical: AppSpacing.sm,
                      ),
                      textStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                    ),
                  ),
                  if (inst.showApplyLink) ...[
                    const SizedBox(width: AppSpacing.sm),
                    ElevatedButton.icon(
                      onPressed: () {
                        SchoolsVerifyService.saveStatistic(
                          title:       'Search School',
                          description: 'Apply here: ${inst.name}',
                          sessionId:   sessionProvider.sessionId,
                        );
                        onLaunchLink(inst.applyLink);
                      },
                      icon:  const Icon(Icons.open_in_new_rounded, size: 16),
                      label: const Text('APPLY'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.success,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(
                          horizontal: AppSpacing.md, vertical: AppSpacing.sm,
                        ),
                        textStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                      ),
                    ),
                  ],
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _DetailChip extends StatelessWidget {
  final IconData icon;
  final String   label;
  const _DetailChip({required this.icon, required this.label});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.sm, vertical: AppSpacing.xxs + 2,
      ),
      decoration: BoxDecoration(
        color:        theme.colorScheme.surfaceVariant,
        borderRadius: BorderRadius.circular(AppSpacing.radiusFull),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 12, color: theme.colorScheme.onSurfaceVariant),
          const SizedBox(width: 4),
          Text(
            label,
            style: TextStyle(
              fontSize:   11,
              color:      theme.colorScheme.onSurfaceVariant,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }
}

// ── Info dialog ───────────────────────────────────────────────────────────────
class _InfoDialog extends StatelessWidget {
  final String title;
  final String body;
  final VoidCallback onClose;

  const _InfoDialog({
    required this.title,
    required this.body,
    required this.onClose,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Dialog(
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
      ),
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.lg),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.info_outline_rounded,
              size:  40,
              color: theme.colorScheme.primary,
            ),
            const SizedBox(height: AppSpacing.md),
            Text(
              title,
              style: theme.textTheme.titleMedium!.copyWith(
                color: theme.colorScheme.primary,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: AppSpacing.sm),
            Text(body, textAlign: TextAlign.center, style: theme.textTheme.bodyMedium),
            const SizedBox(height: AppSpacing.lg),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: onClose,
                child: const Text('GOT IT'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
