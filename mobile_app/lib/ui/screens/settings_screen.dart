import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/settings_provider.dart';
import '../../providers/chat_provider.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  late final TextEditingController _serverController;
  late final TextEditingController _geminiController;
  late final TextEditingController _openAiController;

  @override
  void initState() {
    super.initState();
    final settings = context.read<SettingsProvider>();
    _serverController = TextEditingController(text: settings.serverUrl);
    _geminiController = TextEditingController(text: settings.geminiApiKey ?? '');
    _openAiController = TextEditingController(text: settings.openAiApiKey ?? '');
  }

  @override
  void dispose() {
    _serverController.dispose();
    _geminiController.dispose();
    _openAiController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final settings = context.watch<SettingsProvider>();
    final chat = context.read<ChatProvider>();

    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    return Scaffold(
      appBar: AppBar(
        title: const Text('App Settings'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Theme section
          _buildSectionHeader('Appearance', isDark),
          Card(
            child: SwitchListTile(
              secondary: Icon(
                settings.isDarkMode ? Icons.dark_mode_rounded : Icons.light_mode_rounded,
                color: const Color(0xFF3B82F6),
              ),
              title: const Text('Dark Mode'),
              subtitle: const Text('Physics high-contrast glass theme'),
              value: settings.isDarkMode,
              onChanged: (_) => settings.toggleDarkMode(),
            ),
          ),
          const SizedBox(height: 20),

          // Backend Connection Section
          _buildSectionHeader('AI Backend Server', isDark),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Next.js Server URL',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'For Android emulator use http://10.0.2.2:3000. For physical devices use your local Wi-Fi IP (e.g. http://192.168.1.50:3000).',
                    style: TextStyle(
                      fontSize: 11.5,
                      color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
                    ),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _serverController,
                    decoration: InputDecoration(
                      hintText: 'http://localhost:3000',
                      suffixIcon: IconButton(
                        icon: const Icon(Icons.check_rounded),
                        onPressed: () {
                          settings.setServerUrl(_serverController.text);
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(content: Text('Server URL updated')),
                          );
                        },
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      ElevatedButton.icon(
                        icon: settings.isCheckingConnection
                            ? const SizedBox(
                                width: 14,
                                height: 14,
                                child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                              )
                            : const Icon(Icons.wifi_rounded, size: 16),
                        label: const Text('Test Connection', style: TextStyle(fontSize: 12)),
                        onPressed: settings.isCheckingConnection
                            ? null
                            : () => settings.testConnection(),
                      ),
                      const SizedBox(width: 12),
                      if (settings.isServerConnected != null)
                        Row(
                          children: [
                            Icon(
                              settings.isServerConnected!
                                  ? Icons.check_circle_rounded
                                  : Icons.cancel_rounded,
                              size: 16,
                              color: settings.isServerConnected!
                                  ? const Color(0xFF10B981)
                                  : Colors.redAccent,
                            ),
                            const SizedBox(width: 4),
                            Text(
                              settings.isServerConnected! ? 'Connected' : 'Offline',
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.bold,
                                color: settings.isServerConnected!
                                    ? const Color(0xFF10B981)
                                    : Colors.redAccent,
                              ),
                            ),
                          ],
                        ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 20),

          // Direct API Keys Section
          _buildSectionHeader('Direct Cloud Fallback (Optional)', isDark),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'If you want to use the app without running the Next.js server, enter your direct API keys here:',
                    style: TextStyle(
                      fontSize: 12,
                      color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _geminiController,
                    obscureText: true,
                    decoration: InputDecoration(
                      labelText: 'Google Gemini API Key',
                      suffixIcon: IconButton(
                        icon: const Icon(Icons.save_rounded, size: 18),
                        onPressed: () {
                          settings.setGeminiApiKey(_geminiController.text);
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(content: Text('Gemini API Key saved')),
                          );
                        },
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _openAiController,
                    obscureText: true,
                    decoration: InputDecoration(
                      labelText: 'OpenAI API Key',
                      suffixIcon: IconButton(
                        icon: const Icon(Icons.save_rounded, size: 18),
                        onPressed: () {
                          settings.setOpenAiApiKey(_openAiController.text);
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(content: Text('OpenAI API Key saved')),
                          );
                        },
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 20),

          // Model Tuning Section
          _buildSectionHeader('Generation Tuning', isDark),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Creativity (Temperature)', style: TextStyle(fontSize: 13)),
                      Text(
                        settings.temperature.toStringAsFixed(2),
                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                      ),
                    ],
                  ),
                  Slider(
                    value: settings.temperature,
                    min: 0.1,
                    max: 1.0,
                    divisions: 18,
                    activeColor: const Color(0xFF3B82F6),
                    onChanged: (val) => settings.setTemperature(val),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 20),

          // Danger Zone
          _buildSectionHeader('Data Management', isDark),
          Card(
            child: ListTile(
              leading: const Icon(Icons.delete_forever_rounded, color: Colors.redAccent),
              title: const Text('Clear Chat History', style: TextStyle(color: Colors.redAccent)),
              subtitle: const Text('Deletes local conversation cache permanently'),
              onTap: () {
                chat.clearHistory();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Chat history cleared')),
                );
              },
            ),
          ),
          const SizedBox(height: 24),
          Center(
            child: Text(
              'Sri Lankan A/L Physics AI Assistant · v1.0.0\nCreated for Science & Engineering Students',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 11,
                color: isDark ? const Color(0xFF64748B) : const Color(0xFF94A3B8),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionHeader(String title, bool isDark) {
    return Padding(
      padding: const EdgeInsets.only(left: 4, bottom: 8),
      child: Text(
        title.toUpperCase(),
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.bold,
          letterSpacing: 0.8,
          color: isDark ? const Color(0xFF64748B) : const Color(0xFF94A3B8),
        ),
      ),
    );
  }
}
