import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/papers_provider.dart';
import '../../providers/chat_provider.dart';
import '../../providers/context_provider.dart';
import '../../models/past_paper.dart';

class PastPapersScreen extends StatelessWidget {
  final ValueChanged<int>? onNavigateTab;

  const PastPapersScreen({super.key, this.onNavigateTab});

  @override
  Widget build(BuildContext context) {
    final papersProvider = context.watch<PapersProvider>();
    final chatProvider = context.read<ChatProvider>();
    final contextProvider = context.read<ContextProvider>();

    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Past Papers & Schemes'),
      ),
      body: Column(
        children: [
          // Search & Filter header
          Container(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
            color: isDark ? const Color(0xFF121826) : Colors.white,
            child: Column(
              children: [
                TextField(
                  onChanged: papersProvider.setSearchQuery,
                  decoration: InputDecoration(
                    prefixIcon: const Icon(Icons.search_rounded, size: 20),
                    hintText: 'Search by year, topic, or question...',
                    isDense: true,
                    contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  ),
                ),
                const SizedBox(height: 10),
                // Year selection chips
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: papersProvider.papers.map((paper) {
                      final isSelected = papersProvider.selectedPaper?.id == paper.id;
                      return Padding(
                        padding: const EdgeInsets.only(right: 8.0),
                        child: ChoiceChip(
                          label: Text('${paper.year} · ${paper.title}'),
                          selected: isSelected,
                          selectedColor: const Color(0xFF3B82F6),
                          labelStyle: TextStyle(
                            fontSize: 12,
                            fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
                            color: isSelected
                                ? Colors.white
                                : (isDark ? const Color(0xFF94A3B8) : const Color(0xFF475569)),
                          ),
                          onSelected: (_) => papersProvider.selectPaper(paper),
                        ),
                      );
                    }).toList(),
                  ),
                ),
              ],
            ),
          ),

          // Questions List
          Expanded(
            child: papersProvider.questionsForCurrentPaper.isEmpty
                ? Center(
                    child: Text(
                      'No questions found for this search filter.',
                      style: TextStyle(
                        color: isDark ? const Color(0xFF64748B) : const Color(0xFF94A3B8),
                      ),
                    ),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: papersProvider.questionsForCurrentPaper.length,
                    itemBuilder: (context, index) {
                      final question = papersProvider.questionsForCurrentPaper[index];
                      return Container(
                        margin: const EdgeInsets.only(bottom: 12),
                        decoration: BoxDecoration(
                          color: isDark ? const Color(0xFF161E2E) : Colors.white,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: isDark ? const Color(0xFF26324B) : const Color(0xFFE2E8F0),
                          ),
                        ),
                        child: Padding(
                          padding: const EdgeInsets.all(14),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 8,
                                      vertical: 3,
                                    ),
                                    decoration: BoxDecoration(
                                      color: const Color(0xFF3B82F6).withOpacity(0.15),
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: Text(
                                      'Question ${question.number}',
                                      style: const TextStyle(
                                        color: Color(0xFF3B82F6),
                                        fontSize: 11,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Wrap(
                                      spacing: 4,
                                      children: question.topics.map((t) {
                                        return Text(
                                          '#$t',
                                          style: TextStyle(
                                            fontSize: 11,
                                            color: isDark
                                                ? const Color(0xFF94A3B8)
                                                : const Color(0xFF64748B),
                                          ),
                                        );
                                      }).toList(),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 10),
                              Text(
                                question.prompt,
                                style: const TextStyle(fontSize: 14, height: 1.4),
                              ),
                              const SizedBox(height: 12),
                              Row(
                                mainAxisAlignment: MainAxisAlignment.end,
                                children: [
                                  // View Marking Scheme Button
                                  OutlinedButton.icon(
                                    icon: const Icon(Icons.grading_rounded, size: 15),
                                    label: const Text('Marking Scheme', style: TextStyle(fontSize: 12)),
                                    style: OutlinedButton.styleFrom(
                                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                    ),
                                    onPressed: () {
                                      papersProvider.selectQuestion(question);
                                      _showMarkingSchemeSheet(
                                        context,
                                        question,
                                        papersProvider.activeScheme,
                                        isDark,
                                      );
                                    },
                                  ),
                                  const SizedBox(width: 8),

                                  // Ask Tutor Button
                                  ElevatedButton.icon(
                                    icon: const Icon(Icons.auto_awesome, size: 14),
                                    label: const Text('Ask Tutor', style: TextStyle(fontSize: 12)),
                                    style: ElevatedButton.styleFrom(
                                      backgroundColor: const Color(0xFF3B82F6),
                                      foregroundColor: Colors.white,
                                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                                    ),
                                    onPressed: () async {
                                      papersProvider.selectQuestion(question);
                                      final scheme = papersProvider.activeScheme;

                                      // Add question & scheme context as a document in RAG store
                                      final doc = await contextProvider.addDoc(
                                        'Paper ${papersProvider.selectedPaper?.year ?? ''} Q${question.number}',
                                        '''Question: ${question.prompt}
Marking Scheme & Solution:
${scheme?.scheme ?? ''}''',
                                      );
                                      contextProvider.setRagFocusId(doc.id);
                                      contextProvider.setRagScope('focused');
                                      chatProvider.setUseRag(true);

                                      // Populate prompt in chat
                                      chatProvider.populateDraft(
                                        'Please explain how to solve Question ${question.number} step-by-step:\n"${question.prompt}"',
                                      );

                                      if (onNavigateTab != null) {
                                        onNavigateTab!(0); // Switch to Chat tab
                                      }
                                    },
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }

  void _showMarkingSchemeSheet(
    BuildContext context,
    PastPaperQuestion question,
    MarkingScheme? scheme,
    bool isDark,
  ) {
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (ctx) => Container(
        constraints: BoxConstraints(
          maxHeight: MediaQuery.of(context).size.height * 0.75,
        ),
        padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),
        decoration: BoxDecoration(
          color: isDark ? const Color(0xFF151B2B) : Colors.white,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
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
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Marking Scheme · Q${question.number}',
                  style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: const Color(0xFF10B981).withOpacity(0.15),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    '${scheme?.marks ?? 0} Marks',
                    style: const TextStyle(
                      color: Color(0xFF10B981),
                      fontWeight: FontWeight.bold,
                      fontSize: 12,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Text(
              question.prompt,
              style: TextStyle(
                fontSize: 13,
                fontStyle: FontStyle.italic,
                color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
              ),
            ),
            const Divider(height: 24),
            const Text(
              'Official Grading Points & Method:',
              style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            Expanded(
              child: SingleChildScrollView(
                child: Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: isDark ? const Color(0xFF1E293B) : const Color(0xFFE2E8F0),
                    ),
                  ),
                  child: Text(
                    scheme?.scheme ?? 'No marking scheme available.',
                    style: const TextStyle(fontSize: 13.5, height: 1.5),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
