import 'package:flutter/material.dart';
import '../services/storage_service.dart';
import '../services/api_service.dart';

class SettingsProvider extends ChangeNotifier {
  String _serverUrl = 'http://localhost:3000';
  String? _geminiApiKey;
  String? _openAiApiKey;
  double _temperature = 0.7;
  bool _isDarkMode = true;
  bool _isCheckingConnection = false;
  bool? _isServerConnected;

  String get serverUrl => _serverUrl;
  String? get geminiApiKey => _geminiApiKey;
  String? get openAiApiKey => _openAiApiKey;
  double get temperature => _temperature;
  bool get isDarkMode => _isDarkMode;
  bool get isCheckingConnection => _isCheckingConnection;
  bool? get isServerConnected => _isServerConnected;

  SettingsProvider() {
    _loadSettings();
  }

  Future<void> _loadSettings() async {
    _serverUrl = await StorageService.getServerUrl();
    _geminiApiKey = await StorageService.getGeminiApiKey();
    _openAiApiKey = await StorageService.getOpenAiApiKey();
    _temperature = await StorageService.getTemperature();
    _isDarkMode = await StorageService.isDarkMode();
    notifyListeners();
  }

  Future<void> setServerUrl(String url) async {
    _serverUrl = url;
    await StorageService.setServerUrl(url);
    _isServerConnected = null;
    notifyListeners();
  }

  Future<void> setGeminiApiKey(String? key) async {
    _geminiApiKey = key;
    await StorageService.setGeminiApiKey(key);
    notifyListeners();
  }

  Future<void> setOpenAiApiKey(String? key) async {
    _openAiApiKey = key;
    await StorageService.setOpenAiApiKey(key);
    notifyListeners();
  }

  Future<void> setTemperature(double temp) async {
    _temperature = temp;
    await StorageService.setTemperature(temp);
    notifyListeners();
  }

  Future<void> toggleDarkMode() async {
    _isDarkMode = !_isDarkMode;
    await StorageService.setDarkMode(_isDarkMode);
    notifyListeners();
  }

  Future<void> testConnection() async {
    _isCheckingConnection = true;
    notifyListeners();

    final result = await ApiService.testServerConnection(_serverUrl);
    _isServerConnected = result;
    _isCheckingConnection = false;
    notifyListeners();
  }
}
