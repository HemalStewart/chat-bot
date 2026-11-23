import 'package:flutter/material.dart';
import '../models/past_paper.dart';

class PapersProvider extends ChangeNotifier {
  final List<PastPaper> _papers = PastPaperData.samplePapers;
  final List<PastPaperQuestion> _allQuestions = PastPaperData.sampleQuestions;
  final List<MarkingScheme> _allSchemes = PastPaperData.sampleMarkingSchemes;

  String _searchQuery = '';
  PastPaper? _selectedPaper;
  PastPaperQuestion? _selectedQuestion;
  MarkingScheme? _activeScheme;

  PapersProvider() {
    if (_papers.isNotEmpty) {
      _selectedPaper = _papers.first;
      _updateQuestionsForSelectedPaper();
    }
  }

  List<PastPaper> get papers {
    if (_searchQuery.isEmpty) return _papers;
    final q = _searchQuery.toLowerCase();
    return _papers.where((p) {
      return p.year.toString().contains(q) ||
          p.title.toLowerCase().contains(q) ||
          p.subject.toLowerCase().contains(q);
    }).toList();
  }

  String get searchQuery => _searchQuery;
  PastPaper? get selectedPaper => _selectedPaper;
  PastPaperQuestion? get selectedQuestion => _selectedQuestion;
  MarkingScheme? get activeScheme => _activeScheme;

  List<PastPaperQuestion> get questionsForCurrentPaper {
    if (_selectedPaper == null) return [];
    return _allQuestions.where((q) => q.paperId == _selectedPaper!.id).toList();
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  void selectPaper(PastPaper paper) {
    _selectedPaper = paper;
    _updateQuestionsForSelectedPaper();
    notifyListeners();
  }

  void selectQuestion(PastPaperQuestion question) {
    _selectedQuestion = question;
    _activeScheme = _allSchemes.firstWhere(
      (s) => s.questionId == question.id,
      orElse: () => MarkingScheme(
        id: 'ms-none',
        questionId: question.id,
        scheme: 'Marking scheme will be loaded with full credit criteria.',
        marks: 5,
      ),
    );
    notifyListeners();
  }

  void _updateQuestionsForSelectedPaper() {
    final list = questionsForCurrentPaper;
    if (list.isNotEmpty) {
      selectQuestion(list.first);
    } else {
      _selectedQuestion = null;
      _activeScheme = null;
    }
  }
}
