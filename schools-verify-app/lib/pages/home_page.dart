import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:schools_verify/service/session_provider.dart';
import 'package:schools_verify/service/schools_verify_service.dart';
import '../theme/app_spacing.dart';
import '../widgets/app_footer.dart';
import 'common.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  _HomePageState createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final List<_MenuCard> _menuCards = const [
    _MenuCard(
      title:    'Search School',
      subtitle: 'Find registered schools',
      icon:     Icons.account_balance_rounded,
      route:    'search_institution',
      gradient: [Color(0xFF004B9C), Color(0xFF3A74CC)],
    ),
    _MenuCard(
      title:    'Report School',
      subtitle: 'Report a bogus institution',
      icon:     Icons.report_rounded,
      route:    'report_institution',
      gradient: [Color(0xFFB71C1C), Color(0xFFE53935)],
    ),
    _MenuCard(
      title:    'Contact Us',
      subtitle: 'Get in touch with us',
      icon:     Icons.chat_bubble_rounded,
      route:    'contact_us',
      gradient: [Color(0xFF00695C), Color(0xFF26A69A)],
    ),
    _MenuCard(
      title:    'Check Status',
      subtitle: 'Track your report',
      icon:     Icons.track_changes_rounded,
      route:    'check_status',
      gradient: [Color(0xFFE65100), Color(0xFFFB8C00)],
    ),
    _MenuCard(
      title:    'School Safety',
      subtitle: 'Report an incident',
      icon:     Icons.shield_rounded,
      route:    'report_incident',
      gradient: [Color(0xFF4A148C), Color(0xFF7B1FA2)],
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final sessionProvider = Provider.of<SessionProvider>(context);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: Common.buildHomeAppBar(context),
      body: CustomScrollView(
        slivers: [
          // ── Hero banner ──────────────────────────────────────────────
          SliverToBoxAdapter(
            child: _HeroBanner(),
          ),

          // ── Section heading ──────────────────────────────────────────
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.md, AppSpacing.lg, AppSpacing.md, AppSpacing.md,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'How can we help?',
                    style: theme.textTheme.headlineSmall!.copyWith(
                      color: theme.colorScheme.onSurface,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.xs),
                  Text(
                    'Select one of the services below',
                    style: theme.textTheme.bodyMedium!.copyWith(
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                ],
              ),
            ),
          ),

          // ── 2-column grid of menu cards ──────────────────────────────
          SliverPadding(
            padding: const EdgeInsets.symmetric(
              horizontal: AppSpacing.md,
              vertical:   AppSpacing.xs,
            ),
            sliver: Builder(builder: (context) {
              // Ensure the grid always has an even number of children so an
              // orphaned single tile doesn't leave a large empty gap on the
              // right. If the list length is odd, add one placeholder tile.
              final int gridItemCount = _menuCards.length.isOdd ? _menuCards.length + 1 : _menuCards.length;
              return SliverGrid(
                delegate: SliverChildBuilderDelegate(
                  (context, index) {
                    if (index >= _menuCards.length) {
                      return const _EmptyMenuTile();
                    }
                    final card = _menuCards[index];
                    return _AnimatedMenuTile(
                      card:            card,
                      sessionProvider: sessionProvider,
                    );
                  },
                  childCount: gridItemCount,
                ),
                // Increase aspect ratio so cards are shorter (less tall) and
                // look more like tiles instead of giant blocks.
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount:     2,
                  mainAxisSpacing:    AppSpacing.md,
                  crossAxisSpacing:   AppSpacing.md,
                  childAspectRatio:   1.6,
                ),
              );
            }),
          ),

          const SliverToBoxAdapter(child: SizedBox(height: AppSpacing.xl)),
        ],
      ),
      bottomNavigationBar: const _HomeFooter(),
    );
  }
}

// ── Hero banner ──────────────────────────────────────────────────────────────
class _HeroBanner extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Stack(
      children: [
        ClipRRect(
          borderRadius: const BorderRadius.vertical(
            bottom: Radius.circular(AppSpacing.radiusXl),
          ),
          child: Container(
            height: 160,
            width:  double.infinity,
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin:  Alignment.topLeft,
                end:    Alignment.bottomRight,
                colors: [theme.colorScheme.primary, theme.colorScheme.primaryContainer],
              ),
            ),
            child: Padding(
              padding: const EdgeInsets.all(AppSpacing.lg),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment:  MainAxisAlignment.center,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(AppSpacing.sm),
                        decoration: BoxDecoration(
                          color:        theme.colorScheme.onPrimary.withAlpha(26),
                          borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
                        ),
                        child: Icon(
                          Icons.verified_rounded,
                          color: theme.colorScheme.onPrimary,
                          size:  22,
                        ),
                      ),
                      const SizedBox(width: AppSpacing.sm),
                      Text(
                        'Home',
                        style: theme.textTheme.headlineSmall!.copyWith(
                          color: theme.colorScheme.onPrimary,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: AppSpacing.sm),
                  Text(
                    'Empowering communities through\ntransparency and accountability.',
                    style: theme.textTheme.bodyMedium!.copyWith(
                      color: theme.colorScheme.onPrimary.withAlpha(229),
                      height: 1.4,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

// ── Animated grid tile ────────────────────────────────────────────────────────
class _AnimatedMenuTile extends StatefulWidget {
  final _MenuCard           card;
  final SessionProvider     sessionProvider;

  const _AnimatedMenuTile({
    required this.card,
    required this.sessionProvider,
  });

  @override
  State<_AnimatedMenuTile> createState() => _AnimatedMenuTileState();
}

class _AnimatedMenuTileState extends State<_AnimatedMenuTile>
    with SingleTickerProviderStateMixin {
  late AnimationController _ctrl;
  late Animation<double>   _scale;

  @override
  void initState() {
    super.initState();
    _ctrl  = AnimationController(vsync: this, duration: const Duration(milliseconds: 120));
    _scale = Tween<double>(begin: 1.0, end: 0.95)
        .animate(CurvedAnimation(parent: _ctrl, curve: Curves.easeInOut));
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final card = widget.card;
    final theme = Theme.of(context);
    return ScaleTransition(
      scale: _scale,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTapDown: (details) => _ctrl.forward(),
            onTapUp: (details) => _ctrl.reverse(),
            onTapCancel: () => _ctrl.reverse(),
            onTap: () {
              SchoolsVerifyService.saveStatistic(
                title:       card.title,
                description: '${card.title} Clicked',
                sessionId:   widget.sessionProvider.sessionId,
              );
              Navigator.pushNamed(context, card.route);
            },
            child: Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin:  Alignment.topLeft,
                  end:    Alignment.bottomRight,
                  colors: card.gradient,
                ),
              ),
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.sm),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment:  MainAxisAlignment.spaceBetween,
                  children: [
                    Container(
                      width: 44,
                      height: 44,
                      decoration: BoxDecoration(
                        color: theme.colorScheme.onPrimary.withAlpha(46),
                        borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
                      ),
                      child: Icon(card.icon, color: Colors.white, size: 22),
                    ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          card.title,
                          style: theme.textTheme.titleMedium!.copyWith(
                            color: Colors.white,
                            fontWeight: FontWeight.w800,
                            fontSize: 14,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          card.subtitle,
                          style: theme.textTheme.bodySmall!.copyWith(
                            color: Colors.white70,
                            fontSize: 11,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

// ── Data class ────────────────────────────────────────────────────────────────
class _MenuCard {
  final String         title;
  final String         subtitle;
  final IconData       icon;
  final String         route;
  final List<Color>    gradient;

  const _MenuCard({
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.route,
    required this.gradient,
  });
}

// ── Footer with bottom bar ────────────────────────────────────────────────────
class _HomeFooter extends StatelessWidget {
  const _HomeFooter();

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      top: false,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: const [AppFooter()],
      ),
    );
  }
}

// ── Empty placeholder tile used to fill an odd grid so layout looks balanced
class _EmptyMenuTile extends StatelessWidget {
  const _EmptyMenuTile();

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final bool isDark = theme.brightness == Brightness.dark;
    return ClipRRect(
      borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
        child: Container(
        decoration: BoxDecoration(
          // Use a neutral grey background for the empty placeholder so it
          // clearly fills space but remains unobtrusive. Choose a slightly
          // darker grey in dark mode and a light grey in light mode.
          color: isDark ? Colors.blueGrey.shade900 : Colors.blueGrey.shade100,
          borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
        ),
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.sm),
          // Match the internal layout of the regular menu tiles so the
          // placeholder has the same visual rhythm (icon top, content
          // area bottom) but without any text and without being tappable.
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(
                  // Use the same subtle icon background as real tiles so the
                  // top-left badge matches the other cards.
                  color: theme.colorScheme.onPrimary.withAlpha(46),
                  borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
                ),
                // Intentionally leave the badge empty for the placeholder
                // so it visually matches the real tile but shows no icon.
                child: const SizedBox.shrink(),
              ),
              // Reserve space where the title/subtitle would be so the
              // tile height and spacing matches other tiles.
              const SizedBox(height: 36),
            ],
          ),
        ),
      ),
    );
  }
}

