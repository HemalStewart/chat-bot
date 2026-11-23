import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/chat_message.dart';
import '../models/context_doc.dart';

class StorageService {
  static const String _keyMessages = 'chat_messages_v1';
  static const String _keyDocs = 'context_docs_v1';
  static const String _keyServerUrl = 'server_url';
  static const String _keyLanguage = 'response_language';
  static const String _keyTutorMode = 'tutor_mode';
  static const String _keyGeminiKey = 'gemini_api_key';
  static const String _keyOpenAiKey = 'openai_api_key';
  static const String _keyDarkMode = 'dark_mode';
  static const String _keyTemperature = 'temperature';

  static SharedPreferences? _prefs;

  static Future<SharedPreferences> get _instance async {
    _prefs ??= await SharedPreferences.getInstance();
    return _prefs!;
  }

  // --- Messages ---
  static Future<List<LocalChatMessage>> loadMessages() async {
    final prefs = await _instance;
    final raw = prefs.getString(_keyMessages);
    if (raw == null || raw.isEmpty) return [];
    try {
      final list = jsonDecode(raw) as List<dynamic>;
      return list.map((e) => LocalChatMessage.fromJson(e as Map<String, dynamic>)).toList();
    } catch (_) {
      return [];
    }
  }

  static Future<void> saveMessages(List<LocalChatMessage> messages) async {
    final prefs = await _instance;
    final jsonList = messages.map((m) => m.toJson()).toList();
    await prefs.setString(_keyMessages, jsonEncode(jsonList));
  }

  static Future<void> clearMessages() async {
    final prefs = await _instance;
    await prefs.remove(_keyMessages);
  }

  // --- Context Docs ---
  static Future<List<ContextDoc>> loadDocs() async {
    final prefs = await _instance;
    final raw = prefs.getString(_keyDocs);
    if (raw == null || raw.isEmpty) {
      // Return default starter physics notes
      return [
        ContextDoc(
          id: 'doc-intro-1',
          title: 'A/L Physics Constants & Formulas',
          content: '''Key Constants:
- Acceleration due to gravity (g) = 9.8 m s⁻² (approx 10 m s⁻²)
- Speed of light (c) = 3.0 × 10⁸ m s⁻¹
- Planck's constant (h) = 6.63 × 10⁻³⁴ J s
- Permittivity of free space (ε₀) = 8.85 × 10⁻¹² F m⁻¹
- Charge of electron (e) = 1.6 × 10⁻¹⁹ C

Key Formulas:
- Kinematics: v = u + at, s = ut + 1/2 at², v² = u² + 2as
- Energy: Ek = 1/2 mv², Ep = mgh
- Waves: v = fλ, Young's fringe width w = λD / d
- Electricity: V = IR, P = VI = I²R = V²/R, Q = CV''',
        ),
      ];
    }
    try {
      final list = jsonDecode(raw) as List<dynamic>;
      return list.map((e) => ContextDoc.fromJson(e as Map<String, dynamic>)).toList();
    } catch (_) {
      return [];
    }
  }

  static Future<void> saveDocs(List<ContextDoc> docs) async {
    final prefs = await _instance;
    final jsonList = docs.map((d) => d.toJson()).toList();
    await prefs.setString(_keyDocs, jsonEncode(jsonList));
  }

  // --- Settings ---
  static Future<String> getServerUrl() async {
    final prefs = await _instance;
    // Default server URL: http://10.0.2.2:3000 for Android emulator or localhost:3000 for iOS
    return prefs.getString(_keyServerUrl) ?? 'http://localhost:3000';
  }

  static Future<void> setServerUrl(String url) async {
    final prefs = await _instance;
    await prefs.setString(_keyServerUrl, url.trim());
  }

  static Future<String> getResponseLanguage() async {
    final prefs = await _instance;
    return prefs.getString(_keyLanguage) ?? 'english';
  }

  static Future<void> setResponseLanguage(String lang) async {
    final prefs = await _instance;
    await prefs.setString(_keyLanguage, lang);
  }

  static Future<String?> getTutorModeKey() async {
    final prefs = await _instance;
    return prefs.getString(_keyTutorMode);
  }

  static Future<void> setTutorModeKey(String? key) async {
    final prefs = await _instance;
    if (key == null) {
      await prefs.remove(_keyTutorMode);
    } else {
      await prefs.setString(_keyTutorMode, key);
    }
  }

  static Future<String?> getGeminiApiKey() async {
    final prefs = await _instance;
    return prefs.getString(_keyGeminiKey);
  }

  static Future<void> setGeminiApiKey(String? key) async {
    final prefs = await _instance;
    if (key == null || key.trim().isEmpty) {
      await prefs.remove(_keyGeminiKey);
    } else {
      await prefs.setString(_keyGeminiKey, key.trim());
    }
  }

  static Future<String?> getOpenAiApiKey() async {
    final prefs = await _instance;
    return prefs.getString(_keyOpenAiKey);
  }

  static Future<void> setOpenAiApiKey(String? key) async {
    final prefs = await _instance;
    if (key == null || key.trim().isEmpty) {
      await prefs.remove(_keyOpenAiKey);
    } else {
      await prefs.setString(_keyOpenAiKey, key.trim());
    }
  }

  static Future<bool> isDarkMode() async {
    final prefs = await _instance;
    return prefs.getBool(_keyDarkMode) ?? true;
  }

  static Future<void> setDarkMode(bool dark) async {
    final prefs = await _instance;
    await prefs.setBool(_keyDarkMode, dark);
  }

  static Future<double> getTemperature() async {
    final prefs = await _instance;
    return prefs.getDouble(_keyTemperature) ?? 0.7;
  }

  static Future<void> setTemperature(double temp) async {
    final prefs = await _instance;
    await prefs.setDouble(_keyTemperature, temp);
  }
}
