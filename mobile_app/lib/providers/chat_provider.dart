import 'dart:async';
import 'package:flutter/material.dart';
import 'package:uuid/uuid.dart';
import '../models/chat_message.dart';
import '../models/tutor_mode.dart';
import '../models/context_doc.dart';
import '../services/storage_service.dart';
import '../services/api_service.dart';
import '../services/rag_service.dart';
import 'context_provider.dart';
import 'settings_provider.dart';

class ChatProvider extends ChangeNotifier {
  final List<LocalChatMessage> _messages = [];
  String _draft = '';
  bool _isLoading = false;
  String? _error;
  String _providerHint = 'Claude AI';
  int? _latencyMs;
  String _responseLanguage = 'english'; // 'english' | 'sinhala' | 'tamil'
  TutorModePreset? _selectedTutorMode;
  String _customSystemPrompt = '';
  bool _useRag = true;

  final Uuid _uuid = const Uuid();

  List<LocalChatMessage> get messages => _messages;
  String get draft => _draft;
  bool get isLoading => _isLoading;
  String? get error => _error;
  String get providerHint => _providerHint;
  int? get latencyMs => _latencyMs;
  String get responseLanguage => _responseLanguage;
  TutorModePreset? get selectedTutorMode => _selectedTutorMode;
  String get customSystemPrompt => _customSystemPrompt;
  bool get useRag => _useRag;

  ChatProvider() {
    _init();
  }

  Future<void> _init() async {
    final loaded = await StorageService.loadMessages();
    _messages.addAll(loaded);

    _responseLanguage = await StorageService.getResponseLanguage();
    final modeKey = await StorageService.getTutorModeKey();
    if (modeKey != null) {
      _selectedTutorMode = TutorModes.presets.firstWhere(
        (m) => m.key == modeKey,
        orElse: () => TutorModes.presets[1],
      );
    }
    notifyListeners();
  }

  void setDraft(String value) {
    _draft = value;
    notifyListeners();
  }

  void setResponseLanguage(String lang) {
    _responseLanguage = lang;
    StorageService.setResponseLanguage(lang);
    notifyListeners();
  }

  void setTutorMode(TutorModePreset? mode) {
    _selectedTutorMode = mode;
    StorageService.setTutorModeKey(mode?.key);
    notifyListeners();
  }

  void setCustomSystemPrompt(String prompt) {
    _customSystemPrompt = prompt;
    _selectedTutorMode = null;
    notifyListeners();
  }

  void setUseRag(bool value) {
    _useRag = value;
    notifyListeners();
  }

  Future<void> clearHistory() async {
    _messages.clear();
    _latencyMs = null;
    _error = null;
    await StorageService.clearMessages();
    notifyListeners();
  }

  void populateDraft(String prompt) {
    _draft = prompt;
    notifyListeners();
  }

  Future<void> sendMessage({
    required ContextProvider contextProvider,
    required SettingsProvider settingsProvider,
  }) async {
    final trimmed = _draft.trim();
    if (trimmed.isEmpty || _isLoading) return;

    _error = null;
    _isLoading = true;
    _draft = '';
    final stopwatch = Stopwatch()..start();

    // 1. User message
    final userMessage = LocalChatMessage(
      id: _uuid.v4(),
      role: 'user',
      content: trimmed,
    );
    _messages.add(userMessage);
    notifyListeners();

    // 2. Select AI Provider
    final chosenProvider = ApiService.pickProviderForPrompt(trimmed, _responseLanguage);
    final chosenModel = ApiService.getModelForProvider(chosenProvider);
    _providerHint = chosenProvider == 'gemini'
        ? 'Gemini'
        : (chosenProvider == 'openai' ? 'OpenAI' : 'Claude');

    // 3. Run RAG if enabled
    List<RagSource> detectedSources = [];
    String ragContextInstruction = '';
    if (_useRag) {
      final List<ContextDoc> usableDocs = (contextProvider.ragScope == 'focused' &&
              contextProvider.ragFocusId != null)
          ? contextProvider.docs.where((d) => d.id == contextProvider.ragFocusId).toList()
          : contextProvider.docs;

      if (usableDocs.isNotEmpty) {
        final ragResult = RagService.runLocalRag(usableDocs, trimmed);
        ragContextInstruction = ragResult.promptContext;
        detectedSources = ragResult.sources;
      }
    }

    // 4. Build API Messages
    final List<Map<String, String>> apiMessages = [];

    // System prompt & Tutor mode
    final baseSystemPrompt = _selectedTutorMode != null
        ? _selectedTutorMode!.systemPrompt
        : (_customSystemPrompt.isNotEmpty
            ? _customSystemPrompt
            : "You are an expert Sri Lankan A/L Physics teaching assistant. Help explain concepts, solve problems step-by-step, and reference standard syllabus methods.");

    final languageInstruction = _responseLanguage == 'english'
        ? 'Respond in English only.'
        : (_responseLanguage == 'sinhala'
            ? 'Respond in Sinhala only, using Sinhala script.'
            : 'Respond in Tamil only, using Tamil script.');

    final combinedSystem = StringBuffer(baseSystemPrompt);
    combinedSystem.writeln('\n$languageInstruction');
    if (ragContextInstruction.isNotEmpty) {
      combinedSystem.writeln('\n$ragContextInstruction');
    }

    apiMessages.add({'role': 'system', 'content': combinedSystem.toString()});

    // Conversation history (last 10 turns)
    final recent = _messages.length > 10 ? _messages.sublist(_messages.length - 10) : _messages;
    for (final m in recent) {
      apiMessages.add({'role': m.role, 'content': m.content});
    }

    // 5. Placeholder Assistant message for streaming
    final assistantMessage = LocalChatMessage(
      id: _uuid.v4(),
      role: 'assistant',
      content: '',
      sources: detectedSources,
      isStreaming: true,
    );
    _messages.add(assistantMessage);
    notifyListeners();

    try {
      final tokenStream = ApiService.streamChat(
        serverUrl: settingsProvider.serverUrl,
        messages: apiMessages,
        provider: chosenProvider,
        model: chosenModel,
        temperature: settingsProvider.temperature,
        directGeminiKey: settingsProvider.geminiApiKey,
        directOpenAiKey: settingsProvider.openAiApiKey,
      );

      final buffer = StringBuffer();
      await for (final token in tokenStream) {
        buffer.write(token);
        assistantMessage.content = buffer.toString();
        notifyListeners();
      }

      assistantMessage.isStreaming = false;
      stopwatch.stop();
      _latencyMs = stopwatch.elapsedMilliseconds;
      await StorageService.saveMessages(_messages);
    } catch (e) {
      assistantMessage.isStreaming = false;
      final err = e.toString().replaceFirst('Exception: ', '');
      _error = err;
      if (assistantMessage.content.isEmpty) {
        assistantMessage.content = '⚠️ Error: $err';
      }
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}
