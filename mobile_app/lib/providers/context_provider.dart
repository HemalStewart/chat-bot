import 'package:flutter/material.dart';
import '../models/context_doc.dart';
import '../services/storage_service.dart';

class ContextProvider extends ChangeNotifier {
  List<ContextDoc> _docs = [];
  String? _ragFocusId;
  String _ragScope = 'focused'; // 'focused' | 'all'

  List<ContextDoc> get docs => _docs;
  String? get ragFocusId => _ragFocusId;
  String get ragScope => _ragScope;

  ContextProvider() {
    _loadDocs();
  }

  Future<void> _loadDocs() async {
    _docs = await StorageService.loadDocs();
    if (_docs.isNotEmpty && _ragFocusId == null) {
      _ragFocusId = _docs.first.id;
    }
    notifyListeners();
  }

  void setRagScope(String scope) {
    _ragScope = scope;
    notifyListeners();
  }

  void setRagFocusId(String? id) {
    _ragFocusId = id;
    notifyListeners();
  }

  Future<ContextDoc> addDoc(String title, String content) async {
    final newDoc = ContextDoc(
      id: 'doc-${DateTime.now().millisecondsSinceEpoch}',
      title: title.trim().isEmpty ? 'Physics Note' : title.trim(),
      content: content.trim(),
      createdAt: DateTime.now(),
    );
    _docs.insert(0, newDoc);
    _ragFocusId = newDoc.id;
    await StorageService.saveDocs(_docs);
    notifyListeners();
    return newDoc;
  }

  Future<void> removeDoc(String id) async {
    _docs.removeWhere((doc) => doc.id == id);
    if (_ragFocusId == id) {
      _ragFocusId = _docs.isNotEmpty ? _docs.first.id : null;
    }
    await StorageService.saveDocs(_docs);
    notifyListeners();
  }

  Future<void> clearDocs() async {
    _docs.clear();
    _ragFocusId = null;
    await StorageService.saveDocs(_docs);
    notifyListeners();
  }
}
