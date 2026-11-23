import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  static final RegExp _calcPattern = RegExp(
    r'\b(calculate|calculation|solve|derive|derivation|equation|numerical|compute|acceleration|velocity|current|voltage|resistance|power|force|energy|momentum|units?)\b',
    caseSensitive: false,
  );
  static final RegExp _summaryPattern = RegExp(
    r'\b(summary|summarize|summarise|brief|key points?|recap|outline|short note|bullet points?|paraphrase)\b',
    caseSensitive: false,
  );
  static final RegExp _mathSymbolPattern =
      RegExp(r'[=+\-*/^]|\\frac|\\sqrt|\d+\s?(m\/s|kg|n|j|v|a|w|ohm|%)\b', caseSensitive: false);

  /// Automatically picks the provider based on language and question intent
  /// exactly matching the web application's routing heuristics.
  static String pickProviderForPrompt(String prompt, String responseLanguage) {
    if (responseLanguage == 'sinhala') return 'gemini';
    if (_calcPattern.hasMatch(prompt) || _mathSymbolPattern.hasMatch(prompt)) {
      return 'openai';
    }
    if (_summaryPattern.hasMatch(prompt)) return 'claude';
    return 'claude';
  }

  static String getModelForProvider(String provider) {
    switch (provider) {
      case 'gemini':
        return 'gemini-2.5-flash';
      case 'openai':
      case 'claude':
      default:
        return 'gpt-4o-mini';
    }
  }

  /// Sends a streaming chat request to the Next.js server `/api/chat/stream`
  /// or falls back to direct provider API if direct keys are supplied.
  static Stream<String> streamChat({
    required String serverUrl,
    required List<Map<String, String>> messages,
    required String provider,
    required String model,
    required double temperature,
    String? directGeminiKey,
    String? directOpenAiKey,
  }) async* {
    final cleanServerUrl = serverUrl.replaceAll(RegExp(r'/+$'), '');

    // 1. If direct Gemini key is provided and provider is gemini:
    if (provider == 'gemini' && directGeminiKey != null && directGeminiKey.isNotEmpty) {
      yield* _streamDirectGemini(
        apiKey: directGeminiKey,
        messages: messages,
        model: model,
        temperature: temperature,
      );
      return;
    }

    // 2. If direct OpenAI key is provided and provider is openai/claude:
    if ((provider == 'openai' || provider == 'claude') &&
        directOpenAiKey != null &&
        directOpenAiKey.isNotEmpty) {
      yield* _streamDirectOpenAi(
        apiKey: directOpenAiKey,
        messages: messages,
        model: model,
        temperature: temperature,
      );
      return;
    }

    // 3. Connect to the Next.js backend server
    final uri = Uri.parse('$cleanServerUrl/api/chat/stream');
    final payload = {
      'provider': provider,
      'model': model,
      'temperature': temperature,
      'maxTokens': 4096,
      'messages': messages,
    };

    final request = http.Request('POST', uri)
      ..headers['Content-Type'] = 'application/json'
      ..body = jsonEncode(payload);

    http.StreamedResponse response;
    try {
      response = await request.send().timeout(const Duration(seconds: 40));
    } catch (e) {
      // In case server is not running, provide helpful diagnostic
      throw Exception(
        'Could not reach AI server at $cleanServerUrl. '
        'Ensure the Next.js server is running (`npm run dev`) or enter a Direct Gemini/OpenAI API Key in Settings.',
      );
    }

    if (response.statusCode != 200) {
      final body = await response.stream.bytesToString();
      String errorMsg = 'Server returned status ${response.statusCode}';
      try {
        final errJson = jsonDecode(body) as Map<String, dynamic>;
        if (errJson.containsKey('error')) {
          errorMsg = errJson['error'].toString();
        }
      } catch (_) {}
      throw Exception(errorMsg);
    }

    String buffer = '';
    await for (final chunk in response.stream.transform(utf8.decoder)) {
      buffer += chunk;
      final lines = buffer.split('\n');
      buffer = lines.removeLast();

      for (final line in lines) {
        final trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        final data = trimmed.substring(5).trim();

        if (data == '[DONE]') {
          return;
        }

        try {
          final json = jsonDecode(data) as Map<String, dynamic>;
          if (json.containsKey('error')) {
            throw Exception(json['error']);
          }
          if (json.containsKey('token')) {
            final token = json['token'] as String;
            yield token;
          }
        } catch (_) {}
      }
    }
  }

  /// Direct Gemini stream fallback
  static Stream<String> _streamDirectGemini({
    required String apiKey,
    required List<Map<String, String>> messages,
    required String model,
    required double temperature,
  }) async* {
    final cleanModel = model.replaceAll(RegExp(r'^models/'), '');
    final uri = Uri.parse(
      'https://generativelanguage.googleapis.com/v1beta/models/$cleanModel:streamGenerateContent?alt=sse&key=$apiKey',
    );

    final contents = messages
        .where((m) => m['role'] != 'system')
        .map((m) => {
              'role': m['role'] == 'assistant' ? 'model' : 'user',
              'parts': [
                {'text': m['content']}
              ],
            })
        .toList();

    final systemParts = messages
        .where((m) => m['role'] == 'system')
        .map((m) => m['content'] ?? '')
        .join('\n\n')
        .trim();

    final body = {
      'contents': contents,
      if (systemParts.isNotEmpty)
        'systemInstruction': {
          'parts': [
            {'text': systemParts}
          ]
        },
      'generationConfig': {
        'temperature': temperature,
        'maxOutputTokens': 4096,
      }
    };

    final request = http.Request('POST', uri)
      ..headers['Content-Type'] = 'application/json'
      ..body = jsonEncode(body);

    final response = await request.send();
    if (response.statusCode != 200) {
      final err = await response.stream.bytesToString();
      throw Exception('Gemini API Error: $err');
    }

    String buffer = '';
    await for (final chunk in response.stream.transform(utf8.decoder)) {
      buffer += chunk;
      final lines = buffer.split('\n');
      buffer = lines.removeLast();

      for (final line in lines) {
        final trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        final data = trimmed.substring(5).trim();
        if (data.isEmpty) continue;
        if (data == '[DONE]') return;

        try {
          final json = jsonDecode(data) as Map<String, dynamic>;
          final candidates = json['candidates'] as List<dynamic>?;
          if (candidates != null && candidates.isNotEmpty) {
            final parts = candidates[0]['content']?['parts'] as List<dynamic>?;
            if (parts != null && parts.isNotEmpty) {
              final text = parts[0]['text'] as String?;
              if (text != null && text.isNotEmpty) {
                yield text;
              }
            }
          }
        } catch (_) {}
      }
    }
  }

  /// Direct OpenAI stream fallback
  static Stream<String> _streamDirectOpenAi({
    required String apiKey,
    required List<Map<String, String>> messages,
    required String model,
    required double temperature,
  }) async* {
    final uri = Uri.parse('https://api.openai.com/v1/chat/completions');
    final body = {
      'model': model,
      'messages': messages,
      'temperature': temperature,
      'max_tokens': 4096,
      'stream': true,
    };

    final request = http.Request('POST', uri)
      ..headers['Content-Type'] = 'application/json'
      ..headers['Authorization'] = 'Bearer $apiKey'
      ..body = jsonEncode(body);

    final response = await request.send();
    if (response.statusCode != 200) {
      final err = await response.stream.bytesToString();
      throw Exception('OpenAI API Error: $err');
    }

    String buffer = '';
    await for (final chunk in response.stream.transform(utf8.decoder)) {
      buffer += chunk;
      final lines = buffer.split('\n');
      buffer = lines.removeLast();

      for (final line in lines) {
        final trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        final data = trimmed.substring(5).trim();
        if (data.isEmpty) continue;
        if (data == '[DONE]') return;

        try {
          final json = jsonDecode(data) as Map<String, dynamic>;
          final choices = json['choices'] as List<dynamic>?;
          if (choices != null && choices.isNotEmpty) {
            final delta = choices[0]['delta'] as Map<String, dynamic>?;
            final text = delta?['content'] as String?;
            if (text != null && text.isNotEmpty) {
              yield text;
            }
          }
        } catch (_) {}
      }
    }
  }

  /// Tests connectivity to the Next.js server
  static Future<bool> testServerConnection(String serverUrl) async {
    try {
      final clean = serverUrl.replaceAll(RegExp(r'/+$'), '');
      final res = await http.get(Uri.parse('$clean/api/models')).timeout(const Duration(seconds: 4));
      return res.statusCode == 200 || res.statusCode == 404;
    } catch (_) {
      return false;
    }
  }
}
