import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/context_provider.dart';
import '../../providers/chat_provider.dart';

class ContextScreen extends StatelessWidget {
  final ValueChanged<int>? onNavigateTab;

  const ContextScreen({super.key, this.onNavigateTab});

  @override
  Widget build(BuildContext context) {
    final contextProvider = context.watch<ContextProvider>();
    final chatProvider = context.watch<ChatProvider>();

    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Knowledge Base & RAG'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_rounded),
            tooltip: 'Add Note / Excerpt',
            onPressed: () => _showAddNoteDialog(context, contextProvider),
          ),
          if (contextProvider.docs.isNotEmpty)
            IconButton(
              icon: const Icon(Icons.delete_sweep_rounded),
              tooltip: 'Clear all documents',
              onPressed: () {
                contextProvider.clearDocs();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Cleared all context notes')),
                );
              },
            ),
        ],
      ),
      body: Column(
        children: [
          // RAG Configuration Bar
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: isDark ? const Color(0xFF121826) : Colors.white,
              border: Border(
                bottom: BorderSide(
                  color: isDark ? const Color(0xFF26324B) : const Color(0xFFE2E8F0),
                ),
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.auto_stories_rounded, size: 18, color: Color(0xFF3B82F6)),
                        const SizedBox(width: 8),
                        const Text(
                          'Augmented Context',
                          style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                        ),
                      ],
                    ),
                    Switch(
                      value: chatProvider.useRag,
                      activeThumbColor: const Color(0xFF3B82F6),
                      onChanged: chatProvider.setUseRag,
                    ),
                  ],
                ),
                Text(
                  'When enabled, the AI reads your syllabus notes and past papers before generating answers.',
                  style: TextStyle(
                    fontSize: 12,
                    color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Text(
                      'Retrieval Scope: ',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
                      ),
                    ),
                    ChoiceChip(
                      label: const Text('Focused Doc', style: TextStyle(fontSize: 11)),
                      selected: contextProvider.ragScope == 'focused',
                      onSelected: (_) => contextProvider.setRagScope('focused'),
                    ),
                    const SizedBox(width: 8),
                    ChoiceChip(
                      label: const Text('All Documents', style: TextStyle(fontSize: 11)),
                      selected: contextProvider.ragScope == 'all',
                      onSelected: (_) => contextProvider.setRagScope('all'),
                    ),
                  ],
                ),
              ],
            ),
          ),

          // Document items list
          Expanded(
            child: contextProvider.docs.isEmpty
                ? Center(
                    child: Padding(
                      padding: const EdgeInsets.all(32),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            Icons.note_add_rounded,
                            size: 48,
                            color: isDark ? const Color(0xFF475569) : const Color(0xFF94A3B8),
                          ),
                          const SizedBox(height: 12),
                          const Text(
                            'No Reference Notes Added',
                            style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            'Add Physics notes, definitions, or syllabus tables to help the tutor solve custom problems.',
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 13,
                              color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
                            ),
                          ),
                          const SizedBox(height: 16),
                          ElevatedButton.icon(
                            icon: const Icon(Icons.add, size: 16),
                            label: const Text('Add Note'),
                            onPressed: () => _showAddNoteDialog(context, contextProvider),
                          ),
                        ],
                      ),
                    ),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: contextProvider.docs.length,
                    itemBuilder: (context, index) {
                      final doc = contextProvider.docs[index];
                      final isFocused = contextProvider.ragFocusId == doc.id;

                      return Container(
                        margin: const EdgeInsets.only(bottom: 12),
                        decoration: BoxDecoration(
                          color: isDark ? const Color(0xFF161E2E) : Colors.white,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: isFocused
                                ? const Color(0xFF3B82F6)
                                : (isDark ? const Color(0xFF26324B) : const Color(0xFFE2E8F0)),
                            width: isFocused ? 1.5 : 1,
                          ),
                        ),
                        child: ListTile(
                          contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                          title: Row(
                            children: [
                              Expanded(
                                child: Text(
                                  doc.title,
                                  style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                ),
                              ),
                              if (isFocused)
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFF3B82F6).withOpacity(0.15),
                                    borderRadius: BorderRadius.circular(6),
                                  ),
                                  child: const Text(
                                    'ACTIVE FOCUS',
                                    style: TextStyle(
                                      color: Color(0xFF3B82F6),
                                      fontSize: 9,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                            ],
                          ),
                          subtitle: Padding(
                            padding: const EdgeInsets.only(top: 6),
                            child: Text(
                              doc.content,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 12,
                                color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
                              ),
                            ),
                          ),
                          trailing: PopupMenuButton(
                            itemBuilder: (ctx) => [
                              const PopupMenuItem(
                                value: 'focus',
                                child: Row(
                                  children: [
                                    Icon(Icons.center_focus_strong_rounded, size: 16),
                                    SizedBox(width: 8),
                                    Text('Set as Active Focus'),
                                  ],
                                ),
                              ),
                              const PopupMenuItem(
                                value: 'delete',
                                child: Row(
                                  children: [
                                    Icon(Icons.delete_outline, size: 16, color: Colors.redAccent),
                                    SizedBox(width: 8),
                                    Text('Delete Note', style: TextStyle(color: Colors.redAccent)),
                                  ],
                                ),
                              ),
                            ],
                            onSelected: (val) {
                              if (val == 'focus') {
                                contextProvider.setRagFocusId(doc.id);
                              } else if (val == 'delete') {
                                contextProvider.removeDoc(doc.id);
                              }
                            },
                          ),
                          onTap: () {
                            contextProvider.setRagFocusId(doc.id);
                            _showViewDocDialog(context, doc, isDark);
                          },
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }

  void _showAddNoteDialog(BuildContext context, ContextProvider provider) {
    final titleController = TextEditingController();
    final contentController = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Add Physics Note'),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: titleController,
                decoration: const InputDecoration(labelText: 'Title / Topic'),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: contentController,
                maxLines: 6,
                decoration: const InputDecoration(
                  labelText: 'Formulas, Rules, or Excerpt',
                  hintText: 'Paste equations, definitions, or problem statements...',
                ),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              if (contentController.text.trim().isNotEmpty) {
                provider.addDoc(titleController.text, contentController.text);
                Navigator.pop(ctx);
              }
            },
            child: const Text('Save Note'),
          ),
        ],
      ),
    );
  }

  void _showViewDocDialog(BuildContext context, dynamic doc, bool isDark) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(doc.title),
        content: SingleChildScrollView(
          child: Text(
            doc.content,
            style: const TextStyle(fontSize: 13, height: 1.5),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }
}
