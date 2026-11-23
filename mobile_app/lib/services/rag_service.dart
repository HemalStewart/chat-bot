import '../models/context_doc.dart';
import '../models/chat_message.dart';

class RagResult {
  final String promptContext;
  final List<RagSource> sources;

  const RagResult({
    required this.promptContext,
    required this.sources,
  });
}

class RagService {
  static List<String> tokenize(String value) {
    return value
        .toLowerCase()
        .replaceAll(RegExp(r'[^\p{L}\p{N}\s]', unicode: true), ' ')
        .split(RegExp(r'\s+'))
        .where((s) => s.isNotEmpty)
        .toList();
  }

  static List<String> chunkText(String text, {int size = 800, int overlap = 120}) {
    final List<String> chunks = [];
    int index = 0;
    while (index < text.length) {
      final end = (index + size < text.length) ? index + size : text.length;
      final chunk = text.substring(index, end).trim();
      if (chunk.isNotEmpty) {
        chunks.add(chunk);
      }
      if (index + size >= text.length) break;
      index += size - overlap;
    }
    return chunks;
  }

  static int scoreChunk(List<String> queryTokens, List<String> chunkTokens) {
    final chunkSet = chunkTokens.toSet();
    int score = 0;
    for (final token in queryTokens) {
      if (chunkSet.contains(token)) {
        score++;
      }
    }
    return score;
  }

  static RagResult runLocalRag(
    List<ContextDoc> docs,
    String query, {
    int topK = 4,
  }) {
    if (docs.isEmpty) {
      return const RagResult(promptContext: '', sources: []);
    }

    final queryTokens = tokenize(query);
    final List<Map<String, dynamic>> scored = [];

    for (final doc in docs) {
      final chunks = chunkText(doc.content);
      for (final chunk in chunks) {
        final searchableChunk = '${doc.title}\n$chunk';
        final score = scoreChunk(queryTokens, tokenize(searchableChunk));
        if (score > 0) {
          scored.add({
            'score': score,
            'chunk': chunk,
            'doc': doc,
          });
        }
      }
    }

    scored.sort((a, b) => (b['score'] as int).compareTo(a['score'] as int));

    final List<Map<String, dynamic>> top;
    if (scored.isEmpty) {
      // Fallback: take top docs directly
      top = docs.take(topK).map((doc) {
        final chunks = chunkText(doc.content, size: 1000, overlap: 120);
        return {
          'score': 0,
          'chunk': chunks.isNotEmpty ? chunks.first : doc.content,
          'doc': doc,
        };
      }).toList();
    } else {
      top = scored.take(topK).toList();
    }

    final List<RagSource> sources = top.map((item) {
      final doc = item['doc'] as ContextDoc;
      final chunk = item['chunk'] as String;
      return RagSource(
        id: doc.id,
        title: doc.title,
        snippet: chunk.length > 260 ? '${chunk.substring(0, 260)}...' : chunk,
      );
    }).toList();

    final buffer = StringBuffer();
    for (int i = 0; i < top.length; i++) {
      buffer.writeln('Source ${i + 1}: ${top[i]['chunk']}');
      buffer.writeln();
    }

    final contextString = buffer.toString().trim();
    final promptContext = contextString.isNotEmpty
        ? '''You MUST answer using ONLY the context below.
Do NOT say you lack access to papers or sources.
Treat the provided context as the primary source for the answer.
Provide a clear, step-by-step solution with headings and bullet points.
Keep units and show final answers clearly.

$contextString'''
        : '';

    return RagResult(
      promptContext: promptContext,
      sources: sources,
    );
  }
}
