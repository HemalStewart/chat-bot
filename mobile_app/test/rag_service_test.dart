import 'package:flutter_test/flutter_test.dart';
import 'package:physics_ai_tutor/models/context_doc.dart';
import 'package:physics_ai_tutor/services/rag_service.dart';

void main() {
  group('RagService Unit Tests', () {
    test('Tokenize breaks text into clean words', () {
      final tokens = RagService.tokenize('Young\'s double slit experiment & interference');
      expect(tokens, contains('young'));
      expect(tokens, contains('double'));
      expect(tokens, contains('slit'));
      expect(tokens, contains('experiment'));
      expect(tokens, contains('interference'));
    });

    test('runLocalRag retrieves matching context documents and ranks highest score', () {
      final docs = [
        ContextDoc(
          id: 'doc-1',
          title: 'Quantum Physics',
          content: 'Photoelectric effect occurs when light above threshold frequency strikes a metal.',
        ),
        ContextDoc(
          id: 'doc-2',
          title: 'Waves & Optics',
          content: 'Young\'s double slit experiment demonstrates interference of monochromatic light.',
        ),
      ];

      final result = RagService.runLocalRag(docs, 'double slit interference fringe');
      expect(result.sources.isNotEmpty, isTrue);
      expect(result.sources.first.id, equals('doc-2'));
      expect(result.promptContext, contains('Young\'s double slit'));
    });
  });
}
