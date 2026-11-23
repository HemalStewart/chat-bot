import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/chat_provider.dart';
import '../../providers/context_provider.dart';
import '../../providers/settings_provider.dart';
import '../../models/topic_card.dart';
import '../components/language_selector_bar.dart';
import '../components/tutor_mode_sheet.dart';
import '../components/message_bubble.dart';
import '../components/topic_carousel.dart';
import '../components/composer_bar.dart';

class ChatScreen extends StatelessWidget {
  final VoidCallback? onOpenPastPapers;

  const ChatScreen({super.key, this.onOpenPastPapers});

  @override
  Widget build(BuildContext context) {
    final chatProvider = context.watch<ChatProvider>();
    final contextProvider = context.watch<ContextProvider>();
    final settingsProvider = context.watch<SettingsProvider>();

    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Scaffold(
      appBar: AppBar(
        titleSpacing: 16,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Text(
                  'AI Physics Tutor',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                const SizedBox(width: 8),
                // Ready / Thinking badge
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: chatProvider.isLoading
                        ? const Color(0xFF3B82F6).withOpacity(0.15)
                        : const Color(0xFF10B981).withOpacity(0.15),
                    borderRadius: BorderRadius.circular(6),
                    border: Border.all(
                      color: chatProvider.isLoading
                          ? const Color(0xFF3B82F6).withOpacity(0.4)
                          : const Color(0xFF10B981).withOpacity(0.4),
                      width: 0.8,
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 5,
                        height: 5,
                        decoration: BoxDecoration(
                          color: chatProvider.isLoading
                              ? const Color(0xFF3B82F6)
                              : const Color(0xFF10B981),
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        chatProvider.isLoading ? 'THINKING' : 'READY',
                        style: TextStyle(
                          fontSize: 9,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 0.5,
                          color: chatProvider.isLoading
                              ? const Color(0xFF3B82F6)
                              : const Color(0xFF10B981),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 2),
            Text(
              '${chatProvider.providerHint} · ${chatProvider.messages.length} turns${chatProvider.latencyMs != null ? ' · ${chatProvider.latencyMs}ms' : ''}',
              style: TextStyle(
                fontSize: 11,
                color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
              ),
            ),
          ],
        ),
        actions: [
          // Tutor Mode Pill
          ActionChip(
            avatar: Icon(
              chatProvider.selectedTutorMode?.icon ?? Icons.school_rounded,
              size: 14,
              color: const Color(0xFF3B82F6),
            ),
            label: Text(
              chatProvider.selectedTutorMode?.title.replaceAll(' Mode', '') ?? 'Tutor',
              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold),
            ),
            backgroundColor: isDark ? const Color(0xFF1E2638) : const Color(0xFFE2E8F0),
            padding: const EdgeInsets.symmetric(horizontal: 4),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            onPressed: () {
              showModalBottomSheet(
                context: context,
                backgroundColor: Colors.transparent,
                isScrollControlled: true,
                builder: (_) => TutorModeSheet(
                  selectedMode: chatProvider.selectedTutorMode,
                  onSelectMode: (mode) => chatProvider.setTutorMode(mode),
                ),
              );
            },
          ),
          const SizedBox(width: 4),

          // Clear history button
          IconButton(
            icon: const Icon(Icons.delete_outline_rounded, size: 20),
            tooltip: 'Clear conversation',
            onPressed: chatProvider.messages.isEmpty
                ? null
                : () {
                    showDialog(
                      context: context,
                      builder: (ctx) => AlertDialog(
                        title: const Text('Reset Chat Session?'),
                        content: const Text(
                          'This will clear the current conversation transcript. Saved notes will remain intact.',
                        ),
                        actions: [
                          TextButton(
                            onPressed: () => Navigator.pop(ctx),
                            child: const Text('Cancel'),
                          ),
                          TextButton(
                            onPressed: () {
                              chatProvider.clearHistory();
                              Navigator.pop(ctx);
                            },
                            child: const Text(
                              'Reset',
                              style: TextStyle(color: Colors.redAccent),
                            ),
                          ),
                        ],
                      ),
                    );
                  },
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: Column(
        children: [
          // Sub-header with language selector and quick summary
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
            decoration: BoxDecoration(
              color: isDark ? const Color(0xFF101624) : const Color(0xFFF1F5F9),
              border: Border(
                bottom: BorderSide(
                  color: isDark ? const Color(0xFF1E293B) : const Color(0xFFE2E8F0),
                  width: 0.5,
                ),
              ),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    const Icon(Icons.language_rounded, size: 14, color: Color(0xFF3B82F6)),
                    const SizedBox(width: 6),
                    Text(
                      'Language:',
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
                      ),
                    ),
                  ],
                ),
                LanguageSelectorBar(
                  selectedLanguage: chatProvider.responseLanguage,
                  onLanguageChanged: (lang) => chatProvider.setResponseLanguage(lang),
                ),
              ],
            ),
          ),

          // Physics Topics Quick Ribbon
          Padding(
            padding: const EdgeInsets.only(top: 8.0, bottom: 4.0),
            child: TopicCarousel(
              onTopicTap: (topic) {
                // Show sample questions from topic in bottom sheet
                _showTopicQuickPrompts(context, topic, chatProvider);
              },
            ),
          ),

          // Message Transcript
          Expanded(
            child: chatProvider.messages.isEmpty
                ? _buildEmptyState(context, isDark, chatProvider)
                : ListView.builder(
                    physics: const BouncingScrollPhysics(),
                    padding: const EdgeInsets.symmetric(vertical: 8),
                    itemCount: chatProvider.messages.length,
                    itemBuilder: (context, index) {
                      final msg = chatProvider.messages[index];
                      return MessageBubble(key: ValueKey(msg.id), message: msg);
                    },
                  ),
          ),

          // Composer Bar
          ComposerBar(
            draft: chatProvider.draft,
            onDraftChanged: chatProvider.setDraft,
            isLoading: chatProvider.isLoading,
            hasActiveContext: contextProvider.docs.isNotEmpty && chatProvider.useRag,
            onAttachTap: () {
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text(
                    contextProvider.docs.isEmpty
                        ? 'No notes saved yet. Add documents in Knowledge tab.'
                        : 'Active context: ${contextProvider.docs.length} notes loaded.',
                  ),
                  duration: const Duration(seconds: 2),
                ),
              );
            },
            onSend: () {
              chatProvider.sendMessage(
                contextProvider: contextProvider,
                settingsProvider: settingsProvider,
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState(BuildContext context, bool isDark, ChatProvider chatProvider) {
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 20),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 56,
              height: 56,
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF3B82F6), Color(0xFF6366F1)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: const Color(0xFF3B82F6).withOpacity(0.3),
                    blurRadius: 12,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: const Icon(Icons.school_rounded, color: Colors.white, size: 28),
            ),
            const SizedBox(height: 16),
            const Text(
              'Sri Lankan A/L Physics AI Assistant',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 6),
            Text(
              'Ask any physics concept, past paper calculation, or derivation. Multilingual support in English, Sinhala, & Tamil.',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 13,
                height: 1.4,
                color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
              ),
            ),
            const SizedBox(height: 20),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              alignment: WrapAlignment.center,
              children: [
                _buildPromptChip(
                  context,
                  isDark,
                  'Young\'s Double Slit derivation',
                  chatProvider,
                ),
                _buildPromptChip(
                  context,
                  isDark,
                  'Kirchhoff\'s laws example calculation',
                  chatProvider,
                ),
                _buildPromptChip(
                  context,
                  isDark,
                  'Photoelectric effect threshold frequency',
                  chatProvider,
                ),
                _buildPromptChip(
                  context,
                  isDark,
                  'ප්‍රත්‍යස්ථතා මාපාංකය (Young\'s Modulus in Sinhala)',
                  chatProvider,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPromptChip(
    BuildContext context,
    bool isDark,
    String text,
    ChatProvider provider,
  ) {
    return ActionChip(
      backgroundColor: isDark ? const Color(0xFF1E2638) : const Color(0xFFF1F5F9),
      side: BorderSide(
        color: isDark ? const Color(0xFF2D3748) : const Color(0xFFE2E8F0),
        width: 1,
      ),
      label: Text(
        text,
        style: TextStyle(
          fontSize: 12,
          color: isDark ? const Color(0xFFE2E8F0) : const Color(0xFF334155),
        ),
      ),
      onPressed: () {
        provider.populateDraft(text);
      },
    );
  }

  void _showTopicQuickPrompts(
    BuildContext context,
    TopicCardItem topic,
    ChatProvider chatProvider,
  ) {
    final isDark = Theme.of(context).brightness == Brightness.dark;

    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Container(
        padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),
        decoration: BoxDecoration(
          color: isDark ? const Color(0xFF151B2B) : Colors.white,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: isDark ? Colors.white24 : Colors.black12,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                CircleAvatar(
                  backgroundColor: topic.color.withOpacity(0.2),
                  child: Icon(Icons.flash_on_rounded, color: topic.color),
                ),
                const SizedBox(width: 12),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      topic.title,
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                    ),
                    Text(
                      topic.description,
                      style: TextStyle(
                        fontSize: 12,
                        color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
                      ),
                    ),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 16),
            const Text(
              'Sample Inquiries & Problems:',
              style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 8),
            ...topic.samplePrompts.map((prompt) {
              return Container(
                margin: const EdgeInsets.only(bottom: 8),
                decoration: BoxDecoration(
                  color: isDark ? const Color(0xFF1E2638) : const Color(0xFFF1F5F9),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: ListTile(
                  dense: true,
                  leading: const Icon(Icons.chat_bubble_outline_rounded, size: 16),
                  title: Text(prompt, style: const TextStyle(fontSize: 13)),
                  trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 12),
                  onTap: () {
                    chatProvider.populateDraft(prompt);
                    Navigator.pop(ctx);
                  },
                ),
              );
            }),
          ],
        ),
      ),
    );
  }
}
