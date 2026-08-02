import 'package:flutter/material.dart';
import 'package:schools_verify/model/top_achiever.dart';
import 'package:schools_verify/pages/common.dart';
import '../theme/app_spacing.dart';
import '../widgets/page_header.dart';
import '../widgets/app_footer.dart';


class TopAchieversPage extends StatefulWidget {
  const TopAchieversPage({super.key});

  @override
  State<TopAchieversPage> createState() => _TopAchieversPageState();
}

class _TopAchieversPageState extends State<TopAchieversPage> {
  late TopAchieversDataModel topAchieversData;

  @override
  void initState() {
    super.initState();
    _loadTopAchieversData();
  }

  void _loadTopAchieversData() {
    // Hardcoded data - can be replaced with API call later
    topAchieversData = TopAchieversDataModel(
      academicYear: '2025',
      topThree: [
        TopAchieverModel(
          rank: 1,
          learnerName: 'Mihir Modi',
          school: 'Greenside High School',
          district: 'Johannesburg South District',
        ),
        TopAchieverModel(
          rank: 2,
          learnerName: 'Wilhelm Gustav Liebenberg',
          school: 'Hoërskool Montana',
          district: 'Tshwane North District',
        ),
        TopAchieverModel(
          rank: 3,
          learnerName: 'Kamogelo Aaron Tshabalala',
          school: 'Acudeo College Kirkney',
          district: 'Tshwane West District',
          achievement: 'National Top Achiever for Independent Schools',
        ),
      ],
      ministerialAwards: [
        MinisterialAwardModel(
          learnerName: 'Nchongatakor Blessing Besong',
          school: 'Jeppe High School for Girls',
          location: 'Johannesburg',
          award: "Minister's Top Achiever Award",
          recognition: 'Excellence despite challenging circumstances',
        ),
        MinisterialAwardModel(
          learnerName: 'Tshepo Tiyane Hlongoane',
          school: 'JB Matabane Secondary School',
          location: 'Ivory Park',
          award: 'Provincial Top Achiever Award',
          recognition: 'Top achiever in the province',
        ),
      ],
      notedAchievers: [
        NotedAchieverModel(
          learnerName: 'Size Gule',
          school: 'St John\'s College',
          distinctions: 9,
        ),
        NotedAchieverModel(
          learnerName: 'Kelly Philips',
          school: 'Dainfern College',
          distinctions: 9,
        ),
      ],
    );
  }

  String _getPlacementMedal(int rank) {
    switch (rank) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return '';
    }
  }

  Color _getPlacementColor(int rank) {
    switch (rank) {
      case 1:
        return const Color(0xFFFFD700); // Gold
      case 2:
        return const Color(0xFFC0C0C0); // Silver
      case 3:
        return const Color(0xFFCD7F32); // Bronze
      default:
        return const Color(0xFF007BFF);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isMobile = MediaQuery.of(context).size.width < 600;

    return Scaffold(
      appBar: Common.buildAppBar(context),
      body: Column(
        children: [
          MainHeaderCard(
            title: 'Top Achievers',
            subtitle: 'Class of ${topAchieversData.academicYear} Matric Results',
            variant: HeaderVariant.expanded,
          ),
          Expanded(
            child: CustomScrollView(
              slivers: [
                const SliverToBoxAdapter(child: SizedBox(height: AppSpacing.lg)),
                // Top Three Achievers Section
                SliverToBoxAdapter(
                  child: _buildTopThreeSection(theme, isMobile),
                ),

          const SliverToBoxAdapter(child: SizedBox(height: AppSpacing.lg)),

          // Ministerial Awards Section
          if (topAchieversData.ministerialAwards.isNotEmpty)
            SliverToBoxAdapter(
              child: _buildMinisterialAwardsSection(theme, isMobile),
            ),

          if (topAchieversData.ministerialAwards.isNotEmpty)
            const SliverToBoxAdapter(child: SizedBox(height: AppSpacing.lg)),

          // Noted Achievers Section
          if (topAchieversData.notedAchievers.isNotEmpty)
            SliverToBoxAdapter(
              child: _buildNotedAchieversSection(theme, isMobile),
            ),

          const SliverToBoxAdapter(child: SizedBox(height: AppSpacing.lg)),
        ],
      ),
    ),
    const AppFooter(),
  ],
),
);
}

  Widget _buildTopThreeSection(ThemeData theme, bool isMobile) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Top Three Overall Performing Learners',
            icon: Icons.star,
          ),
          if (isMobile)
            _buildPodiumLayoutMobile(theme)
          else
            _buildPodiumLayoutDesktop(theme),
        ],
      ),
    );
  }

  Widget _buildPodiumLayoutDesktop(ThemeData theme) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        // 2nd Place (left)
        Expanded(
          child: _buildPodiumCard(
            theme,
            topAchieversData.topThree[1],
            rank: 2,
            height: 300,
          ),
        ),
        const SizedBox(width: AppSpacing.md),
        // 1st Place (center - largest)
        Expanded(
          child: _buildPodiumCard(
            theme,
            topAchieversData.topThree[0],
            rank: 1,
            height: 380,
          ),
        ),
        const SizedBox(width: AppSpacing.md),
        // 3rd Place (right)
        Expanded(
          child: _buildPodiumCard(
            theme,
            topAchieversData.topThree[2],
            rank: 3,
            height: 280,
          ),
        ),
      ],
    );
  }

  Widget _buildPodiumLayoutMobile(ThemeData theme) {
    return Column(
      children: [
        // 1st Place
        _buildPodiumCard(
          theme,
          topAchieversData.topThree[0],
          rank: 1,
          height: 240,
        ),
        const SizedBox(height: AppSpacing.md),
        // 2nd and 3rd Place side by side
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: _buildPodiumCard(
                theme,
                topAchieversData.topThree[1],
                rank: 2,
                height: 280,
              ),
            ),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: _buildPodiumCard(
                theme,
                topAchieversData.topThree[2],
                rank: 3,
                height: 280,
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildPodiumCard(
    ThemeData theme,
    TopAchieverModel achiever, {
    required int rank,
    required double height,
  }) {
    final color = _getPlacementColor(rank);
    final medal = _getPlacementMedal(rank);

    // Use Stack so medal badge overlaps card top consistently across ranks
    const double badgeDiameter = 68.0;
    const double badgeOverlap = badgeDiameter - 12.0;

    return SizedBox(
      height: height + badgeOverlap,
      child: Stack(
        alignment: Alignment.topCenter,
        children: [
          // Card positioned below the badge (overlap for consistent alignment)
          Positioned(
            top: badgeOverlap,
            left: 0,
            right: 0,
            child: SizedBox(
              height: height,
              child: Container(
                decoration: BoxDecoration(
                  color: theme.colorScheme.surface,
                  borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
                  border: Border.all(
                    color: color.withOpacity(0.3),
                    width: 2,
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: color.withOpacity(0.15),
                      blurRadius: 16,
                      offset: const Offset(0, 8),
                    ),
                  ],
                ),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
                  child: Column(
                    children: [
                      // Top gradient bar
                      Container(
                        height: 6,
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            colors: [color, Color.alphaBlend(Colors.black.withOpacity(0.1), color)],
                            begin: Alignment.centerLeft,
                            end: Alignment.centerRight,
                          ),
                        ),
                      ),
                      Expanded(
                        child: Builder(builder: (context) {
                          final isCompact = height <= 300;
                          final contentPadding = isCompact ? AppSpacing.md : AppSpacing.lg;
                          final avatarRadius = isCompact ? 40.0 : 45.0;

                          return ListView(
                            padding: EdgeInsets.all(contentPadding),
                            children: [
                              // Avatar with ring
                              Container(
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  border: Border.all(
                                    color: color.withOpacity(0.5),
                                    width: 3,
                                  ),
                                ),
                                child: CircleAvatar(
                                  radius: avatarRadius,
                                  backgroundColor: theme.colorScheme.primaryContainer,
                                  backgroundImage: achiever.image != null
                                      ? AssetImage(achiever.image!)
                                      : null,
                                  child: achiever.image == null
                                      ? Icon(Icons.person, size: avatarRadius * 0.8, color: theme.primaryColor)
                                      : null,
                                ),
                              ),
                              SizedBox(height: isCompact ? AppSpacing.md : AppSpacing.lg),
                              // Name - bold and prominent
                              Text(
                                achiever.learnerName,
                                textAlign: TextAlign.center,
                                style: theme.textTheme.titleMedium?.copyWith(
                                  fontWeight: FontWeight.w900,
                                  fontSize: 16,
                                  color: theme.colorScheme.onSurface,
                                ),
                              ),
                              const SizedBox(height: AppSpacing.sm),
                              // School
                              Text(
                                achiever.school,
                                textAlign: TextAlign.center,
                                style: theme.textTheme.bodySmall?.copyWith(
                                  color: theme.colorScheme.onSurfaceVariant,
                                  fontWeight: FontWeight.w500,
                                ),
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                              const SizedBox(height: AppSpacing.xs),
                              // District
                              Text(
                                achiever.district,
                                textAlign: TextAlign.center,
                                style: theme.textTheme.bodySmall?.copyWith(
                                  color: theme.colorScheme.onSurfaceVariant,
                                  fontSize: 12,
                                ),
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                              // Achievement badge
                              if (achiever.achievement != null) ...[
                                const SizedBox(height: AppSpacing.md),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: AppSpacing.sm,
                                    vertical: AppSpacing.xs,
                                  ),
                                  decoration: BoxDecoration(
                                    gradient: LinearGradient(
                                      colors: [
                                        color.withOpacity(0.8),
                                        color.withOpacity(0.6),
                                      ],
                                    ),
                                    borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
                                  ),
                                  child: Text(
                                    achiever.achievement!,
                                    textAlign: TextAlign.center,
                                    style: theme.textTheme.labelSmall?.copyWith(
                                      color: Colors.white,
                                      fontWeight: FontWeight.bold,
                                      fontSize: 11,
                                    ),
                                  ),
                                ),
                              ],
                            ],
                          );
                        }),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),

          // Badge placed above the card, centered
          Positioned(
            top: 0,
            child: Container(
              width: badgeDiameter,
              height: badgeDiameter,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: LinearGradient(
                  colors: [color, Color.alphaBlend(Colors.black.withOpacity(0.15), color)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                boxShadow: [
                  BoxShadow(
                    color: color.withOpacity(0.4),
                    blurRadius: 12,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              padding: const EdgeInsets.all(4),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(medal, style: const TextStyle(fontSize: 20)),
                  Text(
                    _getRankLabel(rank),
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                      fontSize: 13,
                      height: 1.1,
                    ),
                  ),
                  const Text(
                    'Place',
                    style: TextStyle(
                      color: Colors.white70,
                      fontSize: 9,
                      height: 1.1,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  String _getRankLabel(int rank) {
    switch (rank) {
      case 1:
        return '1st';
      case 2:
        return '2nd';
      case 3:
        return '3rd';
      default:
        return '';
    }
  }

  Widget _buildMinisterialAwardsSection(ThemeData theme, bool isMobile) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Special Ministerial & Achiever Awards',
            icon: Icons.emoji_events,
          ),
          Column(
            children: topAchieversData.ministerialAwards
                .map((award) => _buildAwardCard(theme, award))
                .toList(),
          ),
        ],
      ),
    );
  }

  Widget _buildAwardCard(ThemeData theme, MinisterialAwardModel award) {
    return Card(
      margin: const EdgeInsets.only(bottom: AppSpacing.md),
      child: Container(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
          gradient: LinearGradient(
            colors: [
              theme.primaryColor.withOpacity(0.1),
              theme.primaryColor.withOpacity(0.05),
            ],
          ),
        ),
        child: Column(
          children: [
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(AppSpacing.md),
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    theme.primaryColor,
                    theme.primaryColor.withOpacity(0.7),
                  ],
                ),
                borderRadius: const BorderRadius.vertical(
                  top: Radius.circular(AppSpacing.radiusMd),
                ),
              ),
              child: Row(
                children: [
                  const Text('👑', style: TextStyle(fontSize: 28)),
                  const SizedBox(width: AppSpacing.md),
                  Expanded(
                    child: Text(
                      award.award,
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                        fontSize: 16,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(AppSpacing.lg),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Avatar
                  Center(
                    child: CircleAvatar(
                      radius: 50,
                      backgroundColor: theme.colorScheme.primaryContainer,
                      backgroundImage: award.image != null
                          ? AssetImage(award.image!)
                          : null,
                      child: award.image == null
                          ? Icon(Icons.person, size: 40, color: theme.primaryColor)
                          : null,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.md),

                  // Name
                  Center(
                    child: Text(
                      award.learnerName,
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                        color: theme.colorScheme.onSurface,
                      ),
                    ),
                  ),
                  const SizedBox(height: AppSpacing.md),

                  // School info
                  _buildAwardInfoRow(
                    theme,
                    Icons.school,
                    award.school,
                  ),
                  const SizedBox(height: AppSpacing.sm),

                  // Location
                  _buildAwardInfoRow(
                    theme,
                    Icons.location_on,
                    award.location,
                  ),
                  const SizedBox(height: AppSpacing.lg),

                  // Recognition
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(AppSpacing.md),
                    decoration: BoxDecoration(
                      color: theme.colorScheme.primaryContainer,
                      borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
                    ),
                    child: Text(
                      award.recognition,
                      style: theme.textTheme.bodyMedium?.copyWith(
                        fontStyle: FontStyle.italic,
                        color: theme.colorScheme.onPrimaryContainer,
                      ),
                      textAlign: TextAlign.center,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAwardInfoRow(
    ThemeData theme,
    IconData icon,
    String text,
  ) {
    return Row(
      children: [
        Icon(icon, size: 20, color: theme.primaryColor),
        const SizedBox(width: AppSpacing.md),
        Expanded(
          child: Text(
            text,
            style: theme.textTheme.bodyMedium?.copyWith(
              color: theme.colorScheme.onSurface,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildNotedAchieversSection(ThemeData theme, bool isMobile) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SectionHeader(
            title: 'Other Noted Achievers',
            icon: Icons.emoji_events,
          ),
          Column(
            children: topAchieversData.notedAchievers
                .map((achiever) => _buildNotedAchieverCard(theme, achiever))
                .toList(),
          ),
        ],
      ),
    );
  }

  Widget _buildNotedAchieverCard(ThemeData theme, NotedAchieverModel achiever) {
    return Card(
      margin: const EdgeInsets.only(bottom: AppSpacing.md),
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.md),
        child: Row(
          children: [
            // Avatar
            CircleAvatar(
              radius: 35,
              backgroundColor: theme.colorScheme.primaryContainer,
              backgroundImage: achiever.image != null
                  ? AssetImage(achiever.image!)
                  : null,
              child: achiever.image == null
                  ? Icon(Icons.person, size: 30, color: theme.primaryColor)
                  : null,
            ),
            const SizedBox(width: AppSpacing.lg),

            // Info
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    achiever.learnerName,
                    style: theme.textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                      color: theme.colorScheme.onSurface,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.xs),
                  Text(
                    achiever.school,
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                ],
              ),
            ),

            // Distinctions badge
            Container(
              padding: const EdgeInsets.symmetric(
                horizontal: AppSpacing.md,
                vertical: AppSpacing.sm,
              ),
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    theme.primaryColor,
                    theme.primaryColor.withOpacity(0.7),
                  ],
                ),
                borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    '${achiever.distinctions}',
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                      fontSize: 20,
                    ),
                  ),
                  Text(
                    'Distinctions',
                    style: theme.textTheme.labelSmall?.copyWith(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
